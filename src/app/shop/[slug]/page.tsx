import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailsClient } from '@/components/product/ProductDetailsClient';
import { getListedProducts, getProductBySlug, getRelatedProducts } from '@/lib/products';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** Only used by the static copy; with a server, product pages are made on request. */
export async function generateStaticParams() {
  return (await getListedProducts()).map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };
const loadProduct = cache(getProductBySlug);

/** Product text comes from the CMS, so "<" is escaped to keep it inside the script tag. */
const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await loadProduct((await params).slug);
  if (!product) return { title: 'Page Not Found | KUMO' };
  const url = `/shop/${product.slug}`;
  return {
    title: `${product.name_en} | KUMO`,
    description: product.description_en,
    alternates: { canonical: url },
    openGraph: {
      title: product.name_en,
      description: product.description_en,
      url,
      images: product.images.slice(0, 1),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await loadProduct((await params).slug);
  if (!product) notFound();
  const url = `${SITE_URL}/shop/${product.slug}`;
  const crumbs = [
    { name: 'Home', item: SITE_URL },
    { name: 'Shop', item: `${SITE_URL}/shop` },
    { name: product.name_en, item: url },
  ];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name_en,
          description: product.description_en,
          image: product.images.map((image) => new URL(image, SITE_URL).href),
          sku: product.id,
          brand: { '@type': 'Brand', name: 'KUMO Studio' },
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'BDT',
            price: product.price,
            availability: `https://schema.org/${product.stock > 0 ? 'InStock' : 'OutOfStock'}`,
            itemCondition: 'https://schema.org/NewCondition',
          },
        })}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: crumbs.map((crumb, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            ...crumb,
          })),
        })}
      />
      <ProductDetailsClient product={product} relatedProducts={await getRelatedProducts(product)} />
    </>
  );
}
