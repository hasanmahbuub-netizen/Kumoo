import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductList } from '@/components/admin/ProductList';
import { PageHeader, buttonPrimary } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { getAllProducts } from '@/lib/products';

export const metadata: Metadata = { title: 'Products' };

export default async function ProductsPage() {
  await requireAdmin();
  const products = await getAllProducts();
  return (
    <>
      <PageHeader
        title="Products"
        note={`${products.length} in total, in the order they appear in the shop`}
        action={
          <Link href="/admin/products/new" className={buttonPrimary}>
            Add product
          </Link>
        }
      />
      <ProductList products={products} />
    </>
  );
}
