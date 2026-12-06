import { NavLink } from 'react-router-dom';

export default function AccountSidebar() {
  return <aside className="account-nav" aria-label="Account navigation">
    <strong>My Account</strong>
    <NavLink to="/store/account" end>Account overview</NavLink>
    <NavLink to="/store/orders">My orders</NavLink>
    <NavLink to="/store/profile">Profile</NavLink>
    <NavLink to="/store/addresses">Addresses</NavLink>
    <NavLink to="/store/reset-password">Change password</NavLink>
    <NavLink to="/store/support">Support tickets</NavLink>
  </aside>;
}
