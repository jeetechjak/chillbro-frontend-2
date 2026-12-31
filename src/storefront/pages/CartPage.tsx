import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../useCart';
import { formatPrice } from '../../utils/format';
import { usePricing } from '../usePricing';

export default function CartPage() {
  const { items, subtotal, update, remove } = useCart();
  const navigate = useNavigate();
  const pricing = usePricing(null);
  const total = subtotal + pricing.platform_service_fee;

  return <main className="store-page">
    <div className="store-heading"><div><span className="eyebrow">Your selection</span><h1>Shopping Cart</h1></div></div>
    {!items.length ? <div className="store-state">Your cart is empty. <Link className="store-link" to="/store/vendors">Browse vendors</Link></div> : <div className="cart-layout">
      <section className="cart-list">{items.map(({ product, quantity }) => <article className="cart-item" key={String(product.id)}>
        <img src={product.image} alt={product.imageAlt} />
        <div><Link to={`/store/products/${product.id}`}><h3>{product.name}</h3></Link><p>{product.size}</p><strong>{formatPrice(product.price)}</strong></div>
        <div className="quantity-control"><button type="button" onClick={() => update(product.id, quantity - 1)}>−</button><strong>{quantity}</strong><button type="button" onClick={() => update(product.id, quantity + 1)}>+</button></div>
        <button className="remove-button" type="button" onClick={() => remove(product.id)}>Remove</button>
      </article>)}</section>
      <aside className="summary-card"><h2>Order Summary</h2>
        <p><span>Items Subtotal (incl. GST)</span><strong>{formatPrice(subtotal)}</strong></p>
        <p><span>Platform Service Fee</span><strong>{formatPrice(pricing.platform_service_fee)}</strong></p>
        <hr /><p className="summary-total"><span>Cart Total</span><strong>{formatPrice(total)}</strong></p>
        <button type="button" className="btn btn-wine w-100" onClick={() => navigate('/store/checkout')}>Proceed to Checkout</button>
      </aside>
    </div>}
  </main>;
}
