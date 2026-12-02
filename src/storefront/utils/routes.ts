import type { Vendor } from '../../types';

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const categoryVendorsPath = (categorySlug: string) => `/categories/${encodeURIComponent(categorySlug)}/vendors`;

export const vendorProductsPath = (vendor: Pick<Vendor, 'name' | 'slug'>, categorySlug?: string) => {
  const vendorSlug = vendor.slug || slugify(vendor.name);
  return `/vendors/${encodeURIComponent(vendorSlug)}${categorySlug ? `?categories=${encodeURIComponent(categorySlug)}` : ''}`;
};
