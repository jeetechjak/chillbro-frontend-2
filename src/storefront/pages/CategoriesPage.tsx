import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { apiRequest } from "../../config/api";
import { FALLBACK_PRODUCT_IMAGE, unsplash } from "../../utils/images";
import LoadingState from "../components/LoadingState";
import DirectoryControls, { type DirectorySort, type DirectoryView } from "../components/DirectoryControls";
import DirectoryBanner from "../components/DirectoryBanner";
import { categoryVendorsPath } from "../utils/routes";

interface StoreCategory {
  id: string;
  name: string;
  url_key: string;
  image_url?: string | null;
  product_count?: number;
  productCount?: number;
  created_at?: string;
}

const categoryImages = ["photo-1535958636474-b021ee887b13", "photo-1613478223719-2ab802602423", "photo-1510812431401-41d2bd2722f3", "photo-1608270586620-248524c67de9", "photo-1513558161293-cdaf765ed2fd", "photo-1544145945-f90425340c7e", "photo-1527281400683-1aae777175f8", "photo-1515003197210-e0cd71810b5f", "photo-1551024709-8f23befc6f87", "photo-1516594915697-87eb3b1c14ea", "photo-1514362545857-3bc16c4c7d1b"];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<DirectorySort>("az");
  const [view, setView] = useState<DirectoryView>("grid");

  const sortedCategories = useMemo(() => [...categories].sort((left, right) => sort === "az" ? left.name.localeCompare(right.name) : sort === "za" ? right.name.localeCompare(left.name) : new Date(right.created_at ?? 0).getTime() - new Date(left.created_at ?? 0).getTime()), [categories, sort]);

  useEffect(() => {
    let active = true;
    apiRequest<{ data: StoreCategory[] }>("/api/storefront/categories")
      .then((result) => active && setCategories(result.data))
      .catch((requestError: Error) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return <main className="category-directory">
    <DirectoryBanner title="Shop by Category" subtitle="Discover premium drinks for every occasion" icon="fa-solid fa-wine-bottle" />
    <nav className="category-directory__crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><Icon name="fa-solid fa-chevron-right" /><span>Categories</span></nav>
    <header className="category-directory__heading"><h1>All Categories</h1><p>Explore our wide range of drinks, from premium whisky to refreshing beers.</p></header>
    <DirectoryControls sort={sort} view={view} onSortChange={setSort} onViewChange={setView} />
    {loading ? <LoadingState /> : error ? <div className="store-state error">{error}</div> : <div className={`category-directory__grid ${view === "list" ? "is-list" : ""}`}>
      {sortedCategories.map((category, index) => {
        const count = category.product_count ?? category.productCount;
        return <Link className="category-directory__card" to={categoryVendorsPath(category.url_key)} key={category.id}><img src={category.image_url || unsplash(categoryImages[index % categoryImages.length], 600)} alt={category.name} onError={(event) => { event.currentTarget.src = FALLBACK_PRODUCT_IMAGE; }} /><span className="category-directory__card-copy"><span className="category-directory__icon"><Icon name="fa-solid fa-wine-bottle" /></span><span><b>{category.name}</b><small>{count === undefined ? "Explore products" : `${count.toLocaleString()} Products`}</small></span><span className="category-directory__arrow"><Icon name="fa-solid fa-arrow-right" /></span></span></Link>;
      })}
      {!categories.length && <div className="store-state">No categories are available right now.</div>}
    </div>}
  </main>;
}
