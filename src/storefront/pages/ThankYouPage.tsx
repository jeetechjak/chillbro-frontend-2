import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../../config/api';

export default function ThankYouPage() {
  const { orderId = '' } = useParams();
  const [orderNumber, setOrderNumber] = useState('');

  useEffect(() => {
    if (!orderId) return;
    apiRequest<{ data?: { order_number?: string } }>(`/api/orders/${encodeURIComponent(orderId)}`)
      .then((result) => setOrderNumber(result.data?.order_number || ''))
      .catch(() => undefined);
  }, [orderId]);

  return <main className="store-page centered-page"><div className="success-card"><i className="fa-solid fa-circle-check" /><span className="eyebrow">Order confirmed</span><h1>Thank you for your order</h1><p>Your order has been received and the vendor will process it shortly.</p><p className="order-reference">Order reference: <strong>{orderNumber || 'Loading…'}</strong></p><div><Link className="btn btn-wine" to={`/store/orders/${encodeURIComponent(orderId)}/tracking`}>Track Order</Link><Link className="btn btn-light ms-2" to="/store/vendors">Continue Shopping</Link></div></div></main>;
}
