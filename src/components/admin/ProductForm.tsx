'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { deleteProduct, saveProduct } from '@/app/actions/admin';
import { CATEGORIES } from '@/lib/categories';
import type { Product, ProductColor } from '@/lib/types';
import { ConfirmButton } from './ConfirmButton';
import { ImageField } from './ImageField';
import { Field, Panel, buttonPrimary, buttonQuiet, inputClass } from './ui';

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-3 first:pt-0 last:pb-0">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-kumo-terracotta"
      />
      <span>
        <span className="block font-bold text-kumo-dark">{label}</span>
        <span className="block text-[13px] leading-snug text-kumo-dark/70">{hint}</span>
      </span>
    </label>
  );
}

export function ProductForm({
  product,
  collections,
  nextPosition = 1,
}: {
  product?: Product;
  collections: string[];
  nextPosition?: number;
}) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugEdited, setSlugEdited] = useState(Boolean(product));
  const [form, setForm] = useState({
    name_en: product?.name_en ?? '',
    slug: product?.slug ?? '',
    description_en: product?.description_en ?? '',
    price: product ? String(product.price) : '',
    compare_at_price: product?.compare_at_price ? String(product.compare_at_price) : '',
    category: product?.category ?? CATEGORIES[0],
    collection: product?.collection ?? '',
    available: product ? product.stock > 0 : true,
    featured: product?.featured ?? false,
    listed: product?.listed ?? true,
    sort_order: String(product?.sort_order ?? nextPosition),
    sizes: product?.options?.sizes.join(', ') ?? '',
  });
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [colors, setColors] = useState<ProductColor[]>(product?.options?.colors ?? []);
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const setColor = (index: number, change: Partial<ProductColor>) =>
    setColors((current) => current.map((color, at) => (at === index ? { ...color, ...change } : color)));

  const save = () =>
    startSaving(async () => {
      setError(null);
      const { sizes, ...fields } = form;
      const result = await saveProduct(product?.id ?? null, {
        ...fields,
        price: form.price.trim() ? Number(form.price) : NaN,
        compare_at_price: form.compare_at_price.trim() ? Number(form.compare_at_price) : null,
        sort_order: Number(form.sort_order),
        images,
        options: { sizes: sizes.split(','), colors },
      }).catch(() => ({ error: 'Could not save. Check your connection and try again.' }));
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success(product ? 'Changes saved.' : `${form.name_en} was added.`);
      router.push('/admin/products');
    });

  const oldPriceIsLower =
    form.compare_at_price.trim() !== '' && Number(form.compare_at_price) <= Number(form.price);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      noValidate
    >
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <Panel title="Details">
            <div className="grid gap-5">
              <Field label="Name" htmlFor="name">
                <input
                  id="name"
                  value={form.name_en}
                  onChange={(event) => {
                    set('name_en', event.target.value);
                    if (!slugEdited) set('slug', slugify(event.target.value));
                  }}
                  className={inputClass}
                />
              </Field>
              <Field label="Description" htmlFor="description">
                <textarea
                  id="description"
                  rows={5}
                  value={form.description_en}
                  onChange={(event) => set('description_en', event.target.value)}
                  className={`${inputClass} resize-y`}
                />
              </Field>
              <Field
                label="Web address"
                htmlFor="slug"
                hint={
                  product
                    ? 'Changing this breaks links people have already saved or shared.'
                    : `The page will be at /shop/${form.slug || 'product-name'}`
                }
              >
                <input
                  id="slug"
                  value={form.slug}
                  onChange={(event) => {
                    setSlugEdited(true);
                    set('slug', event.target.value);
                  }}
                  className={inputClass}
                />
              </Field>
            </div>
          </Panel>
          <Panel title="Photos">
            <ImageField images={images} onChange={setImages} onBusy={setUploading} />
          </Panel>
          <Panel title="Options">
            <div className="grid gap-5">
              <Field
                label="Sizes"
                htmlFor="sizes"
                hint="Separate sizes with commas. Leave empty if there is one size."
              >
                <input
                  id="sizes"
                  value={form.sizes}
                  placeholder="Small, Medium, Large"
                  onChange={(event) => set('sizes', event.target.value)}
                  className={inputClass}
                />
              </Field>
              <div>
                <p className="mb-1.5 text-[14px] font-bold text-kumo-dark">Colors</p>
                <ul className="grid gap-3">
                  {colors.map((color, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <input
                        type="color"
                        value={color.hex}
                        aria-label={`Shade of color ${index + 1}`}
                        onChange={(event) => setColor(index, { hex: event.target.value })}
                        className="h-11 w-14 shrink-0 cursor-pointer rounded-[12px] border border-kumo-border bg-white p-1"
                      />
                      <input
                        value={color.name}
                        aria-label={`Name of color ${index + 1}`}
                        placeholder="Color name"
                        onChange={(event) => setColor(index, { name: event.target.value })}
                        className={inputClass}
                      />
                      <button
                        type="button"
                        aria-label={`Remove color ${index + 1}`}
                        onClick={() => setColors((current) => current.filter((_, at) => at !== index))}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-kumo-dark/75 transition-colors hover:bg-kumo-offwhite hover:text-kumo-dark"
                      >
                        <X size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setColors((current) => [...current, { name: '', hex: '#d0c8e3' }])}
                  className={`${buttonQuiet} ${colors.length ? 'mt-3' : ''}`}
                >
                  <Plus size={16} aria-hidden /> Add color
                </button>
              </div>
            </div>
          </Panel>
        </div>
        <div className="grid gap-6">
          <Panel title="Price">
            <div className="grid gap-5">
              <Field label="Price (৳)" htmlFor="price">
                <input
                  id="price"
                  inputMode="numeric"
                  value={form.price}
                  onChange={(event) => set('price', event.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field
                label="Old price (৳)"
                htmlFor="compare"
                hint={
                  oldPriceIsLower
                    ? 'This is not higher than the price, so it will not look like a discount.'
                    : 'Optional. Fill this in when the product is on sale.'
                }
              >
                <input
                  id="compare"
                  inputMode="numeric"
                  value={form.compare_at_price}
                  onChange={(event) => set('compare_at_price', event.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>
          </Panel>
          <Panel title="In the shop">
            <div className="divide-y divide-kumo-border">
              <Toggle
                label="Available to order"
                hint="Turn off to show it as Sold Out."
                checked={form.available}
                onChange={(value) => set('available', value)}
              />
              <Toggle
                label="Show in the shop"
                hint="Turn off to hide it from the home and shop pages. Its own link still works."
                checked={form.listed}
                onChange={(value) => set('listed', value)}
              />
              <Toggle
                label="Feature on the home page"
                hint="Adds it to the favorites on the home page."
                checked={form.featured}
                onChange={(value) => set('featured', value)}
              />
            </div>
          </Panel>
          <Panel title="Organize">
            <div className="grid gap-5">
              <Field label="Category" htmlFor="category" hint="The tab it appears under on the shop page.">
                <select
                  id="category"
                  value={form.category}
                  onChange={(event) => set('category', event.target.value)}
                  className={`${inputClass} capitalize`}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </Field>
              <Field label="Collection" htmlFor="collection">
                <input
                  id="collection"
                  list="collections"
                  value={form.collection}
                  onChange={(event) => set('collection', event.target.value)}
                  className={inputClass}
                />
                <datalist id="collections">
                  {collections.map((collection) => (
                    <option key={collection} value={collection} />
                  ))}
                </datalist>
              </Field>
              <Field label="Position" htmlFor="position" hint="Lower numbers come first.">
                <input
                  id="position"
                  inputMode="numeric"
                  value={form.sort_order}
                  onChange={(event) => set('sort_order', event.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>
          </Panel>
        </div>
      </div>
      <div className="sticky bottom-0 z-20 -mx-5 mt-6 border-t border-kumo-border bg-white px-5 py-4 md:-mx-10 md:px-10">
        {error && (
          <p role="alert" className="mb-3 text-[14px] font-bold text-red-700">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saving || uploading} className={buttonPrimary}>
            {saving ? 'Saving…' : uploading ? 'Uploading photos…' : product ? 'Save changes' : 'Add product'}
          </button>
          <Link href="/admin/products" className={buttonQuiet}>
            Cancel
          </Link>
          {product && (
            <ConfirmButton
              title={`Delete ${product.name_en}?`}
              body="This removes it from the shop for good. Past orders keep their details. To only hide it, turn off “Show in the shop” instead."
              confirmLabel="Delete product"
              onConfirm={async () => {
                const result = await deleteProduct(product.id).catch(() => ({
                  error: 'Could not delete. Please try again.',
                }));
                if (result.error) {
                  toast.error(result.error);
                  return;
                }
                toast.success(`${product.name_en} was deleted.`);
                router.push('/admin/products');
              }}
              className="ml-auto inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-[14px] font-bold text-red-700 transition-colors hover:bg-red-50"
            >
              <Trash2 size={16} aria-hidden /> Delete
            </ConfirmButton>
          )}
        </div>
      </div>
    </form>
  );
}
