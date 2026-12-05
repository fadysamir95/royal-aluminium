// Centralised PRICING CONFIGURATION (data only, no logic, no UI).
//
// !!! ALL NUMBERS BELOW ARE SAMPLE / NON-PRODUCTION VALUES used only to demonstrate the calculator. !!!
// They are NOT ROYAL prices. Replace them with real data (or load from an API) and set meta.isSample=false.
// Any rate left `null` makes the engine fall back to a "manual quotation" for that item.
//
// A "charge" is { method, rate|amount|value, ... }:
//   sqm        rate EGP per m²       (area per unit; optional minArea in m²)
//   linear     rate EGP per meter    (basis: 'perimeter' (default) | 'width' | 'height'; optional minLength in m)
//   unit       rate EGP per piece    (item level: x1 per unit; quotation level: x total pieces)
//   fixed      amount EGP            (flat)
//   percent    value %               (of the item's base price, or of quotation subtotal)
//   multiplier value factor          (only for profiles: scales the product base price)
//   formula    formula 'name'        (named function registered in the engine, see engine.js)
//   manual                           (never auto-priced)

export const PRICING = {
  meta: {
    isSample: true, // MUST be set to false once real prices are loaded.
    currency: 'EGP',
    version: 'sample-0',
    note: 'Sample non-production data',
  },

  // Base price of each product category.
  products: {
    window: { method: 'sqm', rate: 1800, minArea: 1 },
    door: { method: 'sqm', rate: 2200, minArea: 1.5 },
    sliding: { method: 'sqm', rate: 1900, minArea: 1 },
    hinged: { method: 'sqm', rate: 2000, minArea: 1 },
    kitchen: { method: 'linear', basis: 'width', rate: 5500, minLength: 1 },
    partition: { method: 'sqm', rate: 1600, minArea: 1 },
    facade: { method: 'sqm', rate: 2600, minArea: 2 },
    custom: { method: 'manual' },
  },

  // Aluminum profile / system price effect, keyed by profile id from catalog.js (e.g. 'alumil-m9400').
  // Intentionally EMPTY: no approved prices exist yet. A selected system without an entry here is flagged
  // "needs workshop confirmation" and the item falls back to a manual quotation (the engine never guesses).
  // Add an approved entry like: 'alumil-m9400': { method: 'multiplier', value: 1.1 }
  // or per product through profileOverrides: { window: { 'alumil-m9400': { method: 'multiplier', value: 1.1 } } }.
  profiles: {},
  profileOverrides: {},

  // Opening system surcharge (per unit).
  openings: {
    fixed: { method: 'sqm', rate: 0 },
    sliding: { method: 'sqm', rate: 150 },
    hinged: { method: 'sqm', rate: 200 },
    folding: { method: 'sqm', rate: 450 },
  },

  glass: {
    single: { method: 'sqm', rate: 350 },
    double: { method: 'sqm', rate: 750 },
    tempered: { method: 'sqm', rate: 650 },
    reflective: { method: 'sqm', rate: 550 },
  },

  options: {
    'mosquito-net': { method: 'sqm', rate: 220 },
    handle: { method: 'unit', rate: 150 },
    lock: { method: 'unit', rate: 250 },
    accessories: { method: 'unit', rate: 300 },
    'special-color': { method: 'percent', value: 8 },
    reinforcement: { method: 'linear', basis: 'perimeter', rate: 90 },
  },

  // Quotation level. `optional: true` means the customer decides whether to include it.
  installation: { optional: true, charge: { method: 'sqm', rate: 250 }, minimum: 500 },
  transport: { optional: false, charge: { method: 'fixed', amount: 300 } },

  // Free-form additional costs, e.g. { id, label:{ar,en}, charge, enabled }.
  extras: [],
};
