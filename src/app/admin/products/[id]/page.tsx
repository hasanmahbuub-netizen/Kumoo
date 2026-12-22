import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { ProductForm } from '@/components/admin/ProductForm';
import { PageHeader, buttonQuiet } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { getAllProducts } from '@/lib/products';

export const metadata: Metadata = { title: 'Edit product' };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const products = await getAllProducts();
  const product = products.find((item) => item.id === id);
  if (!product) notFound();
  return (
    <>
      <PageHeader
        title={product.name_en}
        action={
          <a href={`/shop/${product.slug}`} target="_blank" rel="noreferrer" className={buttonQuiet}>
            <ExternalLink size={16} aria-hidden /> View page
          </a>
        }
      />
      <ProductForm
        product={product}
        collections={[...new Set(products.map((item) => item.collection).filter(Boolean))].sort()}
      />
    </>
  );
}
