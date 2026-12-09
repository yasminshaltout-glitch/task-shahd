import ProductArt from "./ProductArt.jsx";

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
            <ProductArt art={product.art} tint={v.tint} size={22} className="chip__swatch" />
            <span>{v.label}</span>
            {count > 0 && <span className="visually-hidden">, {count} in your system</span>}
          </button>
        );
      })}
    </div>
  );
}
