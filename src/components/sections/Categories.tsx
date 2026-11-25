import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../config/api";
import { FALLBACK_PRODUCT_IMAGE } from "../../utils/images";
import type { Vendor } from "../../types";
import SectionHeading from "../common/SectionHeading";
import Sidebar from "./Sidebar";

interface StoreCategory { id: string; name: string; url_key: string; description?: string; image_url?: string | null; }
export default function Categories() {
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [vendorsLoading, setVendorsLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ data: StoreCategory[] }>("/api/storefront/categories")
      .then((result) => setCategories(result.data))
      .catch(() => setCategories([]));

    apiRequest<{ data: Vendor[] }>("/api/storefront/vendors")
      .then((result) => setVendors(result.data))
      .catch(() => setVendors([]))
      .finally(() => setVendorsLoading(false));
  }, []);

  return (
    <section className="section">
      <SectionHeading title="Shop by Category" />

      <div className="category-layout">
        <div className="category-grid">
          {categories.slice(0, 6).map((category) => (
            <Link
              className="category-card"
              to={`/store/vendors?category=${encodeURIComponent(category.url_key)}`}
              key={category.id}
            >
              <img
                src={category.image_url || FALLBACK_PRODUCT_IMAGE}
                alt={category.name}
                loading="lazy"
              />
              <div className="category-info">
                <strong>{category.name}</strong>
                <span>{category.description || "Explore our collection"}</span>
              </div>
            </Link>
          ))}

          <section className="approved-vendors-section">
            <SectionHeading title="Approved Vendors" href="/store/vendors" />

            {vendorsLoading ? (
              <p className="approved-vendors-state">Loading approved vendors...</p>
            ) : vendors.length === 0 ? (
              <p className="approved-vendors-state">No approved vendors are available yet.</p>
            ) : (
              <div className="approved-vendors-grid">
                {vendors.slice(0, 4).map((vendor) => (
                  <Link
                    className="category-card approved-vendor-card"
                    to={`/store/vendors/${vendor.id}`}
                    key={String(vendor.id)}
                  >
                    <span className="approved-vendor-image" aria-hidden="true">
                      <i className="fa-solid fa-store" />
                    </span>
                    <span className="category-info">
                      <strong>{vendor.name}</strong>
                      <span>{vendor.city || vendor.country || "Explore vendor"}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <Sidebar />
      </div>
    </section>
  );
}
