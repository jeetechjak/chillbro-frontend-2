import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL, apiRequest } from '../../config/api';
import type { Order } from '../../types';
import LoadingState from '../components/LoadingState';
import AccountSidebar from '../components/AccountSidebar';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { apiRequest<{ data: Record<string, unknown>[] }>('/api/orders?limit=50').then((result) => setOrders(result.data.map((item) => ({ id: String(item.id), orderNumber: String(item.order_number), status: String(item.status), paymentStatus: String(item.payment_status), totalAmount: Number(item.total_amount), createdAt: String(item.created_at), items: [] })))).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, []);
  return <main className="store-page"><div className="account-layout"><AccountSidebar /><section><div className="store-heading"><div><span className="eyebrow">Your account</span><h1>My Orders</h1></div></div>{loading ? <LoadingState /> : error ? <div className="store-state error">{error} <Link to="/store/login">Sign in</Link></div> : <div className="orders-list">{orders.length ? orders.map((order) => <article className="order-card" key={order.id}><div><span className="eyebrow">{order.orderNumber}</span><h2>{new Date(order.createdAt).toLocaleDateString()}</h2></div><span className={`status-badge ${order.status}`}>{order.status.replaceAll('_', ' ')}</span><strong>${order.totalAmount.toFixed(2)}</strong><Link className="store-link" to={`/store/orders/${order.id}/tracking`}>View tracking <i className="fa-solid fa-arrow-right" /></Link><a className="store-link" target="_blank" rel="noreferrer" href={`${API_BASE_URL}/api/orders/${encodeURIComponent(order.id)}/invoices/customer.pdf`}>Invoice <i className="fa-solid fa-file-pdf" /></a></article>) : <div className="store-state">You have not placed an order yet.</div>}</div>}</section></div></main>;
}
