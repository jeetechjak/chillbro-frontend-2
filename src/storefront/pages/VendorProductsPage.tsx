import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import Icon from "../../components/common/Icon";
import ProductCard from "../../components/common/ProductCard";
import { apiRequest } from "../../config/api";
import type { Product, Vendor } from "../../types";
import { mapProduct } from "../../utils/product";
import DirectoryBanner from "../components/DirectoryBanner";
import LoadingState from "../components/LoadingState";
import type { StoreLocation } from "../components/StorefrontLayout";
import { locateVendors } from "../utils/vendorDistance";

interface StoreCategory { id: string; name: string; url_key: string; }
interface StoreBrand { id: string; name: string; slug: string; }
interface ProductResponse { data?: Record<string, unknown>[]; rows?: Record<string, unknown>[]; products?: Record<string, unknown>[]; pagination?: { page: number; limit: number; total: number; total_pages: number; }; }

const getRows = (response: ProductResponse) => response.rows ?? response.data ?? response.products ?? [];
const PAGE_SIZE = 12;

export default function VendorProductsPage() {
  const { vendorId, vendorSlug } = useParams();
  const vendorIdentifier = vendorSlug || vendorId || "";
  const [params, setParams] = useSearchParams();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const { location } = useOutletContext<{ location: StoreLocation | null }>();
  const [vendorDistance, setVendorDistance] = useState<number | null | undefined>(undefined);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [brands, setBrands] = useState<StoreBrand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [minDraft, setMinDraft] = useState(params.get("min-price") || "");
  const [maxDraft, setMaxDraft] = useState(params.get("max-price") || "");
  const [searchDraft, setSearchDraft] = useState(params.get("q") || "");

  const search = params.get("q") || "";
  const categoriesSelected = (params.get("categories") || "").split(",").filter(Boolean);
  const brandsSelected = (params.get("brands") || "").split(",").filter(Boolean);
  const minPrice = params.get("min-price") || "";
  const maxPrice = params.get("max-price") || "";
  const sort = params.get("sort") || "newest";
  const page = Math.max(1, Number(params.get("page")) || 1);

  useEffect(() => { setMinDraft(minPrice); setMaxDraft(maxPrice); }, [minPrice, maxPrice]);
  useEffect(() => { setSearchDraft(search); }, [search]);

  useEffect(() => {
    let active = true;
    setError("");
    Promise.all([
      apiRequest<{ data: Vendor }>(`/api/storefront/vendors/${encodeURIComponent(vendorIdentifier)}`),
      apiRequest<{ data: StoreCategory[] }>("/api/storefront/categories"),
      apiRequest<{ data: StoreBrand[] }>("/api/storefront/brands"),
    ]).then(([vendorResult, categoryResult, brandResult]) => {
      if (!active) return;
      setVendor({
        ...vendorResult.data,
        productCount: Number((vendorResult.data as Vendor & { product_count?: number }).product_count ?? vendorResult.data.productCount ?? 0),
      });
      setCategories(categoryResult.data);
      setBrands(brandResult.data);
    }).catch((requestError: Error) => active && setError(requestError.message));
    return () => { active = false; };
  }, [vendorIdentifier]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const query = new URLSearchParams({ vendorId: vendorIdentifier, page: String(page), limit: String(PAGE_SIZE) });
    if (search) query.set("search", search);
    if (categoriesSelected.length) query.set("category", categoriesSelected.join(","));
    if (brandsSelected.length) query.set("brand", brandsSelected.join(","));
    if (minPrice) query.set("minPrice", minPrice);
    if (maxPrice) query.set("maxPrice", maxPrice);
    if (sort !== "newest") query.set("sort", sort);
    apiRequest<ProductResponse>(`/api/storefront/products?${query.toString()}`).then((result) => {
      if (!active) return;
      setProducts(getRows(result).map(mapProduct));
      setPagination(result.pagination ?? { page, limit: PAGE_SIZE, total: getRows(result).length, total_pages: 1 });
    }).catch((requestError: Error) => active && setError(requestError.message)).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [vendorIdentifier, search, categoriesSelected.join(","), brandsSelected.join(","), minPrice, maxPrice, sort, page]);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.delete("page");
    setParams(next);
  };
  const toggleListFilter = (key: "categories" | "brands", value: string) => {
    const selected = (params.get(key) || "").split(",").filter(Boolean);
    const nextValues = selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value];
    const next = new URLSearchParams(params);
    if (nextValues.length) next.set(key, nextValues.join(",")); else next.delete(key);
    next.delete("page");
    setParams(next);
  };
  const clearListFilter = (key: "categories" | "brands") => updateFilter(key, "");
  const selectCategory = (nextCategorySlug: string) => toggleListFilter("categories", nextCategorySlug);
  const clearFilters = () => { const next = new URLSearchParams(); if (sort !== "newest") next.set("sort", sort); setParams(next); };
  const applyPrice = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = new URLSearchParams(params);
    if (minDraft) next.set("min-price", minDraft); else next.delete("min-price");
    if (maxDraft) next.set("max-price", maxDraft); else next.delete("max-price");
    next.delete("page");
    setParams(next);
  };
  const changePage = (nextPage: number) => { const next = new URLSearchParams(params); next.set("page", String(nextPage)); setParams(next); };
  const activeFilterCount = categoriesSelected.length + brandsSelected.length + [search, minPrice, maxPrice].filter(Boolean).length;
  const formatSlug = (value: string) => value.split("-").filter(Boolean).map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`).join(" ");
  const selectedCategoryLabel = categoriesSelected.map((slug) => categories.find((category) => category.url_key === slug)?.name || formatSlug(slug)).join(", ");
  const selectedBrandLabel = brandsSelected.map((slug) => brands.find((brand) => brand.slug === slug)?.name || formatSlug(slug)).join(", ");
  const vendorAddress = [vendor?.address_line_1, vendor?.address_line_2, vendor?.city, vendor?.state, vendor?.postcode, vendor?.country].filter(Boolean).join(", ");
  const bannerContext = selectedCategoryLabel
    ? `Browsing ${selectedCategoryLabel}`
    : selectedBrandLabel
      ? `Browsing ${selectedBrandLabel}`
      : search
        ? `Results for “${search}”`
        : vendor?.description || "Browse products from this vendor.";
  const bannerSubtitle = [bannerContext, vendorAddress].filter(Boolean).join(" · ");

  const distanceInfo = useMemo(() => {
    if (!location) return "Enable location to view distance";
    if (vendorDistance === undefined) return "Calculating distance from your location";
    if (vendorDistance === null) return "Distance unavailable for this vendor";
    return `${vendorDistance.toFixed(1)} km from your location`;
  }, [location, vendorDistance]);

  useEffect(() => {
    if (!location || !vendor) {
      setVendorDistance(undefined);
      return;
    }
    const controller = new AbortController();
    setVendorDistance(undefined);
    const timer = window.setTimeout(() => {
      void locateVendors([vendor], location, import.meta.env.VITE_MAPBOX_TOKEN?.trim() || "", controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setVendorDistance(result[String(vendor.id)] ?? null);
        })
        .catch(() => {
          if (!controller.signal.aborted) setVendorDistance(null);
        });
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [location, vendor]);

  return <main className="vendor-catalog store-page">
    <DirectoryBanner title={vendor?.name || "Vendor store"} subtitle={bannerSubtitle} icon="fa-solid fa-store" distanceInfo={distanceInfo} />
    <Link className="back-link" to={categoriesSelected.length === 1 ? `/categories/${encodeURIComponent(categoriesSelected[0])}/vendors` : "/store/vendors"}><Icon name="fa-solid fa-arrow-left" /> {categoriesSelected.length === 1 ? "Category vendors" : "All vendors"}</Link>
    <header className="store-heading"><div><span className="eyebrow">Vendor store</span><h1>{vendor?.name || "Vendor products"}</h1><p>{vendor?.description || "Browse products from this vendor."}</p></div></header>
    <div className="vendor-catalog__layout">
      <aside className="vendor-catalog__filters" aria-label="Product filters">
        <div className="vendor-catalog__filter-head"><h2>Filters</h2>{activeFilterCount > 0 && <button type="button" onClick={clearFilters}>Clear all</button>}</div>
        <form className="vendor-catalog__search" onSubmit={(event) => { event.preventDefault(); updateFilter("q", searchDraft); }}><input value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search this store" aria-label="Search this store" /><button type="submit" aria-label="Search this store"><Icon name="fa-solid fa-magnifying-glass" /></button></form>
        <FilterGroup title="Categories"><div className="vendor-catalog__scroll-list">{categories.map((item) => <label key={item.id}><input type="checkbox" checked={categoriesSelected.includes(item.url_key)} onChange={() => selectCategory(item.url_key)} />{item.name}</label>)}</div>{categoriesSelected.length > 0 && <button className="vendor-catalog__clear-choice" type="button" onClick={() => clearListFilter("categories")}>Clear categories</button>}</FilterGroup>
        <FilterGroup title="Brands"><div className="vendor-catalog__scroll-list">{brands.map((item) => <label key={item.id}><input type="checkbox" checked={brandsSelected.includes(item.slug)} onChange={() => toggleListFilter("brands", item.slug)} />{item.name}</label>)}</div>{brandsSelected.length > 0 && <button className="vendor-catalog__clear-choice" type="button" onClick={() => clearListFilter("brands")}>Clear brands</button>}</FilterGroup>
        <FilterGroup title="Price range"><form className="vendor-catalog__price-range" onSubmit={applyPrice}><input type="number" min="0" inputMode="decimal" value={minDraft} onChange={(event) => setMinDraft(event.target.value)} placeholder="Min $" aria-label="Minimum price" /><span>–</span><input type="number" min="0" inputMode="decimal" value={maxDraft} onChange={(event) => setMaxDraft(event.target.value)} placeholder="Max $" aria-label="Maximum price" /><button type="submit">Apply</button></form></FilterGroup>
      </aside>
      <section className="vendor-catalog__products" aria-live="polite"><div className="vendor-catalog__result-bar"><div><strong>{pagination.total} {pagination.total === 1 ? "product" : "products"}</strong><span>{activeFilterCount ? "Filtered results" : "All available products"}</span></div><label className="vendor-catalog__sort">Sort by<select value={sort} onChange={(event) => updateFilter("sort", event.target.value === "newest" ? "" : event.target.value)}><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label></div>{loading ? <LoadingState /> : error ? <div className="store-state error">{error}</div> : products.length ? <><div className="store-products">{products.map((product) => <div className="product-search-page__result" key={String(product.id)}><ProductCard product={product} /><div className="product-search-page__meta" aria-label="Product details">{product.brand && <span><b>Brand:</b> {product.brand}</span>}{product.category && <span><b>Category:</b> {product.category}</span>}{product.sku && <span><b>SKU:</b> {product.sku}</span>}</div><div className="product-search-page__vendor"><div><strong>{vendor?.name || product.vendorName || "Vendor store"}</strong><span>{product.vendorAddress || "Australia"}</span></div></div></div>)}</div><Pagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={changePage} /></> : <div className="store-state">{vendor && vendor.productCount === 0 ? "This vendor currently has no products available." : "No products match the selected filters."}</div>}</section>
    </div>
  </main>;
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) { return <section className="vendor-catalog__filter-group"><h3>{title}</h3>{children}</section>; }
function Pagination({ page, totalPages, onPageChange }: { page: number; totalPages: number; onPageChange: (page: number) => void }) {
  if (totalPages <= 1) return null;
  const candidates = [1, page - 1, page, page + 1, totalPages].filter((item) => item >= 1 && item <= totalPages);
  const pages = [...new Set(candidates)].sort((left, right) => left - right);
  return <nav className="vendor-catalog__pagination" aria-label="Product pagination"><button type="button" disabled={page === 1} onClick={() => onPageChange(page - 1)}>Previous</button>{pages.map((item, index) => <span key={item}>{index > 0 && item - pages[index - 1] > 1 && <i aria-hidden="true">…</i>}<button type="button" className={item === page ? "is-active" : ""} aria-current={item === page ? "page" : undefined} onClick={() => onPageChange(item)}>{item}</button></span>)}<button type="button" disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>Next</button></nav>;
}
