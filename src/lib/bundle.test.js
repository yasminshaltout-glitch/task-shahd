import { describe, expect, it } from "vitest";
import data from "../data/bundle.json";
import {
  createInitialState,
  getProductQty,
  getQty,
  getReviewLines,
  getTotals,
  loadSystem,
  makeReducer,
  monthlyFinancing,
  saveSystem,
  selectedCountForStep,
} from "./bundle.js";

const reducer = makeReducer(data);

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
}

describe("seed state matches the design", () => {
  const state = createInitialState(data);
  const lines = getReviewLines(data, state);
  const totals = getTotals(lines);

  it("totals", () => {
    expect(totals.total).toBe(18789);
    expect(totals.compare).toBe(23881);
    expect(totals.savings).toBe(5092);
    expect(monthlyFinancing(totals.total, data.review.financingRate)).toBe(1919);
  });

  it("step 1 shows 2 selected", () => {
    expect(selectedCountForStep(data, state, "cameras")).toBe(2);
  });
});

describe("variants", () => {
  it("tracks a quantity per variant and keeps both in the review", () => {
    let s = createInitialState(data);
    s = reducer(s, { type: "setQty", productId: "cam-v4", key: "white", qty: 2 });
    s = reducer(s, { type: "selectVariant", productId: "cam-v4", variantId: "black" });
    expect(getQty(s, "cam-v4", "black")).toBe(0); // stepper reads the new variant
    expect(getQty(s, "cam-v4", "white")).toBe(2); // untouched
    const lines = getReviewLines(data, s).filter((l) => l.product.id === "cam-v4");
    expect(lines.map((l) => [l.key, l.qty])).toEqual([["white", 2]]);

    s = reducer(s, { type: "setQty", productId: "cam-v4", key: "black", qty: 1 });
    const both = getReviewLines(data, s).filter((l) => l.product.id === "cam-v4");
    expect(both.map((l) => [l.key, l.qty])).toEqual([
      ["white", 2],
      ["black", 1],
    ]);
    expect(getProductQty(s, "cam-v4")).toBe(3);
  });
});

describe("limits", () => {
  it("never goes below 0 or the product minimum / above its maximum", () => {
    let s = createInitialState(data);
    s = reducer(s, { type: "setQty", productId: "duo-cam-doorbell", key: "default", qty: -3 });
    expect(getQty(s, "duo-cam-doorbell", "default")).toBe(0);
    s = reducer(s, { type: "setQty", productId: "sense-hub", key: "default", qty: 0 });
    expect(getQty(s, "sense-hub", "default")).toBe(1); // required
  });

  it("plan step is single select", () => {
    let s = createInitialState(data);
    s = reducer(s, { type: "setQty", productId: "cam-plus", key: "default", qty: 1 });
    expect(getProductQty(s, "cam-plus")).toBe(1);
    expect(getProductQty(s, "cam-unlimited")).toBe(0);
  });
});

describe("persistence", () => {
  it("round-trips a configuration", () => {
    const storage = memoryStorage();
    let s = createInitialState(data);
    s = reducer(s, { type: "setQty", productId: "cam-v4", key: "grey", qty: 3 });
    s = reducer(s, { type: "selectVariant", productId: "cam-v4", variantId: "grey" });
    s = reducer(s, { type: "openStep", stepId: "sensors" });
    expect(saveSystem(s, storage)).toBe(true);
    expect(loadSystem(data, storage)).toEqual(s);
  });

  it("ignores junk and unknown ids", () => {
    const storage = memoryStorage();
    storage.setItem(
      "bundle-builder:saved-system:v1",
      JSON.stringify({ state: { quantities: { nope: { default: 4 }, "cam-v4": { pink: 2, white: 1 } } } }),
    );
    const loaded = loadSystem(data, storage);
    expect(loaded.quantities).toEqual({ "cam-v4": { white: 1 } });
    expect(loadSystem(data, memoryStorage())).toBeNull();
  });
});
