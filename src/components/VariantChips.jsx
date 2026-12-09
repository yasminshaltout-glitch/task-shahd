import { Swatch } from "./ProductImage.jsx";

export default function VariantChips({ product, activeId, quantities, onSelect }) {
  return (
    <div className="chips" role="radiogroup" aria-label={`${product.title} colour`}>
      {product.variants.map((v) => {
        const active = v.id === activeId;
        const count = quantities?.[v.id] ?? 0;
        return (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={active}
            className={`chip${active ? " chip--active" : ""}`}
            onClick={() => onSelect(v.id)}
          >
            <Swatch product={product} variant={v} />
            <span>{v.label}</span>
            {count > 0 && <span className="visually-hidden">, {count} in your system</span>}
          </button>
        );
      })}
    </div>
  );
}
