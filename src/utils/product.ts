import type { Product } from '../types';
import { FALLBACK_PRODUCT_IMAGE } from './images';

const value = (item: Record<string, unknown>, key: string) => item[key];
export const mapProduct = (raw: Record<string, unknown>): Product => {
  const images = Array.isArray(value(raw, 'images')) ? (value(raw, 'images') as Array<Record<string, unknown>>).sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0)).map((image) => String(image.url ?? '')).filter(Boolean) : [];
  const primary = String(value(raw, 'base_image') || images[0] || FALLBACK_PRODUCT_IMAGE);
  const categories = Array.isArray(value(raw, 'categories')) ? value(raw, 'categories') as Array<{ id: string; name: string; urlKey?: string }> : [];
  return { id: String(value(raw, 'id') ?? ''), name: String(value(raw, 'name') ?? 'Product'), description: String(value(raw, 'short_description') || value(raw, 'description') || ''), size: String(value(raw, 'size') || ''), price: Number(value(raw, 'special_price') ?? value(raw, 'price') ?? 0), rating: Number(value(raw, 'rating') ?? 0), reviews: Number(value(raw, 'review_count') ?? 0), image: primary, imageAlt: String(value(raw, 'name') ?? 'Product'), vendorId: value(raw, 'vendor_id') as string | number | undefined, vendorName: value(raw, 'vendor_name') as string | undefined, brand: value(raw, 'brand') as string | undefined, brandId: value(raw, 'brand_id') as string | undefined, category: categories[0]?.name, categories, stock: Number(value(raw, 'qty') ?? 0), compareAtPrice: value(raw, 'compare_at_price') as number | null, specialPrice: value(raw, 'special_price') as number | null, images: [primary, ...images.filter((image) => image !== primary)], sku: value(raw, 'sku') as string | undefined };
};
