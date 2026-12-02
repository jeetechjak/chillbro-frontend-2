import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../useCart';
import AccountSidebar from '../components/AccountSidebar';

export default function AccountPage() {
  const { authenticated, authChecked } = useCart();
  const location = useLocation();

  if (!authChecked) return <main className="store-page"><div className="store-state">Checking your account session…</div></main>;
  if (!authenticated) return <main className="store-page"><div className="store-state">Sign in to proceed to your account. <Link className="store-link" to="/store/login" state={{ from: `${location.pathname}${location.search}` }}>Sign in</Link></div></main>;

  return <main className="store-page"><div className="account-layout"><AccountSidebar /><section><div className="store-heading"><div><span className="eyebrow">Your account</span><h1>My Account</h1><p>Manage your orders, delivery details and account settings.</p></div></div><div className="account-card-grid"><Link to="/store/orders" className="account-action-card"><i className="fa-solid fa-box" /><div><strong>My Orders</strong><span>Track and review your orders</span></div></Link><Link to="/store/profile" className="account-action-card"><i className="fa-regular fa-user" /><div><strong>Update Profile</strong><span>Manage contact details</span></div></Link><Link to="/store/reset-password" className="account-action-card"><i className="fa-solid fa-lock" /><div><strong>Change Password</strong><span>Keep your account secure</span></div></Link><Link to="/store/addresses" className="account-action-card"><i className="fa-solid fa-location-dot" /><div><strong>Addresses</strong><span>Manage delivery addresses</span></div></Link></div></section></div></main>;
}
