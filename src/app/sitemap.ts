import type { MetadataRoute } from 'next';
import { getAllProducts } from '@/lib/products';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

const PAGES = [
  ['', 'daily', 1],
  ['/shop', 'daily', 0.9],
  ['/about', 'monthly', 0.5],
  ['/contact', 'monthly', 0.5],
  ['/custom', 'monthly', 0.6],
  ['/faq', 'monthly', 0.4],
  ['/shipping', 'monthly', 0.3],
  ['/privacy', 'yearly', 0.2],
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getAllProducts();
  return [
    ...PAGES.map(([path, changeFrequency, priority]) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency,
      priority,
    })),
    ...products.map((product) => ({
      url: `${SITE_URL}/shop/${product.slug}`,
      lastModified: product.updated_at,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      images: product.images.map((image) => new URL(encodeURI(image), SITE_URL).href),
    })),
  ];
}
