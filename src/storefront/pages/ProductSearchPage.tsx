import { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import ProductCard from "../../components/common/ProductCard";
import { apiRequest } from "../../config/api";
import type { Product } from "../../types";
import { mapProduct } from "../../utils/product";
import DirectoryBanner from "../components/DirectoryBanner";
import LoadingState from "../components/LoadingState";
import type { StoreLocation } from "../components/StorefrontLayout";
import { distanceKm } from "../utils/vendorDistance";
import { vendorProductsPath } from "../utils/routes";

interface ProductResponse { rows?: Record<string, unknown>[]; data?: Record<string, unknown>[]; products?: Record<string, unknown>[]; pagination?: { page: number; limit: number; total: number; total_pages: number }; }
const PAGE_SIZE = 12;
const rowsOf = (response: ProductResponse) => response.rows ?? response.data ?? response.products ?? [];

export default function ProductSearchPage() {
  const [params, setParams] = useSearchParams();
  const { location } = useOutletContext<{ location: StoreLocation | null }>();
  const query = params.get("q")?.trim() || "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const request = new URLSearchParams({ search: query, page: String(page), limit: String(PAGE_SIZE) });
    apiRequest<ProductResponse>(`/api/storefront/products?${request.toString()}`, { signal: controller.signal })
      .then((result) => { const rows = rowsOf(result); setProducts(rows.map(mapProduct)); setPagination(result.pagination ?? { page, limit: PAGE_SIZE, total: rows.length, total_pages: 1 }); })
      .catch((requestError: Error) => { if (requestError.name !== "AbortError") setError(requestError.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query, page]);

  const changePage = (nextPage: number) => { const next = new URLSearchParams(params); next.set("page", String(nextPage)); setParams(next); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return <main className="product-search-page vendor-catalog store-page">
    <DirectoryBanner title="Search products" subtitle={query ? `Results for “${query}” across all approved vendors` : "Search drinks, brands, categories and shops"} icon="fa-solid fa-magnifying-glass" />
    <header className="store-heading"><div><span className="eyebrow">All approved vendors</span><h1>{query ? `Search results for “${query}”` : "Search products"}</h1><p>{pagination.total} matching {pagination.total === 1 ? "product" : "products"} from vendors with approved accounts.</p><small className="product-search-page__hint">Search by product name, SKU, slug, description, size, origin, badge, tone, brand, category or business name.</small></div></header>
    {loading ? <LoadingState /> : error ? <div className="store-state error">{error}</div> : products.length ? <section className="vendor-catalog__products" aria-live="polite">
      <div className="vendor-catalog__result-bar"><div><strong>{pagination.total} {pagination.total === 1 ? "product" : "products"}</strong><span>Matching products across all vendors</span></div></div>
      <div className="store-products product-search-page__grid">{products.map((product) => <div className="product-search-page__result" key={String(product.id)}>
        <ProductCard product={product} />
        <div className="product-search-page__meta" aria-label="Searchable product details">
          {product.brand && <span><b>Brand:</b> {product.brand}</span>}
          {product.category && <span><b>Category:</b> {product.category}</span>}
          {product.sku && <span><b>SKU:</b> {product.sku}</span>}
        </div>
        <div className="product-search-page__vendor"><div><strong>{product.vendorName || "Approved vendor"}</strong><span>{product.vendorAddress || "Australia"}</span>{location && Number.isFinite(product.vendorLatitude) && Number.isFinite(product.vendorLongitude) ? <span>{distanceKm(location, { latitude: Number(product.vendorLatitude), longitude: Number(product.vendorLongitude) }).toFixed(1)} km away</span> : <span>Enable location to see distance</span>}</div>{product.vendorName && <Link to={`${vendorProductsPath({ name: product.vendorName })}?q=${encodeURIComponent(query)}`}>View vendor products</Link>}</div>
      </div>)}</div>
      <SearchPagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={changePage} />
    </section> : <div className="store-state">No products matched your search. Try a product name, SKU, brand, category or shop.</div>}
  </main>;
}

function SearchPagination({ page, totalPages, onPageChange }: { page: number; totalPages: number; onPageChange: (page: number) => void }) {
  if (totalPages <= 1) return null;
  return <nav className="vendor-catalog__pagination" aria-label="Search results pagination"><button type="button" disabled={page === 1} onClick={() => onPageChange(page - 1)}>Previous</button><span>Page {page} of {totalPages}</span><button type="button" disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>Next</button></nav>;
}
