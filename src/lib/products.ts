import 'server-only';
import { query } from './db';
import type { Product } from './types';

type ProductRow = Omit<Product, 'options' | 'images' | 'featured' | 'listed'> & {
  options: string;
  images: string;
  featured: number;
  listed: number;
};

const toProduct = (row: ProductRow): Product => ({
  ...row,
  options: JSON.parse(row.options),
  images: JSON.parse(row.images),
  featured: Boolean(row.featured),
  listed: Boolean(row.listed),
});

const ORDER = 'ORDER BY sort_order, created_at';

export async function getListedProducts() {
  return (await query<ProductRow>(`SELECT * FROM products WHERE listed = 1 ${ORDER}`)).map(toProduct);
}

export async function getFeaturedProducts() {
  return (await query<ProductRow>(`SELECT * FROM products WHERE listed = 1 AND featured = 1 ${ORDER}`)).map(
    toProduct,
  );
}

export async function getProductBySlug(slug: string) {
  const rows = await query<ProductRow>('SELECT * FROM products WHERE slug = ?', [slug]);
  return rows[0] ? toProduct(rows[0]) : null;
}

export async function getRelatedProducts(product: Product) {
  return (
    await query<ProductRow>(
      `SELECT * FROM products WHERE listed = 1 AND category = ? AND id != ? ${ORDER} LIMIT 4`,
      [product.category, product.id],
    )
  ).map(toProduct);
}

export async function getAllProducts() {
  return (await query<ProductRow>(`SELECT * FROM products ${ORDER}`)).map(toProduct);
}

export async function getProductById(id: string) {
  const rows = await query<ProductRow>('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0] ? toProduct(rows[0]) : null;
}
