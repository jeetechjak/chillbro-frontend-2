import type { SyntheticEvent } from "react";
import type { Product } from "../../types";
import { formatPrice } from "../../utils/format";
import { FALLBACK_PRODUCT_IMAGE } from "../../utils/images";
import Icon from "./Icon";
import { Link } from "react-router-dom";
import { useCart } from "../../storefront/useCart";

interface ProductCardProps {
  product: Product;
}

function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget;
  if (img.src !== FALLBACK_PRODUCT_IMAGE) img.src = FALLBACK_PRODUCT_IMAGE;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { add } = useCart();
  const { name, description, size, price, rating, reviews, image, imageAlt } = product;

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
      <button type="button" className="add-cart" onClick={() => add(product)}>
        Add to Cart
      </button>
    </article>
  );
}
