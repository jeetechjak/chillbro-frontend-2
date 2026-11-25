import { mainNav } from "../../data/navigation";
import Icon from "../common/Icon";
import logo from "../../assets/logo-50x50.png";

export default function Header() {
  return (
    <header className="main-header">
      <div className="container-fluid px-4">
        <div className="row align-items-center g-3">
          <div className="col-6 col-lg-2">
            <a href="#" aria-label="Chillbro home">
              <img className="brand-logo-image" src={logo} alt="Chillbro" />
              <div className="brand-tag">GOOD DRINKS. GREAT TIMES.</div>
            </a>
          </div>

          <div className="col-12 col-lg-5 order-3 order-lg-2">
            <label className="searchbox w-100">
              <Icon name="fa-solid fa-magnifying-glass" />
              <input
                type="search"
                placeholder="Search for products, brands or occasions..."
                aria-label="Search products"
              />
              <Icon name="fa-solid fa-magnifying-glass" />
            </label>
            <nav className="navlinks" aria-label="Main">
              {mainNav.map((link) => (
                <a key={link.label} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="col-6 col-lg-5 order-2 order-lg-3 d-flex justify-content-end align-items-center gap-3">
            <div className="header-action hide-mobile">
              <Icon name="fa-solid fa-location-dot" className="location-pin" />
              <span>
                <strong>Sydney, NSW</strong>
                <br />
                <small className="text-secondary">Change location</small>
              </span>
            </div>
            <div className="header-action hide-mobile">
              <Icon name="fa-regular fa-user" />
              <span>Sign In</span>
            </div>
            <div className="header-action hide-mobile">
              <Icon name="fa-regular fa-heart" />
              <span>Wishlist</span>
            </div>
            <div className="header-action">
              <i className="fa-solid fa-cart-shopping position-relative" aria-hidden="true">
                <span className="cart-badge position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  0
                </span>
              </i>
            </div>
            <button type="button" className="cart-button">
              <Icon name="fa-solid fa-cart-shopping" className="me-2" />
              $0.00
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
