import Link from "next/link";
import { CATEGORIES, discountPct, type Product } from "@/lib/products";
import { money } from "@/lib/format";
import { STORE } from "@/lib/config";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product }: { product: Product }) {
  const cat = CATEGORIES.find((c) => c.id === product.category)?.name;
  const off = discountPct(product);
  return (
    <Link href={`/producto/${product.slug}`} className="product-card">
      <div style={{ position: "relative" }}>
        {off > 0 ? <span className="tag red">-{off}%</span> : product.tag && <span className="tag">{product.tag}</span>}
        <ProductImage product={product} showName={false} />
      </div>
      <div className="meta">
        <span className="cat">{cat}</span>
        <span className="name">{product.name}</span>
        <span className="price">
          {money(product.price)}
          {off > 0 && <s>{money(product.listPrice!)}</s>}
        </span>
        <small>
          {product.rentalOnly
            ? "Precio de alquiler · Consultá disponibilidad"
            : `Hasta ${STORE.installments} cuotas sin interés de ${money(product.price / STORE.installments)}`}
        </small>
      </div>
    </Link>
  );
}
