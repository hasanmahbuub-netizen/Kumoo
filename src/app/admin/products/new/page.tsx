import type { Metadata } from 'next';
import { ProductForm } from '@/components/admin/ProductForm';
import { PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { getAllProducts } from '@/lib/products';

export const metadata: Metadata = { title: 'Add product' };

export default async function NewProductPage() {
  await requireAdmin();
  const products = await getAllProducts();
  return (
    <>
      <PageHeader title="Add product" />
      <ProductForm
        collections={[...new Set(products.map((product) => product.collection).filter(Boolean))].sort()}
        nextPosition={Math.max(0, ...products.map((product) => product.sort_order)) + 1}
      />
    </>
  );
}
