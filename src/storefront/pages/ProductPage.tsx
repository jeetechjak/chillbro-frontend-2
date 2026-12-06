import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Icon from "../../components/common/Icon";
import ProductCard from "../../components/common/ProductCard";
import { apiRequest } from "../../config/api";
import type { Product } from "../../types";
import { mapProduct } from "../../utils/product";
import DirectoryBanner from "../components/DirectoryBanner";
import LoadingState from "../components/LoadingState";
import { useCart } from "../useCart";

export default function ProductPage() {
  const { productId = "" } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [adding, setAdding] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [cartError, setCartError] = useState("");
  const [detailTab, setDetailTab] = useState<"description" | "origin" | "tasting-notes" | "theme-tone" | "details" | "reviews">("description");
  const { add } = useCart();

  useEffect(() => () => {
    if (addedTimer.current) clearTimeout(addedTimer.current);
  }, []);

  useEffect(() => {
    apiRequest<{ data: Record<string, unknown> }>(`/api/storefront/products/${productId}`)
      .then((result) => {
        const next = mapProduct(result.data);
        setProduct(next);
        setSelectedImage(next.images?.[0] || next.image);
      })
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) return <main className="store-page"><LoadingState /></main>;
  if (!product) return <main className="store-page"><div className="store-state">Product not found.</div></main>;

  const bannerSubtitle = product.brand
    ? `${product.brand}${product.size ? ` · ${product.size}` : ""}`
    : "Premium liquor delivery";
  const categoryLabel = product.categories?.map((category) => category.name).filter(Boolean).join(", ") || product.category || "Uncategorised";
  const offerIsActive = product.specialPrice !== null && product.specialPrice !== undefined && product.price === product.specialPrice;
  const offerEndLabel = product.offerEnds ? new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", year: "numeric" }).format(new Date(product.offerEnds)) : "";
  const handleAdd = async () => {
    setAdding(true);
    setMessage("");
    setCartError("");
    if (addedTimer.current) clearTimeout(addedTimer.current);
    try {
      await add(product, quantity);
      setMessage("Added");
      addedTimer.current = setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setCartError(error instanceof Error ? error.message : "Unable to add product to cart.");
    } finally {
      setAdding(false);
    }
  };

  return <main className="store-page">
    <DirectoryBanner title={product.name} subtitle={bannerSubtitle} icon="fa-solid fa-wine-bottle" />
    <nav className="category-directory__crumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link><Icon name="fa-solid fa-chevron-right" /><span>Products</span><Icon name="fa-solid fa-chevron-right" /><span>{product.name}</span>
    </nav>
    <header className="category-directory__heading">
      <h1>Product Details</h1>
      <p>Explore details, availability and delivery options for {product.name}.</p>
    </header>
    <div className="product-detail">
      <div className="product-gallery">
        <div className="product-thumbs">
          {(product.images || [product.image]).map((image) => <button type="button" className={image === selectedImage ? "active" : ""} key={image} onClick={() => setSelectedImage(image)}><img src={image} alt="" /></button>)}
        </div>
        <div className="product-main-image"><img src={selectedImage || product.image} alt={product.imageAlt} /></div>
      </div>
      <section className="product-copy">
        <span className="eyebrow">{product.brand || "Chillbro selection"} <b aria-hidden="true">|</b> {categoryLabel}</span>
        <h1>{product.name}</h1>
        <p className="product-meta">{product.size} {product.sku ? `· SKU ${product.sku}` : ""}</p>
        <div className="rating"><Icon name="fa-solid fa-star" /> {product.rating || "New"} {product.reviews ? `(${product.reviews} reviews)` : ""}</div>
        <p className="product-description">{product.fullDescription || product.description}</p>
        <div className={`detail-price ${offerIsActive ? "is-on-offer" : ""}`}>
          <strong>A${product.price.toFixed(2)}</strong>
          {offerIsActive && product.basePrice !== undefined && product.basePrice !== product.price && <del>A${product.basePrice.toFixed(2)}</del>}
          {offerIsActive && offerEndLabel && <small>Offer ends {offerEndLabel}</small>}
        </div>
        <p className="stock-note">{product.stock && product.stock > 0 ? `${product.stock} available` : "Availability confirmed at checkout"}</p>
        <div className="product-purchase-row">
          <div><label htmlFor="product-quantity">Quantity</label><div className="quantity-control"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><strong id="product-quantity">{quantity}</strong><button type="button" aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}>+</button></div></div>
          <button type="button" className="btn btn-wine" disabled={adding} onClick={() => void handleAdd()}><Icon name={adding ? "fa-solid fa-spinner fa-spin" : "fa-solid fa-cart-shopping"} /> {adding ? "Adding..." : message || "Add to Cart"}</button>
        </div>
        {cartError && <p className="form-error" role="alert">{cartError}</p>}
      </section>
    </div>
    <section className="product-assurances" aria-label="Purchase assurances">
      <div><Icon name="fa-solid fa-truck-fast" /><span><b>Fast Delivery</b><small>30–45 min</small></span></div>
      <div><Icon name="fa-solid fa-certificate" /><span><b>Age Verified</b><small>18+ only</small></span></div>
      <div><Icon name="fa-regular fa-star" /><span><b>Genuine Products</b><small>Licensed retailer</small></span></div>
    </section>
    <section className="product-detail-tabs" aria-label="Product information">
      <div className="product-detail-tabs__nav" role="tablist" aria-label="Product information sections">
        <button type="button" role="tab" aria-selected={detailTab === "description"} className={detailTab === "description" ? "is-active" : ""} onClick={() => setDetailTab("description")}>Description</button>
        <button type="button" role="tab" aria-selected={detailTab === "origin"} className={detailTab === "origin" ? "is-active" : ""} onClick={() => setDetailTab("origin")}>Origin</button>
        <button type="button" role="tab" aria-selected={detailTab === "tasting-notes"} className={detailTab === "tasting-notes" ? "is-active" : ""} onClick={() => setDetailTab("tasting-notes")}>Tasting Notes</button>
        <button type="button" role="tab" aria-selected={detailTab === "theme-tone"} className={detailTab === "theme-tone" ? "is-active" : ""} onClick={() => setDetailTab("theme-tone")}>Theme Tone</button>
        <button type="button" role="tab" aria-selected={detailTab === "details"} className={detailTab === "details" ? "is-active" : ""} onClick={() => setDetailTab("details")}>Details</button>
        <button type="button" role="tab" aria-selected={detailTab === "reviews"} className={detailTab === "reviews" ? "is-active" : ""} onClick={() => setDetailTab("reviews")}>Reviews {product.reviews ? `(${product.reviews})` : ""}</button>
      </div>
      <div className="product-detail-tabs__content" role="tabpanel">
        {detailTab === "description" && <p>{product.fullDescription || product.description || "Product details will be confirmed by the vendor."}</p>}
        {detailTab === "origin" && <p>{product.origin || "Origin information has not been supplied for this product."}</p>}
        {detailTab === "tasting-notes" && (product.tastingNotes?.length ? <ul className="product-tasting-notes">{product.tastingNotes.map((note) => <li key={note}>{note}</li>)}</ul> : <p>Tasting notes have not been supplied for this product.</p>)}
        {detailTab === "theme-tone" && <p>{product.tone || "Theme tone has not been supplied for this product."}</p>}
        {detailTab === "details" && <dl><div><dt>Brand</dt><dd>{product.brand || "ChillBro selection"}</dd></div><div><dt>Size</dt><dd>{product.size || "Not specified"}</dd></div>{product.sku && <div><dt>SKU</dt><dd>{product.sku}</dd></div>}{product.vendorName && <div><dt>Sold by</dt><dd>{product.vendorName}</dd></div>}</dl>}
        {detailTab === "reviews" && <p>{product.reviews ? `${product.reviews} customer reviews are recorded for this product.` : "There are no customer reviews for this product yet."}</p>}
      </div>
    </section>
    <section className="product-related-section" aria-labelledby="related-products-title">
      <header><div><span className="eyebrow">You may also like</span><h2 id="related-products-title">Related Products</h2></div></header>
      {product.relatedProducts?.length
        ? <div className="product-related-grid">{product.relatedProducts.slice(0, 5).map((relatedProduct) => <ProductCard key={relatedProduct.id} product={relatedProduct} />)}</div>
        : <div className="product-related-empty">No related products are available for this item yet.</div>}
    </section>
  </main>;
}
