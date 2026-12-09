// Pure logic for the bundle builder: state shape, reducer and price maths.
// Nothing in here touches React or the DOM so it is easy to unit test.
//
// State shape
//   quantities:     { [productId]: { [variantKey]: number } }
//   activeVariants: { [productId]: variantId }   (which chip a card is showing)
//   openStep:       stepId
//
// `variantKey` is the variant id, or "default" for products without variants.
// Every variant keeps its own quantity, the card stepper just edits the
// quantity of whichever variant is currently active.

export const DEFAULT_KEY = "default";

const toCents = (n) => Math.round(n * 100);

export function indexProducts(data) {
  return Object.fromEntries(data.products.map((p) => [p.id, p]));
}

export function variantKeyFor(product, state) {
  if (!product.variants?.length) return DEFAULT_KEY;
  return state.activeVariants[product.id] ?? product.variants[0].id;
}

export function getQty(state, productId, key) {
  return state.quantities[productId]?.[key] ?? 0;
}

export function getProductQty(state, productId) {
  return Object.values(state.quantities[productId] ?? {}).reduce((a, b) => a + b, 0);
}

export function createInitialState(data) {
  const { seed } = data;
  return {
    quantities: structuredCloneSafe(seed.quantities),
    activeVariants: { ...seed.activeVariants },
    openStep: seed.openStep,
  };
}

function structuredCloneSafe(v) {
  return JSON.parse(JSON.stringify(v));
}

export function clampQty(product, qty) {
  const min = product.minQty ?? 0;
  const max = product.maxQty ?? 99;
  return Math.min(max, Math.max(min, Math.floor(qty) || 0));
}

export function makeReducer(data) {
  const products = indexProducts(data);
  const steps = Object.fromEntries(data.steps.map((s) => [s.id, s]));

  return function reducer(state, action) {
    switch (action.type) {
      case "setQty": {
        const product = products[action.productId];
        if (!product) return state;
        const qty = clampQty(product, action.qty);
        let quantities = {
          ...state.quantities,
          [product.id]: { ...state.quantities[product.id], [action.key]: qty },
        };
        // Single-select steps (e.g. the plan) behave like radio buttons.
        if (qty > 0 && steps[product.step]?.selection === "single") {
          for (const other of data.products) {
            if (other.step === product.step && other.id !== product.id) {
              quantities[other.id] = {};
            }
          }
        }
        return { ...state, quantities };
      }
      case "selectVariant":
        return {
          ...state,
          activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
        };
      case "openStep":
        return { ...state, openStep: action.stepId };
      case "toggleStep":
        return { ...state, openStep: state.openStep === action.stepId ? null : action.stepId };
      case "hydrate":
        return action.state;
      default:
        return state;
    }
  };
}

// ---------------------------------------------------------------- pricing --

/** Total (price, compareAt) in cents for `qty` units of a product. */
export function linePrice(product, qty) {
  const override = product.quantityPricing?.[qty];
  const price = override ? override.price : product.price * qty;
  const compare = override ? override.compareAt : (product.compareAt ?? product.price) * qty;
  return { price: toCents(price), compareAt: toCents(compare) };
}

/** One review line per (product, variant) with a quantity above zero. */
export function getReviewLines(data, state) {
  const lines = [];
  for (const group of data.reviewGroups) {
    for (const product of data.products) {
      if (product.reviewGroup !== group.id) continue;
      const entries = Object.entries(state.quantities[product.id] ?? {});
      const order = product.variants?.map((v) => v.id) ?? [DEFAULT_KEY];
      entries.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
      for (const [key, qty] of entries) {
        if (qty <= 0) continue;
        const variant = product.variants?.find((v) => v.id === key);
        lines.push({
          id: `${product.id}:${key}`,
          groupId: group.id,
          product,
          key,
          variant,
          qty,
          ...linePrice(product, qty),
        });
      }
    }
  }
  return lines;
}

export function getTotals(lines) {
  let total = 0;
  let compare = 0;
  for (const l of lines) {
    total += l.price;
    if (!l.product.excludeFromSavings) compare += l.compareAt;
  }
  return { total, compare, savings: Math.max(0, compare - total) };
}

export function monthlyFinancing(totalCents, rate) {
  return Math.round(totalCents * rate);
}

export function formatMoney(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function selectedCountForStep(data, state, stepId) {
  return data.products.filter((p) => p.step === stepId && getProductQty(state, p.id) > 0).length;
}

// ------------------------------------------------------------ persistence --

export const STORAGE_KEY = "bundle-builder:saved-system:v1";

/** Strip anything we don't recognise so a stale save can never break the app. */
export function sanitizeSavedState(data, raw) {
  if (!raw || typeof raw !== "object") return null;
  const products = indexProducts(data);
  const base = createInitialState(data);
  const quantities = {};
  for (const [pid, byKey] of Object.entries(raw.quantities ?? {})) {
    const product = products[pid];
    if (!product || typeof byKey !== "object" || byKey === null) continue;
    const validKeys = product.variants?.map((v) => v.id) ?? [DEFAULT_KEY];
    for (const [key, qty] of Object.entries(byKey)) {
      if (!validKeys.includes(key) || typeof qty !== "number") continue;
      const q = Math.min(product.maxQty ?? 99, Math.max(0, Math.floor(qty)));
      if (q > 0) (quantities[pid] ??= {})[key] = q;
    }
  }
  const activeVariants = { ...base.activeVariants };
  for (const [pid, vid] of Object.entries(raw.activeVariants ?? {})) {
    if (products[pid]?.variants?.some((v) => v.id === vid)) activeVariants[pid] = vid;
  }
  const openStep = data.steps.some((s) => s.id === raw.openStep) ? raw.openStep : base.openStep;
  return { quantities, activeVariants, openStep };
}

export function saveSystem(state, storage = globalThis.localStorage) {
  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, savedAt: new Date().toISOString(), state }),
    );
    return true;
  } catch {
    return false;
  }
}

export function loadSystem(data, storage = globalThis.localStorage) {
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY));
    return sanitizeSavedState(data, parsed?.state);
  } catch {
    return null;
  }
}
