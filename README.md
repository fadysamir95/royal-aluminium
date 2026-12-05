# ROYAL | Aluminum Works, Trading & System

رويال لأعمال الألومونيوم — Cairo, Egypt.

This site is the **Lucerna** one-page template (MIT, by Formgong) customised for ROYAL. The template's design, layout,
components, typography, colours and GSAP motion are unchanged; the content is now Arabic (RTL, default) with an English
switch, and a new **quotation calculator** page (`quote.html`) was added in the same design language.

```
npm start        # local preview on http://localhost:8080 (zero-dependency server)
npm test         # unit tests: pricing engine + validation
npm run build    # deploy check: tests, branding rules, coordinates, links/imports/syntax
```

No framework and no build step: deploy the folder as-is to any static host.

## What changed vs. the template
- `index.html`: same sections (preloader, header + mega menu + search, hero slider, highlights grid, projects strip,
  house "switches", stacked values, footer, contact drawer) with ROYAL content in Arabic/English (`data-en*` attributes).
- `quote.html` (new): the calculator. Header, mobile menu, footer and drawer are the same as the home page.
- `css/style.css`: original styles untouched at the top; ROYAL additions, RTL overrides and calculator styles appended.
- `js/main.js`: original behaviour kept; now a module, tolerant of pages without every section, with language switch,
  data-driven mega menu / search (from the calculator's product catalogue) and contact details from config.
- `img/`: removed lamp/catalogue images; added vector product drawings `p-*.svg`. The remaining photos are the template's
  generated samples that show glass and windows. They are labelled as illustrative and are **not** ROYAL projects.
- Fonts: Poppins (template) + Cairo (Arabic fallback), both self-hosted in `fonts/`.

## Calculator architecture
| Path | Purpose |
|---|---|
| `js/config/site.js` | Brand, contact info (**null until provided**), coordinates, Google Maps URLs, API endpoints |
| `js/config/catalog.js` | Products, profile systems, opening systems, glass, options + compatibility. **No prices** |
| `js/config/pricing.js` | **All prices / formulas** (sample, non-production values) |
| `js/pricing/engine.js` | Pure engine: sqm, linear, unit, fixed, percent, named formulas. No DOM/UI |
| `js/quote/state.js`, `ui.js`, `message.js` | Form state (persisted locally), UI, Arabic WhatsApp message |
| `js/services/submit.js` | Delivery adapter (backend integration point) + request reference |
| `js/validation.js` | Arabic-digit parsing, Egyptian mobile validation |

## Before going live
1. **Forms + calculator delivery (Formgong):** paste your Formgong access key (free at https://formgong.com/new) into `SITE.api.formgong.accessKey` in `js/config/site.js`. It is written into the contact / site-visit forms on both pages AND used to email every calculator request to you (reference, customer details, items, and the reference-only estimate). Until then forms show an error and calculator requests stay in the visitor's browser (WhatsApp / copy fallback).
2. `js/config/site.js`: phone, WhatsApp (digits only, e.g. `2010xxxxxxxx`), email, working hours. Anything left `null` is
   hidden or disabled, never faked.
3. `js/config/pricing.js`: replace the sample numbers with real prices and set `meta.isSample = false` (removes the
   "sample pricing" banners). A rate left `null` automatically triggers a manual-quotation message.
4. `js/config/catalog.js`: confirm the real profile systems/brands, products and `availability`.
5. Replace the template's sample photos in `img/` (keep file names) with real ROYAL photography.
6. Backend: set `SITE.api.quotationEndpoint` (POST JSON). The server must **recompute the price** from `items`
   (`js/pricing/engine.js` runs unchanged in Node) and not trust the `estimate` field.
7. Add the production domain (canonical / `og:url` / `og:image` / JSON-LD `url`).

## Licences
Template: MIT, see `LICENSE`. Fonts: SIL OFL 1.1 (`fonts/OFL.txt`). GSAP: GreenSock standard license (`js/vendor/GSAP-LICENSE.txt`).
