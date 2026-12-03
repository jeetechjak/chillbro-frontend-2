import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { apiRequest } from "../../config/api";
import type { Vendor } from "../../types";
import LoadingState from "../components/LoadingState";
import DirectoryControls, { type DirectorySort, type DirectoryView } from "../components/DirectoryControls";
import DirectoryBanner from "../components/DirectoryBanner";
import { vendorProductsPath } from "../utils/routes";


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
      {sortedVendors.map((vendor) => <Link className="vendor-directory__card" to={`${vendorProductsPath(vendor)}${selectedCategory || selectedBrand ? `?${new URLSearchParams({ ...(selectedCategory ? { categories: selectedCategory } : {}), ...(selectedBrand ? { brands: selectedBrand } : {}) }).toString()}` : ""}`} key={vendor.id}><span className="vendor-card-art" aria-hidden="true"><Icon name="fa-solid fa-store" /></span><span className="vendor-directory__copy"><span className="vendor-directory__details"><b>{vendor.name}</b><small className="vendor-location">{[vendor.address_line_1, vendor.address_line_2, vendor.city, [vendor.state, vendor.postcode].filter(Boolean).join(' ')].filter(Boolean).join(", ") || vendor.country || "Australia"}</small></span><span className="category-directory__arrow"><Icon name="fa-solid fa-arrow-right" /></span></span></Link>)}
      {!vendors.length && <div className="store-state">No approved vendors have products in this category right now.</div>}
    </div>}
  </main>;
}
