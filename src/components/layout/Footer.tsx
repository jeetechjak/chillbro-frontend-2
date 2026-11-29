import { footerColumns } from "../../data/navigation";
import Icon from "../common/Icon";
import logo from "../../assets/logo-50x50.png";
import { Link } from "react-router-dom";

const socials = [
  { label: "Instagram", icon: "fa-brands fa-instagram" },
  { label: "Facebook", icon: "fa-brands fa-facebook-f" },
  { label: "YouTube", icon: "fa-brands fa-youtube" },
];

const payments = ["VISA", "●●", "PayPal", "Pay", "G Pay"];

export default function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div className="footer-brand-col">
          <img className="footer-brand-image" src={logo} alt="Chillbro" />
          <Link className="footer-vendor-link" to="/store/vendor-signup">Become a Vendor</Link>
          <p className="footer-tagline">Australia’s trusted liquor delivery platform.</p>
          <div className="socials">
            {socials.map(({ label, icon }) => (
              <a key={label} href="#" aria-label={label}>
                <Icon name={icon} />
              </a>
            ))}
          </div>
        </div>

        {footerColumns.map((column) => (
          <div className="footer-col" key={column.title}>
            <h5>{column.title}</h5>
            {column.links.map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
        ))}

        <div className="footer-col">
          <div className="footer-assurance">
            <Icon name="fa-solid fa-truck-fast" />
            <span>
              <strong>We deliver responsibly</strong>
              <br />
              30–45 mins
            </span>
          </div>
          <hr className="footer-divider" />
          <div className="footer-assurance">
            <Icon name="fa-solid fa-circle-exclamation" />
            <span>
              <strong>You’re 18+</strong>
              <br />
              You must be 18+ to purchase alcohol
            </span>
          </div>
        </div>

        <div>
          <div className="footer-assurance">
            <Icon name="fa-solid fa-lock" />
            <span>
              <strong>100% Secure</strong>
              <br />
              Payments
            </span>
          </div>
          <div className="payments">
            {payments.map((method) => (
              <span className="pay" key={method}>
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="copyright">© {new Date().getFullYear()} Chillbro. All Rights Reserved.</div>
    </footer>
  );
}
