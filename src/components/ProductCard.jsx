import ProductImage from "./ProductImage.jsx";
import QuantityStepper from "./QuantityStepper.jsx";
import VariantChips from "./VariantChips.jsx";
import { formatMoney, getProductQty, getQty, variantKeyFor } from "../lib/bundle.js";

const cents = (n) => Math.round(n * 100);

export default function ProductCard({ product, state, dispatch }) {
  const key = variantKeyFor(product, state);
  const qty = getQty(state, product.id, key);
  const selected = getProductQty(state, product.id) > 0;
  const activeVariant = product.variants?.find((v) => v.id === key);
  const hasDiscount = product.compareAt != null && product.compareAt > product.price;
  const suffix = product.recurring ? `/${product.recurring}` : "";

  return (
    <article className={`card${selected ? " card--selected" : ""}`} data-product={product.id}>
      {product.badge && <span className="badge">{product.badge}</span>}

      <div className="card__media">
        <ProductImage product={product} variant={activeVariant} size={96} alt={product.title} />
      </div>

      <div className="card__body">
        <h3 className="card__title">
          {product.title}
          {product.required && <span className="card__required"> (Required)</span>}
        </h3>
        <p className="card__desc">
          {product.description}{" "}
          <a href={product.learnMoreUrl} onClick={(e) => e.preventDefault()}>
            Learn More
          </a>
        </p>

        {product.variants && (
          <VariantChips
            product={product}
            activeId={key}
            quantities={state.quantities[product.id]}
            onSelect={(variantId) => dispatch({ type: "selectVariant", productId: product.id, variantId })}
          />
        )}

        <div className="card__foot">
          <QuantityStepper
            label={activeVariant ? `${product.title} (${activeVariant.label})` : product.title}
            value={qty}
            min={product.minQty ?? 0}
            max={product.maxQty ?? 99}
            onChange={(q) => dispatch({ type: "setQty", productId: product.id, key, qty: q })}
          />
          <div className="price">
            {hasDiscount && <s className="price__compare">{formatMoney(cents(product.compareAt))}</s>}
            <span className="price__now">
              {product.price === 0 ? "FREE" : `${formatMoney(cents(product.price))}${suffix}`}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
