# Bundle Builder

A multi-step bundle builder (4-step accordion + live review panel) built with React and Vite, rebuilt from the supplied Figma design (the two-column desktop frame).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # production build into dist/
npm test         # unit tests for the cart logic (vitest)
```

Needs Node 18+.

## What's in here

```
src/data/bundle.json         all data: steps, products, variants, prices, seeded state
src/lib/bundle.js            pure logic: reducer, pricing, persistence (no React)
src/lib/bundle.test.js       tests for the above
src/components/              StepAccordion, ProductCard, VariantChips, QuantityStepper, ReviewPanel, ProductArt, Icons
src/App.jsx                  wires state + persistence together
```

### Data-driven

Everything on screen is rendered from `bundle.json`; there is no per-product markup. A product can have or omit `badge`, `compareAt`, `variants`, `minQty`/`maxQty` and so on, and the card simply renders what is there. Adding a product or a step is a JSON edit. The `seed` block is the initial state, and it is what makes the app load looking like the design (including the review panel's pre-populated sensors, accessory, plan and shipping).

### Variants

Quantities are stored as `quantities[productId][variantKey]`, where `variantKey` is the variant id (or `"default"` for products with no variants such as the doorbell). The card's stepper reads and writes the quantity of the active variant. Switching chips changes which count the stepper shows and never touches the others. The review panel renders one line per variant with a count above zero, so "White x2" stays visible while the card is showing Black.

### Save my system for later

The link writes `{ quantities, activeVariants, openStep }` to `localStorage` (key `bundle-builder:saved-system:v1`). On load, a saved system wins over the seed. Saved data is sanitised against the JSON (unknown products/variants dropped, quantities clamped) so a stale save from an older catalogue can't break the page. Saving is explicit; it does not auto-save on every change.

## Decisions, tradeoffs and things I didn't finish

- **Images** are the ones used in the Figma file, stored in `public/images/products/` and referenced from the JSON (`product.image`, plus optional `variant.image` and `variant.swatch` for the chip thumbnail). The Figma file only contains a photo for some variants (Floodlight and Battery Cam Pro have white and black; Cam v4 and Pan v3 only have the white photo), so a variant without its own photo keeps showing the product's default photo, while its chip still shows its own swatch. Products with no photo in the design (the plans, Fast Shipping and the invented Entry Sensor) fall back to the small inline illustrations in `ProductArt.jsx`.
- **Steps 2 to 4 are my own content.** The design only shows step 1 expanded, so the plan, sensor and extra-protection cards use the products that appear in the review panel (Cam Unlimited, Sense Motion Sensor, Sense Hub, microSD, Fast Shipping) plus a few filler items (Cam Plus, Entry Sensor) to make the steps feel real. Names, copy and prices for those are assumptions.
- **Plan step is single-select** (picking one plan clears the other), set with `"selection": "single"` on the step. The Sense Hub is `minQty: 1` since the design labels it "(Required)".
- **Pan v3 pricing quirk preserved.** In the design the Pan v3 card shows $39.98 / $34.98 per unit, but its review line for quantity 2 shows $57.98 / $47.98, which isn't 2 x $34.98. To match the design's totals ($238.81 / $187.89 / save $50.92) exactly, that product has a `quantityPricing` override for quantity 2. Delete it from the JSON if you'd rather have strictly linear pricing (the seeded total would then be $209.87).
- Shipping's struck-through $5.99 is excluded from the "you're saving" figure (`excludeFromSavings`), because that is how the design's $50.92 adds up.
- "as low as $19.19/mo" is derived from the total with a fixed factor (`financingRate`), picked to reproduce the design's number. A real implementation would call the financing provider.
- Review lines show the variant name next to the title (e.g. "Wyze Cam v4 . Black") so that two variants of one product can be told apart. The design doesn't show this.
- No backend (the bonus). The JSON is imported directly; swapping it for a `fetch` would only touch `App.jsx`.
- Responsive layout: columns stack under ~920px and cards go single-column under ~620px. The design only specifies the desktop layout, so that part is my interpretation.
- Chip "selected" styling is a simple green outline, as the brief said not to focus on it.
- Checkout is not wired to anything.
