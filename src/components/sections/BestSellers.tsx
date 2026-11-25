import { useEffect, useState } from "react";
 import { useEffect, useState } from "react";
  import { useEffect, useState } from "react";
import { apiRequest } from "../../config/api";
import { mapProduct } from "../../utils/product";
import type { Product } from "../../types";
import ProductCard from "../common/ProductCard";
import SectionHeading from "../common/SectionHeading";

export default function BestSellers() {
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => { apiRequest<{ data: Record<string, unknown>[] }>("/api/storefront/products?limit=6").then((result) => setProducts(result.data.map(mapProduct))).catch(() => setProducts([])); }, []);
  return (
    <section className="section">
      <SectionHeading title="Best Sellers" />
      <div className="best-layout">
        <div className="products">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
