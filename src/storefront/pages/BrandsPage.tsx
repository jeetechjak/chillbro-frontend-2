import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { apiRequest } from "../../config/api";
import LoadingState from "../components/LoadingState";
import DirectoryControls, { type DirectorySort, type DirectoryView } from "../components/DirectoryControls";
import DirectoryBanner from "../components/DirectoryBanner";

interface StoreBrand { id: string; name: string; slug: string; logo_url?: string | null; created_at?: string; }

export default function BrandsPage() {
  const [brands, setBrands] = useState<StoreBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<DirectorySort>("az");
  const [view, setView] = useState<DirectoryView>("grid");

  const sortedBrands = useMemo(() => [...brands].sort((left, right) => sort === "az" ? left.name.localeCompare(right.name) : sort === "za" ? right.name.localeCompare(left.name) : new Date(right.created_at ?? 0).getTime() - new Date(left.created_at ?? 0).getTime()), [brands, sort]);

  useEffect(() => {
    let active = true;
    apiRequest<{ data: StoreBrand[] }>("/api/storefront/brands")
      .then((result) => active && setBrands(result.data))
      .catch((requestError: Error) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return <main className="brand-directory">
    <DirectoryBanner title="Shop by Brand" subtitle="Find the labels you know and love" icon="fa-solid fa-tags" />
    <nav className="category-directory__crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><Icon name="fa-solid fa-chevron-right" /><span>Brands</span></nav>
    <header className="category-directory__heading"><h1>All Brands</h1><p>Discover the brands behind your favourite drinks.</p></header>
    <DirectoryControls sort={sort} view={view} onSortChange={setSort} onViewChange={setView} />
    {loading ? <LoadingState /> : error ? <div className="store-state error">{error}</div> : <div className={`brand-directory__grid ${view === "list" ? "is-list" : ""}`}>
      {sortedBrands.map((brand) => <Link className="brand-directory__card" to={`/store/vendors?brand=${encodeURIComponent(brand.slug)}`} key={brand.id}>{brand.logo_url ? <img src={brand.logo_url} alt={brand.name} /> : <span>{brand.name}</span>}<b>{brand.name}</b><small>Shop the brand <Icon name="fa-solid fa-arrow-right" /></small></Link>)}
      {!brands.length && <div className="store-state">No brands are available right now.</div>}
    </div>}
  </main>;
}
