import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../../config/api';
import type { Product, Vendor } from '../../types';
import { mapProduct } from '../../utils/product';
import ProductCard from '../../components/common/ProductCard';
import LoadingState from '../components/LoadingState';

type ProductListResponse = {
  data?: Record<string, unknown>[];
  rows?: Record<string, unknown>[];
  products?: Record<string, unknown>[];
};

const getProductRows = (response: ProductListResponse): Record<string, unknown>[] => {
  if (Array.isArray(response.rows)) return response.rows;
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response.products)) return response.products;
  return [];
};

export default function VendorProductsPage() {
  const { vendorId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const brand = params.get('brand') || '';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';

  useEffect(() => {
    let active = true;

    const query = new URLSearchParams({
      vendorId,
      limit: '60',
    });
    if (search) query.set('search', search);
    if (category) query.set('category', category);
    if (brand) query.set('brand', brand);
    if (minPrice) query.set('minPrice', minPrice);
    if (maxPrice) query.set('maxPrice', maxPrice);

    Promise.all([
      apiRequest<{ data: Vendor }>(`/api/storefront/vendors/${encodeURIComponent(vendorId)}`),
      apiRequest<ProductListResponse>(`/api/storefront/products?${query.toString()}`),
    ])
      .then(([vendorResult, productResult]) => {
        if (!active) return;
        setVendor(vendorResult.data);
        setProducts(getProductRows(productResult).map(mapProduct));
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load vendor products.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [vendorId, search, category, brand, minPrice, maxPrice]);

  const categories = useMemo(
    () => [...new Set(products.flatMap((product) => product.categories?.map((item) => item.name) || []))],
    [products],
  );
  const brands = useMemo(
    () => [...new Set(products.map((product) => product.brand).filter(Boolean) as string[])],
    [products],
  );

  const filter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  return (
    <main className="store-page">
      <Link className="back-link" to="/store/vendors">
        <i className="fa-solid fa-arrow-left" /> All vendors
      </Link>

      <div className="store-heading">
        <div>
          <span className="eyebrow">Vendor store</span>
          <h1>{vendor?.name || 'Vendor products'}</h1>
          <p>{vendor?.description || 'Browse products from this vendor.'}</p>
        </div>
      </div>

      <div className="catalog-toolbar">
        <input value={search} onChange={(event) => filter('search', event.target.value)} placeholder="Search this store" aria-label="Search this store" />
        <select value={category} onChange={(event) => filter('category', event.target.value)}>
          <option value="">All categories</option>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={brand} onChange={(event) => filter('brand', event.target.value)}>
          <option value="">All brands</option>
          {brands.map((item) => <option key={item}>{item}</option>)}
        </select>
        <input value={minPrice} onChange={(event) => filter('minPrice', event.target.value)} type="number" min="0" placeholder="Min $" aria-label="Minimum $" />
        <input value={maxPrice} onChange={(event) => filter('maxPrice', event.target.value)} type="number" min="0" placeholder="Max $" aria-label="Maximum $" />
      </div>

      {loading ? <LoadingState /> : error ? <div className="store-state error">{error}</div> : (
        <div className="store-products">
          {products.length ? products.map((product) => <ProductCard key={String(product.id)} product={product} />) : <div className="store-state">No products match these filters.</div>}
        </div>
      )}
    </main>
  );
}
