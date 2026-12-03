import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import Topbar from "../../components/layout/Topbar";
import Footer from "../../components/layout/Footer";
import Icon from "../../components/common/Icon";
import logo from "../../assets/logo-50x50.png";
import { useCart } from "../useCart";

export type StoreLocation = { latitude: number; longitude: number };

export default function StorefrontLayout() {
  const { itemCount, subtotal, authenticated, logout } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [location, setLocation] = useState<StoreLocation | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationNoticeVisible, setLocationNoticeVisible] = useState(true);
  const requestLocation = () => {
    if (!navigator.geolocation) { setLocationMessage("Location is unavailable on this device."); return; }
    setLocationLoading(true);
    setLocationMessage("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setLocation({ latitude: coords.latitude, longitude: coords.longitude }); setLocationLoading(false); setLocationMessage("Location enabled. Find nearby shops on the vendors page."); },
      () => { setLocationLoading(false); setLocationMessage("Location unavailable. You can still browse all shops."); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };
  const closeMenu = () => setMenuOpen(false);
  const handleLogout = async () => { await logout().catch(() => undefined); closeMenu(); navigate("/", { replace: true }); };
  const submitSearch = (event: React.FormEvent) => { event.preventDefault(); closeMenu(); navigate(`/store/vendors?search=${encodeURIComponent(search.trim())}`); };
  const customerRoute = (path: string) => authenticated ? path : "/store/login";
  const customerRouteState = (path: string) => authenticated ? undefined : { from: path };
  const navLinks = <>
    <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
    <NavLink to="/store/categories" onClick={closeMenu}>Shop</NavLink>
    <NavLink to="/store/brands" onClick={closeMenu}>Brands</NavLink>
    <NavLink to="/store/vendors" onClick={closeMenu}>Vendors</NavLink>
    <NavLink to={customerRoute("/store/orders")} state={customerRouteState("/store/orders")} onClick={closeMenu}>My Orders</NavLink>
    <NavLink to={customerRoute("/store/account")} state={customerRouteState("/store/account")} onClick={closeMenu}>My Account</NavLink>
  </>;

  return <>
    <Topbar />
    <header className="main-header">
      <div className="header-shell">
        <div className="header-primary">
          <Link className="header-brand" to="/" aria-label="Chillbro home" onClick={closeMenu}>
            <img className="brand-logo-image" src={logo} alt="Chillbro" />
            <span className="brand-tag">GOOD DRINKS. GREAT TIMES.</span>
          </Link>
          <form className="searchbox" role="search" onSubmit={submitSearch}>
            <Icon name="fa-solid fa-magnifying-glass" className="searchbox__icon" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Search drinks, brands and occasions" aria-label="Search products" />
            <button type="submit" aria-label="Search"><span>Search</span><Icon name="fa-solid fa-arrow-right" /></button>
          </form>
          <div className="header-actions">
            <Link className="header-action vendor-signup-header" to="/store/vendor-signup"><Icon name="fa-solid fa-store" /><span>Become a Vendor</span></Link>
            {authenticated ? <div className="account-menu"><Link className="header-action header-account" to="/store/account" aria-haspopup="true"><Icon name="fa-regular fa-user" /><span>My Account</span><Icon name="fa-solid fa-chevron-down" className="account-menu__caret" /></Link><div className="account-menu__panel"><Link to="/store/account" onClick={closeMenu}><Icon name="fa-regular fa-user" /> Account overview</Link><Link to="/store/profile" onClick={closeMenu}><Icon name="fa-solid fa-pen" /> Update profile</Link><Link to="/store/orders" onClick={closeMenu}><Icon name="fa-solid fa-box" /> My orders</Link><Link to="/store/addresses" onClick={closeMenu}><Icon name="fa-solid fa-location-dot" /> Addresses</Link><button type="button" onClick={() => void handleLogout()}><Icon name="fa-solid fa-right-from-bracket" /> Logout</button></div></div> : <Link className="header-action header-account" to="/store/login"><Icon name="fa-regular fa-user" /><span>Sign in</span></Link>}
            {authenticated && <button className="header-action header-logout" type="button" onClick={() => void handleLogout()}><Icon name="fa-solid fa-right-from-bracket" /><span>Logout</span></button>}
            <Link className="header-cart-icon" to="/store/cart" aria-label={`Cart, ${itemCount} items`}><i className="fa-solid fa-cart-shopping" aria-hidden="true" /><span className="cart-badge">{itemCount}</span></Link>
            <Link className="cart-button" to="/store/cart"><Icon name="fa-solid fa-cart-shopping" /><span>${subtotal.toFixed(2)}</span></Link>
            <button className="menu-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded={menuOpen} aria-controls="storefront-navigation" onClick={() => setMenuOpen((open) => !open)}><Icon name={menuOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars"} /></button>
          </div>
        </div>
        <nav className="navlinks" aria-label="Main navigation">{navLinks}</nav>
        <nav id="storefront-navigation" className={`mobile-nav ${menuOpen ? "is-open" : ""}`} aria-label="Mobile navigation">
          {navLinks}
          <Link to="/store/vendor-signup" onClick={closeMenu}>Become a Vendor</Link>
          {authenticated && <button type="button" onClick={() => void handleLogout()}>Logout</button>}
        </nav>
      </div>
    </header>
    {locationNoticeVisible && <aside className="location-notice" aria-label="Find nearby shops"><div className="location-notice__text"><strong>Find nearby shops</strong><span role="status">{locationMessage || "Share your location to see shops near you."}</span></div>{!location && <button type="button" onClick={requestLocation} disabled={locationLoading}>{locationLoading ? "Finding location…" : "Use my location"}</button>}<Link to="/store/vendors">View shops</Link><button type="button" className="location-notice__close" aria-label="Dismiss location notice" onClick={() => setLocationNoticeVisible(false)}>×</button></aside>}
    <Outlet context={{ location }} />
    <Footer />
  </>;
}
