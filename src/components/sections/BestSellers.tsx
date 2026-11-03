import { bestSellers } from "../../data/products";
import ProductCard from "../common/ProductCard";
import SectionHeading from "../common/SectionHeading";

export default function BestSellers() {
  return (
    <section className="section">
      <SectionHeading title="Best Sellers" />
      <div className="best-layout">
        <div className="products">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
