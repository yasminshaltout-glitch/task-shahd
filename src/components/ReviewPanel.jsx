import ProductImage, { assetUrl } from "./ProductImage.jsx";
import QuantityStepper from "./QuantityStepper.jsx";
import { formatMoney, getReviewLines, getTotals, monthlyFinancing } from "../lib/bundle.js";

function Seal({ text, src }) {
  if (src) {
    return <img className="seal seal--img" src={assetUrl(src)} alt={text} width="72" height="72" />;
  }
  return (
    <div className="seal" aria-label={text}>
      <svg viewBox="0 0 100 100" width="64" height="64" aria-hidden="true">
        <path
          d="M50 4l9 6 11-1 6 9 10 4 1 11 8 8-4 10 3 11-8 8-2 11-11 3-8 8-11-3-11 3-8-8-11-3-2-11-8-8 3-11-4-10 8-8 1-11 10-4 6-9 11 1z"
          fill="#5b3ef0"
        />
        <text x="50" y="46" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">
          100%
        </text>
        <text x="50" y="59" textAnchor="middle" fontSize="7.500" fill="#fff">
          Wyze
        </text>
        <text x="50" y="68" textAnchor="middle" fontSize="6" fill="#fff">
          satisfaction
        </text>
        <text x="50" y="76" textAnchor="middle" fontSize="6" fill="#fff">
          guarantee
        </text>
      </svg>
    </div>
  );
}

function ReviewLine({ line, dispatch }) {
  const { product, variant, qty } = line;
  const discounted = line.compareAt > line.price;
  const suffix = product.recurring ? `/${product.recurring}` : "";
  const isPlan = product.recurring;
  const fixedQty = product.maxQty === 1 && (product.minQty ?? 0) === 0 && !product.variants;
  // The plan and shipping are add-ons: shown as a single line with no stepper.
  const showStepper = !isPlan && !(fixedQty && product.price === 0);

  return (
    <li className={`line${isPlan ? " line--plan" : ""}`}>
      <ProductImage product={product} variant={variant} size={38} className="line__img" />
      <div className="line__name">
        {isPlan ? (
          <span className="line__plan-name">
            Cam <strong>{product.title.replace(/^Cam\s+/, "")}</strong>
          </span>
        ) : (
          <>
            {product.title}
            {product.required && <> (Required)</>}
            {variant && <span className="line__variant"> · {variant.label}</span>}
          </>
        )}
      </div>
      {showStepper && (
        <QuantityStepper
          label={variant ? `${product.title} (${variant.label})` : product.title}
          value={qty}
          min={product.minQty ?? 0}
          max={product.maxQty ?? 99}
          onChange={(q) => dispatch({ type: "setQty", productId: product.id, key: line.key, qty: q })}
        />
      )}
      <div className="line__price">
        {discounted && <s>{formatMoney(line.compareAt)}{suffix}</s>}
        <strong className={line.price === 0 ? "free" : ""}>
          {line.price === 0 ? "FREE" : `${formatMoney(line.price)}${suffix}`}
        </strong>
      </div>
    </li>
  );
}

export default function ReviewPanel({ data, state, dispatch, onSave, savedNotice }) {
  const lines = getReviewLines(data, state);
  const { total, compare, savings } = getTotals(lines);
  const monthly = monthlyFinancing(total, data.review.financingRate);

  return (
    <aside className="review" id="review" aria-label="Your security system">
      <p className="review__eyebrow">REVIEW</p>
      <h2 className="review__title">{data.review.title}</h2>
      <p className="review__desc">{data.review.description}</p>

      {lines.length === 0 ? (
        <p className="review__empty">Nothing here yet. Add a camera to get started.</p>
      ) : (
        data.reviewGroups.map((group) => {
          const groupLines = lines.filter((l) => l.groupId === group.id);
          if (!groupLines.length) return null;
          return (
            <div key={group.id} className="review__group">
              {group.label && <h3 className="review__label">{group.label}</h3>}
              <ul className="review__lines">
                {groupLines.map((l) => (
                  <ReviewLine key={l.id} line={l} dispatch={dispatch} />
                ))}
              </ul>
            </div>
          );
        })
      )}

      <div className="review__total">
        <Seal text={data.review.guarantee} src={data.review.guaranteeImage} />
        <div className="review__sum">
          {total > 0 && <span className="pill">as low as {formatMoney(monthly)}/mo</span>}
          <div className="review__amount">
            {compare > total && <s>{formatMoney(compare)}</s>}
            <strong>{formatMoney(total)}</strong>
          </div>
        </div>
      </div>

      {savings > 0 && (
        <p className="review__saving">
          Congrats! You're saving {formatMoney(savings)} on your security bundle!
        </p>
      )}

      <button type="button" className="btn btn--primary" disabled={lines.length === 0}>
        Checkout
      </button>
      <button type="button" className="link-btn" onClick={onSave}>
        Save my system for later
      </button>
      <p className="review__notice" role="status" aria-live="polite">
        {savedNotice}
      </p>
    </aside>
  );
}
