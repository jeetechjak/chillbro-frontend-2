import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { apiRequest } from "../../config/api";
import type { Product, Vendor } from "../../types";
import { FALLBACK_PRODUCT_IMAGE, unsplash } from "../../utils/images";
import { formatPrice } from "../../utils/format";
import { mapProduct } from "../../utils/product";
import { useCart } from "../useCart";
import { vendorProductsPath } from "../utils/routes";

interface StoreCategory { id: string; name: string; url_key: string; description?: string; image_url?: string | null; }
interface StoreBrand { id: string; name: string; slug: string; logo_url?: string | null; }

const benefits = [
  ["fa-solid fa-shield-halved", "Licensed Australian Retailer", "100% Genuine Products"], ["fa-solid fa-truck", "30–45 Min Delivery", "In Sydney & surrounding areas"], ["fa-solid fa-circle-check", "Age Verified 18+", "ID check at delivery"], ["fa-solid fa-credit-card", "Secure Payment", "Multiple payment options"], ["fa-regular fa-star", "Thousands of Happy Customers", "4.8/5 average rating"],
] as const;
const occasions = [["Weekend BBQ", "photo-1528605248644-14dd04022da1"], ["Date Night", "photo-1510812431401-41d2bd2722f3"], ["Cocktail Party", "photo-1514362545857-3bc16c4c7d1b"], ["Dinner Party", "photo-1511795409834-ef04bbd61622"], ["Corporate Gifts", "photo-1513201099705-a9746e1e201f"], ["Housewarming", "photo-1600210492486-724fe5c67fb0"]] as const;
const vendorImages = ["photo-1517248135467-4c7edcad34c4", "photo-1514933651103-005eec06c04b", "photo-1555396273-367ea4eb4db5", "photo-1559339352-11d035aa65de", "photo-1515003197210-e0cd71810b5f", "photo-1527281400683-1aae777175f8", "photo-1516997121675-4c2d1684aa3e", "photo-1574096079513-d8259312b785"];
const vendorLocation = (vendor: Vendor) => [vendor.city, vendor.state].filter(Boolean).join(", ") || vendor.country || "Sydney, NSW";

export default function StoreHome() {
  const { add } = useCart();
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [brands, setBrands] = useState<StoreBrand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    apiRequest<{ data: StoreCategory[] }>("/api/storefront/categories").then((result) => setCategories(result.data)).catch(() => setCategories([]));
    apiRequest<{ data: StoreBrand[] }>("/api/storefront/brands").then((result) => setBrands(result.data)).catch(() => setBrands([]));
    apiRequest<{ data: Record<string, unknown>[] }>("/api/storefront/products?limit=5").then((result) => setProducts(result.data.map(mapProduct))).catch(() => setProducts([]));
    apiRequest<{ data: Vendor[] }>("/api/storefront/vendors").then((result) => setVendors(result.data)).catch(() => setVendors([]));
  }, []);

  return <main className="chill-home">
    <section className="chill-home__hero" aria-label="Weekend drinks promotion"><div className="chill-home__hero-copy"><div className="chill-home__eyebrow">Australia&apos;s trusted liquor delivery</div><h1>Enjoy Your Weekend</h1><p><strong>With Australia&apos;s Favourite Drinks</strong><br />Premium selection. Fast delivery. Great times.</p><Link className="chill-home__button" to="/store/vendors">Shop Now <Icon name="fa-solid fa-arrow-right" /></Link><Link className="chill-home__button chill-home__button--outline" to="/store/vendors">Explore Deals</Link></div><div className="chill-home__discount"><span>SAVE UP TO</span><b>20%</b><span>ON SELECTED BRANDS</span></div></section>
    <section className="chill-home__benefits" aria-label="Why shop with Chillbro">{benefits.map(([icon, title, text]) => <div className="chill-home__benefit" key={title}><Icon name={icon} /><div><b>{title}</b><small>{text}</small></div></div>)}</section>
    <div className="chill-home__layout"><div className="chill-home__main">
      <section className="chill-home__section"><HomeSectionHeading title="Shop by Category" href="/store/categories" label="View All Categories" /><div className="chill-home__categories">{categories.slice(0, 4).map((category) => <Link className="chill-home__category" to={`/store/vendors?category=${encodeURIComponent(category.url_key)}`} key={category.id}><img src={category.image_url || FALLBACK_PRODUCT_IMAGE} alt={category.name} /><b>{category.name}</b><small>{category.description || "Explore the collection"}</small></Link>)}{!categories.length && <EmptyState message="Categories will appear here soon." />}</div></section>
      <section className="chill-home__section"><HomeSectionHeading title="Shop by Brands" href="/store/brands" label="View All Brands" /><div className="chill-home__brands">{brands.slice(0, 4).map((brand) => <Link className="chill-home__brand" to={`/store/vendors?brand=${encodeURIComponent(brand.slug)}`} key={brand.id}>{brand.logo_url ? <img src={brand.logo_url} alt={brand.name} /> : <span>{brand.name}</span>}<b>{brand.name}</b><small>Shop the brand <Icon name="fa-solid fa-arrow-right" /></small></Link>)}{!brands.length && <EmptyState message="Brands will appear here soon." />}</div></section>
      <section className="chill-home__section"><HomeSectionHeading title="Best Sellers" href="/store/vendors" label="View All Best Sellers" /><div className="chill-home__products">{products.map((product) => <article className="chill-home__product" key={product.id}><Link to={`/store/products/${product.id}`}><img src={product.image} alt={product.imageAlt} /></Link><h3><Link to={`/store/products/${product.id}`}>{product.name}</Link></h3><small>{product.size || product.description || "Standard bottle"}</small><div className="chill-home__rating"><Icon name="fa-solid fa-star" /> <span>{product.rating || "New"}{product.reviews ? ` (${product.reviews.toLocaleString()})` : ""}</span></div><div className="chill-home__price">{formatPrice(product.price)}</div><button type="button" onClick={() => add(product)}><Icon name="fa-solid fa-cart-shopping" /> Add to Cart</button></article>)}{!products.length && <EmptyState message="Best-selling products will appear here soon." />}</div></section>
      <section className="chill-home__section"><HomeSectionHeading title="Approved Vendors" href="/store/vendors" label="View All Vendors" /><div className="chill-home__vendors">{vendors.slice(0, 8).map((vendor, index) => <Link className="chill-home__vendor" to={vendorProductsPath(vendor)} key={String(vendor.id)}><img src={unsplash(vendorImages[index % vendorImages.length], 500)} alt="" /><span className="chill-home__vendor-info"><span className="chill-home__store-icon"><Icon name="fa-solid fa-store" /></span><span><b>{vendor.name}</b><small><Icon name="fa-solid fa-location-dot" /> {vendorLocation(vendor)}</small></span><span className="chill-home__arrow"><Icon name="fa-solid fa-arrow-right" /></span></span></Link>)}{!vendors.length && <EmptyState message="Approved vendors will appear here soon." />}</div></section>
      <section className="chill-home__section"><HomeSectionHeading title="Shop by Occasion" href="/store/vendors" label="View All" /><div className="chill-home__occasions">{occasions.map(([name, photo]) => <Link className="chill-home__occasion" to="/store/vendors" key={name}><img src={unsplash(photo, 600)} alt="" /><b>{name}</b></Link>)}</div></section>
    </div><aside className="chill-home__sidebar" aria-label="Promotions"><Promo title="Member Rewards" text="Drink more. Get more. Earn points, unlock exclusive offers and early access to sales." action="Join Now" href="#newsletter" /><Promo title="Delivered Tonight" text="30–45 minutes to Sydney & nearby areas." action="Order Now" href="/store/vendors" /><Promo title="Perfect Pairings" text="Find the perfect drink for every occasion." action="Explore Now" href="/store/vendors" /></aside></div>
    <section className="chill-home__subscribe" id="newsletter"><div><h2>Get $10 Off Your First Order</h2><p>Subscribe for exclusive offers, new arrivals and more.</p></div><form onSubmit={(event) => { event.preventDefault(); setSubscribed(true); setEmail(""); }}><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter your email address" aria-label="Email address" required /><button type="submit">Subscribe</button></form>{subscribed && <span className="chill-home__subscribe-status" role="status">Thanks for subscribing!</span>}</section>
  </main>;
}

function HomeSectionHeading({ title, href, label }: { title: string; href: string; label: string }) { return <div className="chill-home__section-head"><h2>{title}</h2><span /><Link to={href}>{label} <Icon name="fa-solid fa-arrow-right" /></Link></div>; }
function EmptyState({ message }: { message: string }) { return <p className="chill-home__empty">{message}</p>; }
function Promo({ title, text, action, href }: { title: string; text: string; action: string; href: string }) { return <div className="chill-home__promo"><h3>{title}</h3><p>{text}</p>{href.startsWith("#") ? <a className="chill-home__button" href={href}>{action} <Icon name="fa-solid fa-arrow-right" /></a> : <Link className="chill-home__button" to={href}>{action} <Icon name="fa-solid fa-arrow-right" /></Link>}</div>; }
