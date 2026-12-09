import ProductArt from "./ProductArt.jsx";

// Product photography comes from the JSON (`product.image`, optionally
// overridden per variant with `variant.image`). Products without a photo fall
// back to the inline illustration so the layout never has a hole in it.

export const assetUrl = (path) => `${import.meta.env.BASE_URL}${path}`;

export default function ProductImage({ product, variant, size = 92, className = "", alt = "" }) {
  const src = variant?.image ?? product.image;
  if (!src) {
    return <ProductArt art={product.art} tint={variant?.tint} size={size} className={className} />;
  }
  return (
    <img
      className={`product-img ${className}`}
      src={assetUrl(src)}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
    />
  );
}

/** Tiny thumbnail used inside the colour chips. */
export function Swatch({ product, variant, size = 22 }) {
  const src = variant.swatch ?? variant.image ?? product.image;
  if (!src) {
    return <ProductArt art={product.art} tint={variant.tint} size={size} className="chip__swatch" />;
  }
  return (
    <img
      className="chip__swatch product-img"
      src={assetUrl(src)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
    />
  );
}
