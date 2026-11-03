import { categories } from "../../data/categories";
import SectionHeading from "../common/SectionHeading";
import Sidebar from "./Sidebar";

export default function Categories() {
  return (
    <section className="section">
      <SectionHeading title="Shop by Category" />
      <div className="category-layout">
        <div className="category-grid">
          {categories.map((category) => (
            <a className="category-card" href="#" key={category.name}>
              <img src={category.image} alt={category.imageAlt} loading="lazy" />
              <div className="category-info">
                <strong>{category.name}</strong>
                <span>{category.description}</span>
              </div>
            </a>
          ))}
        </div>
        <Sidebar />
      </div>
    </section>
  );
}
