import Icon from "../common/Icon";
import { Link } from "react-router-dom";

export default function Topbar() {
  return (
    <div className="topbar">
      <div className="container-fluid px-4 d-flex align-items-center justify-content-between gap-3">
        <div className="d-flex gap-4 align-items-center">
          <span className="topbar-location">
            <Icon name="fa-solid fa-location-dot" className="me-2" />
            Delivering to Sydney, NSW <Icon name="fa-solid fa-chevron-down" className="ms-1" />
          </span>
          <span className="topbar-delivery">
            <Icon name="fa-solid fa-truck" className="me-2" />
            Fast, Reliable Delivery
          </span>
        </div>
        <span className="gold-text">GOOD DRINKS BRING PEOPLE TOGETHER</span>
        <div className="d-flex gap-3 top-extra align-items-center">
          <span>
            <Icon name="fa-solid fa-circle-exclamation" className="me-1" /> Alcohol will not be sold
            to anyone under the age of 18. Drink Responsibly.
          </span>
          <span>|</span>
          <Link to="/store/help-support">Help &amp; Support</Link>
          <span>|</span>
          <Link to="/store/orders">Track Order</Link>
        </div>
      </div>
    </div>
  );
}
