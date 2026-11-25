import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../config/api";
import Icon from "../common/Icon";
interface StoreBrand { id: string; name: string; slug: string; logo_url?: string | null; }
export default function BrandBand() { const [brands, setBrands] = useState<StoreBrand[]>([]); useEffect(() => { apiRequest<{ data: StoreBrand[] }>("/api/storefront/brands").then((result) => setBrands(result.data)).catch(() => setBrands([])); }, []); return <section className="brand-band"><h3>Featured Brands</h3><div className="brand-logos">{brands.slice(0, 6).map((brand) => <Link className="brand-logo" to={`/store/vendors?brand=${encodeURIComponent(brand.slug)}`} key={brand.id}>{brand.logo_url ? <img src={brand.logo_url} alt={brand.name} style={{ maxWidth: "90px", maxHeight: "26px" }} /> : brand.name}</Link>)}</div><Link className="view-all text-white" to="/store/vendors">View All <Icon name="fa-solid fa-arrow-right" className="ms-1" /></Link></section>; }
