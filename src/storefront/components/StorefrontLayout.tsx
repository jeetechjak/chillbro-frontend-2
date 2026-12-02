import { Link, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import Topbar from "../../components/layout/Topbar";
import Footer from "../../components/layout/Footer";
import Icon from "../../components/common/Icon";
import logo from "../../assets/logo-50x50.png";
import { useCart } from "../useCart";

export default function StorefrontLayout() {
  const { itemCount, subtotal, authenticated, logout } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const handleLogout = async () => {
    await logout().catch(() => undefined);
    navigate("/", { replace: true });
  };

  return (
    <>
      <Topbar />
      <header className="main-header">
        <div className="container-fluid px-4">
          <div className="row align-items-center g-3">
            <div className="col-6 col-lg-2">
              <Link to="/" aria-label="Chillbro home">
                <img className="brand-logo-image" src={logo} alt="Chillbro" />
                <div className="brand-tag">GOOD DRINKS. GREAT TIMES.</div>
              </Link>
            </div>
            <div className="col-12 col-lg-5 order-3 order-lg-2">
              <form className="searchbox w-100" onSubmit={(event) => { event.preventDefault(); navigate(`/store/vendors?search=${encodeURIComponent(search)}`); }}>
                <Icon name="fa-solid fa-magnifying-glass" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Search for products, brands or occasions..." aria-label="Search products" />
                <button type="submit" aria-label="Search"><Icon name="fa-solid fa-magnifying-glass" /></button>
              </form>
              <nav className="navlinks" aria-label="Main">
                <Link to="/store/vendors">Shop</Link>
                <Link to="/store/vendors?filter=brands">Brands</Link>
                <Link to="/store/vendors">Vendors</Link>
                <Link to="/store/orders">My Orders</Link>
                <Link to="/store/account">Profile</Link>
              </nav>
            </div>
            <div className="col-6 col-lg-5 order-2 order-lg-3 d-flex justify-content-end align-items-center gap-3">
              <Link className="header-action vendor-signup-header" to="/store/vendor-signup"><Icon name="fa-solid fa-store" /><span>Become a Vendor</span></Link>
              <Link className="header-action hide-mobile" to="/store/account"><Icon name="fa-regular fa-user" /><span>{authenticated ? "Account" : "Sign in"}</span></Link>
              {authenticated && <button className="header-action hide-mobile header-logout" type="button" onClick={() => void handleLogout()}><Icon name="fa-solid fa-right-from-bracket" /><span>Logout</span></button>}
              <Link className="header-action" to="/store/cart"><i className="fa-solid fa-cart-shopping position-relative" aria-hidden="true"><span className="cart-badge position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{itemCount}</span></i></Link>
              <Link className="cart-button" to="/store/cart"><Icon name="fa-solid fa-cart-shopping" className="me-2" />${subtotal.toFixed(2)}</Link>
            </div>
          </div>
        </div>
      </header>
      <Outlet />
      <Footer />
    </>
  );
}
