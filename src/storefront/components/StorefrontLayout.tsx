import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Topbar from "../../components/layout/Topbar";
import Footer from "../../components/layout/Footer";
import Icon from "../../components/common/Icon";
import logo from "../../assets/logo-50x50.png";
import { useCart } from "../useCart";
import type { Product } from "../../types";
import { apiRequest } from "../../config/api";
import { mapProduct } from "../../utils/product";

export type StoreLocation = { latitude: number; longitude: number };
interface SearchResponse { rows?: Record<string, unknown>[]; data?: Record<string, unknown>[]; products?: Record<string, unknown>[]; }
const locationStorageKey = "chillbro-store-location";
const readStoredLocation = (): StoreLocation | null => {
  try {
    const stored = JSON.parse(localStorage.getItem(locationStorageKey) || "null") as Partial<StoreLocation> | null;
    return stored && Number.isFinite(stored.latitude) && Number.isFinite(stored.longitude)
      ? { latitude: Number(stored.latitude), longitude: Number(stored.longitude) }
      : null;
  } catch {
    return null;
  }
};

export default function StorefrontLayout() {
  const { itemCount, subtotal, authenticated, logout } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [location, setLocation] = useState<StoreLocation | null>(() => readStoredLocation());
  const [locationMessage, setLocationMessage] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationPermission, setLocationPermission] = useState<PermissionState | "unknown">("unknown");
  const [locationNoticeVisible, setLocationNoticeVisible] = useState(() => readStoredLocation() === null);
  useEffect(() => {
    if (!navigator.permissions?.query) return undefined;
    let permissionStatus: PermissionStatus | undefined;
    void navigator.permissions.query({ name: "geolocation" }).then((status) => {
      permissionStatus = status;
      setLocationPermission(status.state);
      status.onchange = () => setLocationPermission(status.state);
    }).catch(() => setLocationPermission("unknown"));
    return () => {
      if (permissionStatus) permissionStatus.onchange = null;
    };
  }, []);
  const requestLocation = () => {
    if (!navigator.geolocation) { setLocationMessage("Location is unavailable on this device."); return; }
    if (locationPermission === "denied") {
      setLocationMessage("Location access is blocked. Allow it in your browser site settings, then select Try again.");
      setLocationNoticeVisible(true);
      return;
    }
    setLocationLoading(true);
    setLocationMessage("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const nextLocation = { latitude: coords.latitude, longitude: coords.longitude };
        setLocation(nextLocation);
        try { localStorage.setItem(locationStorageKey, JSON.stringify(nextLocation)); } catch { /* Storage may be disabled. */ }
        setLocationLoading(false);
        setLocationPermission("granted");
        setLocationMessage("Location enabled. Find nearby shops on the vendors page.");
        setLocationNoticeVisible(false);
      },
      (error) => {
        setLocationLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationPermission("denied");
          setLocationMessage("Location access is blocked. Allow it in your browser site settings, then select Try again.");
        } else {
          setLocationMessage("We could not determine your location. Please try again.");
        }
        setLocationNoticeVisible(true);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };
  const closeMenu = () => setMenuOpen(false);
  const handleLogout = async () => { await logout().catch(() => undefined); closeMenu(); navigate("/", { replace: true }); };
  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) { setSuggestions([]); return undefined; }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      apiRequest<SearchResponse>(`/api/storefront/products?search=${encodeURIComponent(term)}&limit=5`, { signal: controller.signal })
        .then((result) => setSuggestions((result.rows ?? result.data ?? result.products ?? []).map(mapProduct)))
        .catch(() => { if (!controller.signal.aborted) setSuggestions([]); });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [search]);
  const submitSearch = (event: React.FormEvent) => { event.preventDefault(); const term = search.trim(); closeMenu(); setSearchOpen(false); if (term) navigate(`/store/search?q=${encodeURIComponent(term)}`); };
  const navLinks = <>
    <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
    <NavLink to="/store/categories" onClick={closeMenu}>Shop</NavLink>
    <NavLink to="/store/brands" onClick={closeMenu}>Brands</NavLink>
    <NavLink to="/store/vendors" onClick={closeMenu}>Vendors</NavLink>
    <NavLink to="/store/driver-signup" onClick={closeMenu}>Become a Driver</NavLink>
    {authenticated
      ? <NavLink to="/store/orders" onClick={closeMenu}>My Orders</NavLink>
      : <Link to="/store/login" state={{ from: "/store/orders" }} onClick={closeMenu}>My Orders</Link>}
    {authenticated
      ? <NavLink to="/store/account" onClick={closeMenu}>My Account</NavLink>
      : <Link to="/store/login" state={{ from: "/store/account" }} onClick={closeMenu}>My Account</Link>}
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
          <div className="header-search-wrap">
            <form className="searchbox" role="search" onSubmit={submitSearch}>
              <Icon name="fa-solid fa-magnifying-glass" className="searchbox__icon" />
              <input value={search} onFocus={() => setSearchOpen(true)} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} type="search" placeholder="Search drinks, brands and occasions" aria-label="Search products" />
              <button type="submit" aria-label="Search"><span>Search</span><Icon name="fa-solid fa-arrow-right" /></button>
            </form>
            {searchOpen && search.trim().length >= 2 && <div className="header-search-suggestions" role="listbox">
              {suggestions.map((product) => <Link key={String(product.id)} to={`/store/products/${product.id}`} onClick={() => setSearchOpen(false)}><span>{product.name}</span><small>{product.vendorName || "Approved vendor"}</small></Link>)}
              {suggestions.length === 0 && <span className="header-search-suggestions__empty">Searching products…</span>}
              <button type="button" onClick={() => { setSearchOpen(false); navigate(`/store/search?q=${encodeURIComponent(search.trim())}`); }}>View all results</button>
            </div>}
          </div>
          <div className="header-actions">
            <button className="header-action location-trigger" type="button" onClick={() => setLocationNoticeVisible(true)} aria-label={location ? "Change location" : "Allow location access"}><Icon name="fa-solid fa-location-dot" /><span>{location ? "Change location" : "Allow location"}</span></button>
            <Link className="header-action vendor-signup-header" to="/store/vendor-signup"><Icon name="fa-solid fa-store" /><span>Become a Vendor</span></Link>
            <Link className="header-action vendor-signup-header" to="/store/driver-signup"><Icon name="fa-solid fa-truck" /><span>Become a Driver</span></Link>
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
          <Link to="/store/driver-signup" onClick={closeMenu}>Become a Driver</Link>
          {authenticated && <button type="button" onClick={() => void handleLogout()}>Logout</button>}
        </nav>
      </div>
    </header>
    {locationNoticeVisible && <aside className="location-notice" aria-label="Find nearby shops"><div className="location-notice__text"><strong>Find nearby shops</strong><span role="status">{locationMessage || "Share your location to see shops near you."}</span>{locationPermission === "denied" && <small className="location-notice__help">Browser settings may be required after a previous denial.</small>}</div><button type="button" onClick={requestLocation} disabled={locationLoading}>{locationLoading ? "Finding location…" : locationPermission === "denied" ? "Try again" : location ? "Update location" : "Allow location"}</button><Link to="/store/vendors">View shops</Link><button type="button" className="location-notice__close" aria-label="Dismiss location notice" onClick={() => setLocationNoticeVisible(false)}>×</button></aside>}
    <Outlet context={{ location }} />
    <Footer />
  </>;
}
