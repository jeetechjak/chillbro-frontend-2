import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { apiRequest } from "../../config/api";
import type { Vendor } from "../../types";
import { unsplash } from "../../utils/images";
import LoadingState from "../components/LoadingState";
import DirectoryControls, { type DirectorySort, type DirectoryView } from "../components/DirectoryControls";
import DirectoryBanner from "../components/DirectoryBanner";
import { vendorProductsPath } from "../utils/routes";

const vendorImages = ["photo-1517248135467-4c7edcad34c4", "photo-1514933651103-005eec06c04b", "photo-1555396273-367ea4eb4db5", "photo-1559339352-11d035aa65de", "photo-1515003197210-e0cd71810b5f", "photo-1527281400683-1aae777175f8", "photo-1516997121675-4c2d1684aa3e", "photo-1574096079513-d8259312b785"];

export default function VendorsPage() {
  const [params] = useSearchParams();
  const { categorySlug } = useParams();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<DirectorySort>("az");
  const [view, setView] = useState<DirectoryView>("grid");
  const sortedVendors = useMemo(() => [...vendors].sort((left, right) => sort === "az" ? left.name.localeCompare(right.name) : sort === "za" ? right.name.localeCompare(left.name) : new Date(right.created_at ?? 0).getTime() - new Date(left.created_at ?? 0).getTime()), [vendors, sort]);

  useEffect(() => {
    let active = true;
    const search = params.get("q") || params.get("search");
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    const selectedCategory = categorySlug || params.get("category") || "";
    const selectedBrand = params.get("brand") || "";
    if (selectedCategory) query.set("category", selectedCategory);
    if (selectedBrand) query.set("brand", selectedBrand);
    apiRequest<{ data: Vendor[] }>(`/api/storefront/vendors${query.size ? `?${query.toString()}` : ""}`)
      .then((result) => active && setVendors(result.data))
      .catch((requestError: Error) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [params, categorySlug]);

  const selectedCategory = categorySlug || params.get("category") || "";
  const selectedBrand = params.get("brand") || "";
  const categoryName = selectedCategory.split("-").filter(Boolean).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  const searchTerm = params.get("q") || params.get("search") || "";
  const selectedBrandName = selectedBrand.split("-").filter(Boolean).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  const vendorBannerTitle = categoryName ? `${categoryName} Vendors` : selectedBrandName ? `${selectedBrandName} Vendors` : searchTerm ? `Results for “${searchTerm}”` : "All Approved Vendors";
  const vendorBannerSubtitle = categoryName ? `Approved vendors with ${categoryName.toLowerCase()} products` : selectedBrandName ? `Approved vendors stocking ${selectedBrandName}` : searchTerm ? "Approved vendors matching your search" : "Explore trusted local liquor stores";

  return <main className="vendor-directory">
    <DirectoryBanner title={vendorBannerTitle} subtitle={vendorBannerSubtitle} icon="fa-solid fa-store" />
    <nav className="category-directory__crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><Icon name="fa-solid fa-chevron-right" /><Link to="/store/categories">Categories</Link>{categoryName && <><Icon name="fa-solid fa-chevron-right" /><span>{categoryName}</span></>}<Icon name="fa-solid fa-chevron-right" /><span>Vendors</span></nav>
    <header className="category-directory__heading"><h1>{categoryName ? `${categoryName} Vendors` : selectedBrand ? "Brand Vendors" : "All Vendors"}</h1><p>{categoryName ? `Explore approved stores with ${categoryName.toLowerCase()} products.` : selectedBrand ? "Explore approved stores with products from this brand." : "Discover approved local stores and find your next favourite bottle."}</p></header>
    <DirectoryControls sort={sort} view={view} onSortChange={setSort} onViewChange={setView} />
    {loading ? <LoadingState /> : error ? <div className="store-state error">{error}</div> : <div className={`vendor-directory__grid ${view === "list" ? "is-list" : ""}`}>
      {sortedVendors.map((vendor, index) => <Link className="vendor-directory__card" to={`${vendorProductsPath(vendor)}${selectedCategory || selectedBrand ? `?${new URLSearchParams({ ...(selectedCategory ? { categories: selectedCategory } : {}), ...(selectedBrand ? { brands: selectedBrand } : {}) }).toString()}` : ""}`} key={vendor.id}><img src={unsplash(vendorImages[index % vendorImages.length], 600)} alt="" /><span className="vendor-directory__copy"><span className="vendor-directory__icon"><Icon name="fa-solid fa-store" /></span><span><b>{vendor.name}</b><small><Icon name="fa-solid fa-location-dot" /> {[vendor.city, vendor.state].filter(Boolean).join(", ") || vendor.country || "Australia"}</small><em>{vendor.productCount ?? 0} products</em></span><span className="category-directory__arrow"><Icon name="fa-solid fa-arrow-right" /></span></span></Link>)}
      {!vendors.length && <div className="store-state">No approved vendors have products in this category right now.</div>}
    </div>}
  </main>;
}
