import { brands } from "../../data/brands";
import Icon from "../common/Icon";

export default function BrandBand() {
  return (
    <section className="brand-band">
      <h3>Featured Brands</h3>
      <div className="brand-logos">
        {brands.map((brand) => (
          <div className="brand-logo" key={brand.main + (brand.caption ?? "")}>
            {brand.main}
            {brand.caption && <small>{brand.caption}</small>}
          </div>
        ))}
      </div>
      <a className="view-all text-white" href="#">
        View All <Icon name="fa-solid fa-arrow-right" className="ms-1" />
      </a>
    </section>
  );
}
