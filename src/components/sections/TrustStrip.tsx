import { trustItems } from "../../data/trust";
import Icon from "../common/Icon";

export default function TrustStrip() {
  return (
    <section className="trust-strip" aria-label="Why shop with Chillbro">
      {trustItems.map((item) => (
        <div className="trust-item" key={item.title}>
          <Icon name={item.icon} />
          <div>
            <strong>{item.title}</strong>
            <small>{item.subtitle}</small>
          </div>
        </div>
      ))}
    </section>
  );
}
