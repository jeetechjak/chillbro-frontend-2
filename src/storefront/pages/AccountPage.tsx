import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../../config/api';
import Icon from '../../components/common/Icon';
import AccountSidebar from '../components/AccountSidebar';
import { useCart } from '../useCart';

type AccountOrder = { status?: string };
type AccountTicket = { status?: string };
const metric = (value: number) => value.toLocaleString('en-AU');

export default function AccountPage() {
  const { authenticated, authChecked } = useCart();
  const location = useLocation();
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [tickets, setTickets] = useState<AccountTicket[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    setLoading(true);
    Promise.allSettled([
      apiRequest<{ data?: AccountOrder[] }>('/api/orders?limit=100'),
      apiRequest<{ data?: AccountTicket[] }>('/api/support-tickets?limit=100'),
    ]).then(([ordersResult, ticketsResult]) => {
      if (!active) return;
      if (ordersResult.status === 'fulfilled') setOrders(ordersResult.value.data ?? []);
      if (ticketsResult.status === 'fulfilled') setTickets(ticketsResult.value.data ?? []);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authenticated]);

  if (!authChecked) return <main className="store-page"><div className="store-state">Checking your account session…</div></main>;
  if (!authenticated) return <main className="store-page"><div className="store-state">Sign in to proceed to your account. <Link className="store-link" to="/store/login" state={{ from: `${location.pathname}${location.search}` }}>Sign in</Link></div></main>;

  const deliveredOrders = orders.filter((order) => order.status === 'delivered').length;
  const activeOrders = orders.filter((order) => !['delivered', 'cancelled'].includes(String(order.status))).length;
  const openTickets = tickets.filter((ticket) => !['resolved', 'closed'].includes(String(ticket.status))).length;
  const resolvedTickets = tickets.filter((ticket) => ['resolved', 'closed'].includes(String(ticket.status))).length;
  const summaryCard = (icon: string, tone: string, value: number, title: string, note: string) => (
    <article className="account-summary-card"><span className={`account-summary-card__icon account-summary-card__icon--${tone}`}><Icon name={icon} /></span><div><strong>{loading ? '—' : metric(value)}</strong><span>{title}</span><small>{note}</small></div></article>
  );

  return <main className="store-page"><div className="account-layout"><AccountSidebar /><section>
    <div className="store-heading"><div><span className="eyebrow">Your account</span><h1>Account Overview</h1><p>A quick summary of your orders and support activity.</p></div></div>
    <section className="account-overview-section" aria-labelledby="order-summary-title"><header className="account-overview-header"><div><h2 id="order-summary-title">Order Summary</h2><p>Your current order activity</p></div><Icon name="fa-solid fa-box" /></header><div className="account-summary-grid">{summaryCard('fa-solid fa-box', 'wine', orders.length, 'Total Orders', 'All orders placed')}{summaryCard('fa-solid fa-circle-check', 'green', deliveredOrders, 'Completed Orders', 'Successfully delivered')}{summaryCard('fa-solid fa-clock', 'gold', activeOrders, 'Active Orders', 'Currently in progress')}</div></section>
    <section className="account-overview-section" aria-labelledby="support-summary-title"><header className="account-overview-header"><div><h2 id="support-summary-title">Support Summary</h2><p>Your support ticket activity</p></div><Icon name="fa-solid fa-headset" /></header><div className="account-summary-grid">{summaryCard('fa-solid fa-ticket', 'wine', tickets.length, 'Total Tickets', 'All support requests')}{summaryCard('fa-solid fa-comments', 'gold', openTickets, 'Open Tickets', 'Awaiting resolution')}{summaryCard('fa-solid fa-circle-check', 'green', resolvedTickets, 'Resolved Tickets', 'Completed conversations')}</div></section>
  </section></div></main>;
}
