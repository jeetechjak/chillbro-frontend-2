import type { SyntheticEvent } from "react";
import type { Product } from "../../types";
import { formatPrice } from "../../utils/format";
import { FALLBACK_PRODUCT_IMAGE } from "../../utils/images";
import Icon from "./Icon";
import { Link } from "react-router-dom";
import { useCart } from "../../storefront/useCart";
import { useEffect, useRef, useState } from "react";

interface ProductCardProps {
  product: Product;
}

function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget;
  if (img.src !== FALLBACK_PRODUCT_IMAGE) img.src = FALLBACK_PRODUCT_IMAGE;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { add } = useCart();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState("");
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { name, description, size, price, rating, reviews, image, imageAlt } = product;

  useEffect(() => () => {
    if (addedTimer.current) clearTimeout(addedTimer.current);
  }, []);

  const handleAdd = async () => {
    setAdding(true);
    setAdded(false);
    setCartError("");
    if (addedTimer.current) clearTimeout(addedTimer.current);
    try {
      await add(product);
      setAdded(true);
      addedTimer.current = setTimeout(() => setAdded(false), 3000);
    } catch (error) {
      setCartError(error instanceof Error ? error.message : "Unable to add product to cart.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="product-card">
      <button type="button" className="heart" aria-label={`Add ${name} to wishlist`}>
        <Icon name="fa-regular fa-heart" />
      </button>
      <Link to={`/store/products/${product.id}`} className="product-image">
        <img src={image} alt={imageAlt} loading="lazy" onError={handleImageError} />
      </Link>
      <div className="rating">
        <Icon name="fa-solid fa-star" /> {rating} ({reviews})
      </div>
      <h4><Link to={`/store/products/${product.id}`}>{name}</Link></h4>
      <p>
        {description}
        <br />
        {size}
      </p>
      <div className="price-row">
        <span className="price">{formatPrice(price)}</span>
        <span className="delivery-tag">
          <Icon name="fa-solid fa-truck" /> 30–45 mins
        </span>
      </div>
      <button type="button" className="add-cart" disabled={adding} onClick={() => void handleAdd()}>
        {adding ? "Adding..." : added ? "Added" : "Add to Cart"}
      </button>
      {cartError && <small className="form-error" role="alert">{cartError}</small>}
    </article>
  );
}
