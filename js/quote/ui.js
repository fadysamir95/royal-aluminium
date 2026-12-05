// Quotation calculator UI (quote.html). Orchestrates: catalog (config) + pricing engine + form state + delivery.
// No prices or business rules live here; markup/classes follow the site template (css/style.css, "Quotation calculator").

import { QUOTE_PRODUCTS, LEGACY_PRODUCTS, PRODUCT_MAP, PROFILE_MAP, PROFILE_BRANDS, BRAND_MAP, SYSTEM_TYPES, profileLabel, OPENING_MAP, GLASS_MAP, OPTION_MAP, profilesFor, openingsFor, glassFor, optionsFor } from "../config/catalog.js";
import { PRICING } from "../config/pricing.js";
import { SITE, whatsappLink } from "../config/site.js";
import { calculateQuotation } from "../pricing/engine.js";
import { t, L, getLang, fmtMoney, fmtNum } from "../i18n.js";
import { parseDecimal, normalizeEgMobile, normalizeDigits } from "../validation.js";
import { deliver, newReference, copyText } from "../services/submit.js";
import { buildMessage } from "./message.js";
import { state, addItem, removeItem, duplicateItem, changeProduct, sanitizeItem, toEngineItems, save, load, reset } from "./state.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CATALOG = { PRODUCT_MAP };
const STEPS = [
  { ar: "المنتج", en: "Product" }, { ar: "المقاسات", en: "Measurements" }, { ar: "المواصفات", en: "Specifications" },
  { ar: "التقدير", en: "Estimate" }, { ar: "بياناتك", en: "Your details" },
];
const DISCLAIMER = "السعر المعروض تقديري ومبدئي، ويتم تأكيد السعر النهائي بعد مراجعة المواصفات والمقاسات والمعاينة من فريق ROYAL.";
const DISCLAIMER_EN = "The displayed price is an estimate. The final price is confirmed by the ROYAL team after reviewing the specifications and measurements and a site visit.";
const disclaimer = () => (getLang() === "ar" ? DISCLAIMER : DISCLAIMER_EN);

const svg = (d, w = 16) => `<svg class="ic" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
  trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 30),
  tick: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 18),
  arrow: '<svg class="ic" aria-hidden="true"><use href="#arrow"/></svg>',
  ruler: svg('<path d="M3.5 16.5 16.5 3.5l4 4-13 13z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>', 26),
  pencil: svg('<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>', 16),
  cube: svg('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>', 26),
  go: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
  bag: svg('<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', 24),
};
// Product-selection cards: photo + short Arabic copy per main category (ids = catalog.js product ids).
const CARD = {
  window: { img: "modern-window", n: ["شبابيك ألوميتال", "Aluminum Windows"], d: ["شبابيك جرار ومفصلي وقلاب.", "Sliding, hinged and tilt windows."], ic: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M12 4v16M4 12h16"/>' },
  door: { img: "modern-door", n: ["أبواب ألوميتال", "Aluminum Doors"], d: ["أبواب المداخل والبلكونات.", "Entrance and balcony doors."], ic: '<rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M14.5 12h.01"/>' },
  kitchen: { img: "aluminum-kitchen", n: ["مطابخ ألوميتال", "Aluminum Kitchens"], d: ["تصميمات تناسب مختلف المساحات.", "Designs that suit every space."], ic: '<rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="12" width="18" height="8" rx="1"/><path d="M9 7h6M9 16h6"/>' },
  partition: { img: "modern-meeting-room", n: ["قواطع ألوميتال", "Aluminum Partitions"], d: ["فواصل داخلية للمكاتب والمساحات المختلفة.", "Interior dividers for offices and other spaces."], ic: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M9 4v16M15 4v16"/>' },
  facade: { img: "glass-curtain-wall", n: ["واجهات زجاجية", "Glass Facades"], d: ["واجهات زجاج وألومنيوم للمحلات والمباني.", "Glass and aluminum facades for shops and buildings."], ic: '<path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3"/>' },
  custom: { img: "modern-aluminum-pergola", n: ["شغل ألوميتال مخصص", "Custom Aluminum Work"], d: ["تصميمات وتنفيذ حسب احتياجات مشروعك.", "Designs and execution to your project's needs."], ic: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>' },
};
const productImg = (p) => `<img src="img/p-${p.art}.svg" alt="" width="300" height="300" loading="lazy">`;

let $main; let $steps; let $sum;
let showErrors = false;
let customerErrors = {};
let submitting = false;

/* ---------------- calculations & validation ---------------- */
const estimate = () => calculateQuotation(toEngineItems(), PRICING, CATALOG, { installation: state.installation });

export function itemErrors(it) {
  const p = PRODUCT_MAP[it.productId]; const e = {};
  const w = parseDecimal(it.width); const h = parseDecimal(it.height);
  const { minW, maxW, minH, maxH } = p.limits;
  if (Number.isNaN(w)) e.width = L("اكتب القيمة بالسنتيمتر (أرقام فقط)", "Enter the value in cm (numbers only)");
  else if (w < minW || w > maxW) e.width = L(`لازم تكون بين ${fmtNum(minW)} و${fmtNum(maxW)} سم`, `Must be between ${minW} and ${maxW} cm`);
  if (Number.isNaN(h)) e.height = L("اكتب القيمة بالسنتيمتر (أرقام فقط)", "Enter the value in cm (numbers only)");
  else if (h < minH || h > maxH) e.height = L(`لازم تكون بين ${fmtNum(minH)} و${fmtNum(maxH)} سم`, `Must be between ${minH} and ${maxH} cm`);
  const q = Number(it.qty);
  if (!Number.isInteger(q) || q < 1 || q > 100) e.qty = L("الكمية من 1 إلى 100", "Quantity 1 to 100");
  return e;
}
const stepValid = (s) => {
  if (s === 0) return state.items.length > 0;
  if (s === 1) return state.items.length > 0 && state.items.every((i) => !Object.keys(itemErrors(i)).length);
  if (s === 2) return state.items.every((i) => (!openingsFor(i.productId).length || i.openingId) && (!glassFor(i.productId).length || i.glassId));
  return state.items.length > 0;
};
const canReach = (j) => { for (let s = 0; s < j; s++) if (!stepValid(s)) return false; return true; };

function customerCheck(c) {
  const e = {};
  if (c.name.trim().length < 2) e.name = L("اكتب اسمك من فضلك", "Please enter your name");
  if (!normalizeEgMobile(c.mobile)) e.mobile = L("اكتب رقم موبايل مصري صحيح (مثال: 01012345678)", "Enter a valid Egyptian mobile number (e.g. 01012345678)");
  if (c.whatsapp.trim() && !normalizeEgMobile(c.whatsapp)) e.whatsapp = L("رقم واتساب غير صحيح", "Invalid WhatsApp number");
  return e;
}

/* ---------------- navigation ---------------- */
function go(step, { focus = true } = {}) {
  state.step = step; showErrors = false; save(); render();
  if (focus) {
    const h = $main.querySelector("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    document.querySelector(".q-main").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
function next() {
  if (state.step === 1 && !stepValid(1)) { showErrors = true; render(); $main.querySelector('[aria-invalid="true"]')?.focus(); return; }
  if (state.step < 4) go(state.step + 1);
}

/* ---------------- labels ---------------- */
const itemTitle = (it, i) => `${i + 1}. ${t(PRODUCT_MAP[it.productId].name)}`;
const dimLabel = (it, k) => { const lb = PRODUCT_MAP[it.productId].labels?.[k]; return lb ? t(lb) : (k === "width" ? L("العرض (سم)", "Width (cm)") : L("الارتفاع (سم)", "Height (cm)")); };
function componentLabel(c) {
  switch (c.key) {
    case "product": return L("السعر الأساسي", "Base price");
    case "profile": return `${L("نظام القطاع", "Profile system")}: ${profileLabel(c.id)}`;
    case "opening": return `${L("نظام الفتح", "Opening")}: ${t(OPENING_MAP[c.id]?.name)}`;
    case "glass": return t(GLASS_MAP[c.id]?.name);
    default: return t(OPTION_MAP[c.id]?.name);
  }
}
function specText(it) {
  return [
    it.profileId && profileLabel(it.profileId),
    it.openingId && t(OPENING_MAP[it.openingId]?.name),
    it.glassId && t(GLASS_MAP[it.glassId]?.name),
    ...Object.entries(it.options || {}).filter(([, v]) => v).map(([k, v]) => t(OPTION_MAP[k].name) + (v > 1 ? ` ×${v}` : "")),
  ].filter(Boolean).join(" · ");
}
const navRow = (back, nextLabel) => `<div class="q-nav">${back ? `<button class="btn-out" type="button" data-action="back">${L("السابق", "Back")}</button>` : "<span></span>"}${nextLabel ? `<button class="btn-wide q-next" type="button" data-action="next">${nextLabel}</button>` : ""}</div>`;

/* ---------------- step renderers ---------------- */
function stepProduct() {
  const counts = {}; state.items.forEach((i) => { const id = LEGACY_PRODUCTS[i.productId]?.productId || i.productId; counts[id] = (counts[id] || 0) + 1; });
  const cardIc = (d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  return `<div class="q-step"><div class="q-step-h"><span class="q-step-ic">${ICON.cube}</span><div><h2 class="q-h">${L("اختر نوع المنتج", "Choose a product type")}</h2>
  <p class="small">${L("ابدأ باختيار نوع الشغل المطلوب، ويمكنك إضافة أكثر من منتج إلى طلبك.", "Start by choosing the type of work you need. You can add more than one product to your request.")}</p></div></div>
  <div class="q-grid qpc-grid">${QUOTE_PRODUCTS.map((p) => { const c = CARD[p.id] || {}; const n = counts[p.id] || 0;
    return `<button type="button" class="qpc" data-action="pick-product" data-id="${p.id}" aria-pressed="${n ? "true" : "false"}">
    <span class="qpc-img"><img src="img/${c.img}.webp" alt="" width="1000" height="667" loading="lazy" decoding="async"><span class="qpc-check">${ICON.tick}</span></span>
    <span class="qpc-body"><span class="qpc-ic">${cardIc(c.ic || "")}</span><span class="qpc-t"><b>${c.n ? L(c.n[0], c.n[1]) : t(p.name)}</b><small>${c.d ? L(c.d[0], c.d[1]) : t(p.short)}</small>${n ? `<i class="qpc-n">${L(`مضاف: ${fmtNum(n)}`, `Added: ${n}`)}</i>` : ""}</span><span class="qpc-go">${ICON.go}</span></span></button>`; }).join("")}</div>
  <div class="q-nav qpc-foot">${state.items.length ? `<span class="qpc-chip">${L(`${fmtNum(QUOTE_PRODUCTS.length)} أنواع`, `${QUOTE_PRODUCTS.length} types`)}</span>` : `<span class="qpc-hint">${L("اختر منتجًا للمتابعة", "Choose a product to continue")}</span>`}${state.items.length ? `<button class="btn-wide q-next" type="button" data-action="next">${L("متابعة", "Continue")}</button>` : ""}</div></div>`;
}

function itemCard(it, i) {
  const e = itemErrors(it); const p = PRODUCT_MAP[it.productId]; const bad = showErrors && Object.keys(e).length;
  const w = parseDecimal(it.width); const h = parseDecimal(it.height);
  const area = !Number.isNaN(w) && !Number.isNaN(h) ? (w * h) / 10000 : null;
  const fe = (k) => ((showErrors || it._touched?.[k]) && e[k] ? e[k] : "");
  const dim = (k, lab, lim) => `<div class="fld"><label for="${it.id}-${k}">${lab}</label>
    <div class="q-dim"><input class="inp" id="${it.id}-${k}" data-field="${k}" data-id="${it.id}" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="next" placeholder="${lim}" value="${esc(it[k])}" aria-invalid="${fe(k) ? "true" : "false"}" aria-describedby="${it.id}-${k}-e"><span class="u">${L("سم", "cm")}</span></div>
    <span class="q-err" id="${it.id}-${k}-e" data-err="${it.id}-${k}" role="alert">${fe(k)}</span></div>`;
  return `<div class="q-item ${bad ? "invalid" : ""}" data-card="${it.id}">
    <div class="q-item-h"><img src="img/p-${p.art}.svg" alt="" width="44" height="44"><h3>${esc(itemTitle(it, i))}</h3>
      <div class="q-acts"><button class="q-ic" type="button" data-action="dup" data-id="${it.id}" aria-label="${L("تكرار العنصر", "Duplicate item")}" title="${L("تكرار", "Duplicate")}">${ICON.copy}</button>
      <button class="q-ic danger" type="button" data-action="remove" data-id="${it.id}" aria-label="${L("حذف العنصر", "Remove item")}" title="${L("حذف", "Remove")}">${ICON.trash}</button></div></div>
    <div class="q-fields">
      <div class="fld"><label for="${it.id}-p">${L("نوع المنتج", "Product type")}</label>
        <select class="inp" id="${it.id}-p" data-action="product-select" data-id="${it.id}">${QUOTE_PRODUCTS.map((x) => `<option value="${x.id}" ${x.id === it.productId ? "selected" : ""}>${t(x.name)}</option>`).join("")}</select></div>
      <div class="fld"><label for="${it.id}-q">${L("الكمية", "Quantity")}</label>
        <div class="q-qty"><button type="button" data-action="qty-dec" data-id="${it.id}" aria-label="${L("تقليل", "Decrease")}">−</button>
        <input class="inp" id="${it.id}-q" data-field="qty" data-id="${it.id}" type="text" inputmode="numeric" value="${esc(it.qty)}" aria-invalid="${e.qty && showErrors ? "true" : "false"}">
        <button type="button" data-action="qty-inc" data-id="${it.id}" aria-label="${L("زيادة", "Increase")}">+</button></div>
        <span class="q-err" data-err="${it.id}-qty" role="alert">${showErrors && e.qty ? e.qty : ""}</span></div>
      ${dim("width", dimLabel(it, "width"), `${p.limits.minW}–${p.limits.maxW}`)}${dim("height", dimLabel(it, "height"), `${p.limits.minH}–${p.limits.maxH}`)}
      <div class="fld q-full"><label for="${it.id}-n"><span class="q-lab-ic">${ICON.pencil}</span>${L("ملاحظات (اختياري)", "Notes (optional)")}</label>
        <input class="inp" id="${it.id}-n" data-field="notes" data-id="${it.id}" maxlength="300" value="${esc(it.notes)}" placeholder="${L("مثال: الدور الثالث، شباك المطبخ", "e.g. third floor, kitchen window")}"></div>
    </div>
    <p class="q-area" data-area="${it.id}">${area !== null ? `${L("المساحة", "Area")}: <span class="num">${fmtNum(area, 2)}</span> ${L("م² للقطعة", "m² per piece")}` : ""}</p></div>`;
}

function stepMeasure() {
  return `<div class="q-step"><div class="q-step-h"><span class="q-step-ic">${ICON.ruler}</span><div><h2 class="q-h">${L("أدخل المقاسات", "Enter measurements")}</h2>
  <p class="small">${L("حدد نوع المنتج، ثم أدخل الأبعاد والكمية لكل قطعة.", "Choose the product type, then enter dimensions and quantity for each piece.")}</p></div></div>
  ${state.items.map(itemCard).join("")}
  <button class="q-add" type="button" data-action="add-item">${ICON.plus}${L("إضافة عنصر آخر", "Add another item")}</button>
  <p class="small q-foot">${L("ملحوظة: رفع صور مرجعية غير متاح حاليًا، تقدر تبعتها لنا على واتساب بعد إرسال الطلب.", "Note: reference image upload is not available yet; you can send images via WhatsApp after submitting.")}</p>
  ${navRow(true, L("التالي: المواصفات", "Next: Specifications"))}</div>`;
}

function optRow(o, it) {
  const v = it.options[o.id] || 0; const on = !!v;
  return `<div class="q-opt ${on ? "on" : ""}"><span class="q-opt-t">${t(o.name)}<small>${t(o.desc)}</small></span>
    ${o.input === "qty" && on ? `<div class="q-qty sm"><button type="button" data-action="opt-dec" data-id="${it.id}" data-opt="${o.id}" aria-label="${L("تقليل", "Decrease")}">−</button>
    <input class="inp" data-field="opt-qty" data-id="${it.id}" data-opt="${o.id}" inputmode="numeric" value="${v}" aria-label="${t(o.name)}"><button type="button" data-action="opt-inc" data-id="${it.id}" data-opt="${o.id}" aria-label="${L("زيادة", "Increase")}">+</button></div>` : ""}
    <button class="toggle q-toggle ${on ? "on" : ""}" type="button" role="switch" aria-checked="${on}" aria-label="${t(o.name)}" data-action="opt-toggle" data-id="${it.id}" data-opt="${o.id}"><span class="knob"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button></div>`;
}

/* Profile system picker: manufacturer first, then the series that fit the chosen opening. Optional. */
const profBrand = {};
function profileBlock(it, profiles) {
  const brands = PROFILE_BRANDS.filter((b) => profiles.some((x) => x.brandId === b.id));
  const selectedBrand = it.profileId && PROFILE_MAP[it.profileId]?.brandId;
  const cur = brands.some((b) => b.id === profBrand[it.id]) ? profBrand[it.id] : brands.some((b) => b.id === selectedBrand) ? selectedBrand : brands[0]?.id;
  const list = profiles.filter((x) => x.brandId === cur);
  const open = openingsFor(it.productId).length && it.openingId ? t(OPENING_MAP[it.openingId]?.name) : "";
  return `<div class="q-block q-prof-block"><h3>${L("نظام قطاع الألوميتال", "Aluminum profile system")} <span class="q-opt-tag">${L("اختياري", "Optional")}</span></h3>
    <button type="button" role="radio" class="q-choice q-prof-auto" aria-checked="${!it.profileId}" data-action="profile" data-id="${it.id}" data-v=""><span class="pt-name">${L("حسب توصية الورشة", "As recommended by the workshop")}</span><small>${L("سيرشّح فريق ROYAL النظام المناسب لمشروعك.", "The ROYAL team will recommend the right system for your project.")}</small></button>
    <p class="q-prof-lab">${L("أو اختر الشركة المصنّعة:", "Or pick the manufacturer:")}</p>
    <div class="q-brands" role="tablist" aria-label="${L("الشركة المصنّعة", "Manufacturer")}">${brands.map((b) => `<button type="button" role="tab" class="q-brand" aria-selected="${b.id === cur}" data-action="brand" data-id="${it.id}" data-v="${b.id}">${t(b.name)}</button>`).join("")}</div>
    <div class="q-choices q-prof-list" role="radiogroup" aria-label="${L("نظام القطاع", "Profile system")}">${list.map((x) => `<button type="button" role="radio" class="q-choice q-prof" aria-checked="${it.profileId === x.id}" data-action="profile" data-id="${it.id}" data-v="${x.id}"><span class="pt-name">${esc(x.name.en)}</span><small>${t(BRAND_MAP[x.brandId].name)}</small><span class="qp-d"><i class="q-sys">${t(SYSTEM_TYPES[x.system])}</i>${x.availability === "tbc" ? `<i>${L("يُؤكَّد توافره من الورشة", "Availability to be confirmed")}</i>` : ""}</span>${x.desc ? `<small>${t(x.desc)}</small>` : ""}</button>`).join("")}</div>
    <p class="small">${open ? L(`الأنظمة معروضة حسب نوع الفتح المختار (${open}).`, `Systems are filtered by the chosen opening (${open}).`) + " " : ""}${L("توافر كل نظام وسعره يؤكدهما فريق ROYAL قبل التنفيذ.", "ROYAL confirms each system's availability and price before work starts.")}</p></div>`;
}

function stepSpecs() {
  const it = state.items[state.activeItem] || state.items[0];
  const p = PRODUCT_MAP[it.productId];
  const profiles = profilesFor(it.productId, it.openingId); const openings = openingsFor(it.productId); const glass = glassFor(it.productId); const opts = optionsFor(it.productId, it.openingId);
  const sameType = state.items.filter((x) => x.productId === it.productId).length > 1;
  const choice = (x, action, cur, badge) => `<button type="button" role="radio" class="q-choice" aria-checked="${cur === x.id}" data-action="${action}" data-id="${it.id}" data-v="${x.id}"><span class="pt-name">${t(x.name)}</span><small>${t(x.desc)}</small>${badge ? `<span class="qp-d"><i>${L("يُؤكَّد من الورشة", "To be confirmed")}</i></span>` : ""}</button>`;
  return `<div class="q-step"><h2 class="q-h">${L("اختار المواصفات", "Choose specifications")}</h2>
  <p class="small">${L("اختار النظام والزجاج والإضافات لكل عنصر.", "Choose the system, glass and extras for each item.")}</p>
  <div class="q-tabs" role="tablist">${state.items.map((x, i) => `<button class="btn-out sm ${i === state.activeItem ? "is-on" : ""}" role="tab" aria-selected="${i === state.activeItem}" type="button" data-action="tab" data-i="${i}">${esc(itemTitle(x, i))}</button>`).join("")}</div>
  ${p.manualOnly ? `<div class="q-note">${L("الشغل المخصص بيتسعّر يدويًا بعد مراجعة تفاصيله. اختار التفضيلات المبدئية وهنتواصل معاك.", "Custom work is priced manually after reviewing details. Pick your preferences and we will contact you.")}</div>` : ""}
  ${profiles.length ? profileBlock(it, profiles) : ""}
  ${openings.length ? `<div class="q-block"><h3>${L("نظام الفتح", "Opening system")}</h3><div class="q-chips" role="radiogroup">${openings.map((x) => `<label class="q-chip"><input type="radio" name="op-${it.id}" data-action="opening" data-id="${it.id}" data-v="${x.id}" ${it.openingId === x.id ? "checked" : ""}><span>${t(x.name)}</span></label>`).join("")}</div></div>` : ""}
  ${glass.length ? `<div class="q-block"><h3>${L("نوع الزجاج", "Glass type")}</h3><div class="q-choices" role="radiogroup">${glass.map((x) => choice(x, "glass", it.glassId, false)).join("")}</div></div>` : ""}
  ${opts.length ? `<div class="q-block"><h3>${L("إضافات", "Additional options")}</h3>${opts.map((o) => optRow(o, it)).join("")}</div>` : ""}
  ${sameType ? `<button class="btn-out sm" type="button" data-action="apply-all" data-id="${it.id}">${L("طبّق نفس المواصفات على كل عناصر هذا النوع", "Apply these specs to all items of this type")}</button>` : ""}
  ${navRow(true, L("التالي: التقدير", "Next: Estimate"))}</div>`;
}

/* breakdown (shared by the estimate step and the success recap) */
function breakdownHtml(est, items) {
  return est.lines.map((l, i) => {
    const it = items[i]; const p = PRODUCT_MAP[it.productId];
    const rows = l.components.map((c) => `<tr><td>${componentLabel(c)}</td><td class="amt">${c.amount < 0 ? "−" : ""}${fmtMoney(Math.abs(c.amount))}</td></tr>`).join("");
    return `<div class="q-bd"><h3><span>${esc(itemTitle(it, i))} × ${fmtNum(it.qty)}</span>${l.status === "priced" ? `<strong>${fmtMoney(l.subtotal)}</strong>` : `<span class="qp-d"><i>${L("تسعير يدوي", "Manual quote")}</i></span>`}</h3>
      <p class="q-meta"><span class="num">${esc(it.width)} × ${esc(it.height)}</span> ${L("سم", "cm")}${specText(it) ? ` · ${esc(specText(it))}` : ""}${it.notes ? ` · ${esc(it.notes)}` : ""}</p>
      ${l.status === "priced" ? `<table class="q-table"><tbody>${rows}<tr class="b"><td>${L("سعر القطعة", "Unit price")}</td><td class="amt">${fmtMoney(l.unitPrice)}</td></tr><tr class="b"><td>${L("الإجمالي", "Subtotal")} (× ${fmtNum(it.qty)})</td><td class="amt">${fmtMoney(l.subtotal)}</td></tr></tbody></table>`
      : `<div class="q-note">${p.manualOnly ? L("هذا النوع بيتسعّر يدويًا.", "This type is priced manually.") : l.missing.some((m) => m.key === "profile") ? L(`سعر نظام القطاع (${profileLabel(it.profileId)}) يحتاج تأكيدًا من الورشة.`, `The price of the selected profile system (${profileLabel(it.profileId)}) needs workshop confirmation.`) : L("أسعار بعض مكونات هذا العنصر غير متاحة بعد.", "Prices for some components of this item are not available yet.")} ${L("ابعت الطلب وفريق ROYAL هيراجع المقاسات ويرد عليك بعرض سعر.", "Submit and the ROYAL team will review the measurements and reply with a quotation.")}</div>`}</div>`;
  }).join("");
}

function totalsHtml(est) {
  const chargeLabel = (c) => (c.key === "installation" ? L("التركيب", "Installation") : c.key === "transport" ? L("النقل", "Transportation") : t(c.label) || L("رسوم إضافية", "Additional cost"));
  return `<div class="q-total"><div class="r"><span>${L("إجمالي العناصر", "Items subtotal")}</span><span>${fmtMoney(est.itemsSubtotal)}</span></div>
    ${est.charges.map((c) => `<div class="r"><span>${chargeLabel(c)}</span><span>${c.status === "priced" ? fmtMoney(c.amount) : L("يُحدد لاحقًا", "TBD")}</span></div>`).join("")}
    <div class="r t"><span>${L("الإجمالي التقديري", "Estimated total")}</span>${est.status === "priced" ? `<strong>${fmtMoney(est.total)}</strong>` : `<span>${L("بعد التسعير اليدوي", "After manual quote")}</span>`}</div></div>`;
}

const sampleBanner = () => "";

function stepEstimate() {
  const est = estimate();
  const inst = PRICING.installation;
  return `<div class="q-step"><h2 class="q-h">${L("التكلفة التقديرية", "Estimated quotation")}</h2>
  <p class="small">${L("راجع التفاصيل. تقدر ترجع تعدّل أي حاجة.", "Review the details. You can go back and edit anything.")}</p>
  ${sampleBanner(est)}
  ${est.status === "manual" ? `<div class="q-note">${L("بعض العناصر محتاجة تسعير يدوي. ابعت المقاسات وهنرد عليك بعرض سعر من الورشة.", "Some items need a manual quotation. Submit your measurements and the workshop will reply with a quote.")}</div>` : ""}
  ${breakdownHtml(est, state.items)}
  ${inst ? `<div class="q-opt ${state.installation ? "on" : ""}"><span class="q-opt-t">${L("إضافة خدمة التركيب", "Include installation")}<small>${L("التركيب بفنيين من رويال.", "Installation by ROYAL technicians.")}</small></span>
    <button class="toggle q-toggle ${state.installation ? "on" : ""}" type="button" role="switch" aria-checked="${state.installation}" aria-label="${L("إضافة خدمة التركيب", "Include installation")}" data-action="installation"><span class="knob"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button></div>` : ""}
  ${totalsHtml(est)}
  <p class="q-disc">${disclaimer()}</p>
  ${navRow(true, L("التالي: بياناتك", "Next: Your details"))}</div>`;
}

function stepCustomer() {
  const c = state.customer; const e = customerErrors;
  const f = (k, label, extra = "", req = false) => `<div class="fld"><label for="c-${k}">${label}${req ? " *" : ""}</label>
    <input class="inp" id="c-${k}" data-cfield="${k}" value="${esc(c[k])}" ${extra} aria-invalid="${e[k] ? "true" : "false"}"><span class="q-err" data-cerr="${k}" role="alert">${e[k] || ""}</span></div>`;
  return `<div class="q-step"><h2 class="q-h">${L("بياناتك للتواصل", "Your contact details")}</h2>
  <p class="small">${L("هنستخدمها علشان فريق ROYAL يتواصل معاك ويأكد السعر.", "We use these so the ROYAL team can contact you and confirm the price.")}</p>
  <form id="q-cust" novalidate><div class="q-fields">
    ${f("name", L("الاسم بالكامل", "Full name"), 'autocomplete="name"', true)}
    ${f("mobile", L("رقم الموبايل", "Mobile number"), 'type="tel" inputmode="tel" autocomplete="tel" placeholder="01012345678"', true)}
    ${f("whatsapp", L("رقم الواتساب (لو مختلف)", "WhatsApp number (if different)"), 'type="tel" inputmode="tel" placeholder="01012345678"')}
    ${f("area", L("المنطقة", "Area"), `autocomplete="address-level2" placeholder="${L("مثال: اسم الحي", "e.g. your neighborhood")}"`)}
    <div class="q-full">${f("address", L("العنوان", "Address"), 'autocomplete="street-address"')}</div>
    <div class="fld q-full"><span class="q-lab">${L("طريقة التواصل المفضلة", "Preferred contact method")}</span><div class="q-chips">
      ${[["whatsapp", L("واتساب", "WhatsApp")], ["call", L("مكالمة", "Phone call")]].map(([v, l]) => `<label class="q-chip"><input type="radio" name="cm" data-cfield="contactMethod" value="${v}" ${c.contactMethod === v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div></div>
    <div class="fld q-full"><label for="c-notes">${L("ملاحظات إضافية (اختياري)", "Additional notes (optional)")}</label><textarea class="inp" id="c-notes" rows="4" data-cfield="notes">${esc(c.notes)}</textarea></div>
  </div>
  <div class="q-nav"><button type="button" class="btn-out" data-action="back">${L("السابق", "Back")}</button>
  <button type="submit" class="btn-wide q-next" ${submitting ? "disabled" : ""}>${L("إرسال طلب عرض السعر", "Submit quotation request")}</button></div></form></div>`;
}

function stepDone() {
  const s = state.submitted; const { payload } = s;
  const wa = whatsappLink(s.message);
  return `<div class="q-step q-done"><div class="tick">${ICON.check}</div>
  <h2 class="q-h">${s.delivered ? L("وصل طلب عرض السعر", "Quotation request received") : L("تم حفظ طلبك", "Your request is saved")}</h2>
  <div class="q-ref" aria-label="${L("رقم الطلب", "Request number")}">${s.ref}</div>
  <p><span class="q-status">${L("بانتظار تأكيد الورشة", "Pending workshop confirmation")}</span></p>
  ${s.delivered
    ? `<p class="secondary">${L("فريق ROYAL هيراجع المقاسات والمواصفات ويتواصل معاك لتأكيد السعر النهائي وتحديد معاينة.", "The ROYAL team will review the measurements and specifications and contact you to confirm the final price and schedule a site visit.")}</p>`
    : `<div class="q-note">${L('الطلب اتحفظ على جهازك لكنه لم يصل للفريق بعد. اضغط "إرسال عبر واتساب" علشان يوصلنا، أو انسخ نص الطلب وابعته.', 'The request is saved on this device but has not reached the team yet. Press "Send via WhatsApp" to deliver it, or copy the text and send it.')}
      ${!wa && !SITE.api.quotationEndpoint && !SITE.api.formgong.accessKey ? `<br><span class="muted">${L("(ملاحظة للإدارة: رقم الواتساب أو مفتاح Formgong لم يُضبط بعد في js/config/site.js)", "(Admin note: WhatsApp number / Formgong key not configured yet in js/config/site.js)")}</span>` : ""}</div>`}
  <div class="q-actions">
    <a class="btn-wide q-wa" ${wa ? `href="${wa}" target="_blank" rel="noopener"` : `aria-disabled="true" title="${L("رقم الواتساب لم يُضف بعد", "WhatsApp number not configured yet")}"`}>${L("إرسال عبر واتساب", "Send via WhatsApp")}</a>
    <button class="btn-out" type="button" data-action="copy-msg">${L("نسخ نص الطلب", "Copy request text")}</button>
    <button class="btn-out" type="button" data-action="print">${L("طباعة", "Print")}</button></div>
  <div class="q-recap"><h3>${L("ملخص الطلب", "Request summary")}</h3>
    <p class="q-meta">${esc(payload.customer.name)} · <span class="num">${esc(payload.customer.mobile)}</span>${payload.customer.area ? ` · ${esc(payload.customer.area)}` : ""}</p>
    ${sampleBanner(s.estimate)}${breakdownHtml(s.estimate, payload.items)}${totalsHtml(s.estimate)}
    <p class="q-disc">${disclaimer()}</p></div>
  <div class="q-nav center"><button class="btn-wide q-next" type="button" data-action="new-quote">${L("طلب عرض سعر جديد", "Start a new quotation")}</button></div></div>`;
}

/* ---------------- summary panel ---------------- */
function renderSummary() {
  const est = estimate();
  const rows = state.items.map((it, i) => {
    const l = est.lines[i];
    return `<li><img class="q-sum-img" src="img/p-${PRODUCT_MAP[it.productId].art}.svg" alt="" width="44" height="44"><div class="q-sum-body"><div class="row"><b>${esc(itemTitle(it, i))} × ${fmtNum(it.qty)}</b><span>${l.status === "priced" ? fmtMoney(l.subtotal) : l.status === "manual" ? L("يدوي", "Manual") : "—"}</span></div>
      <span class="q-sum-size">${it.width && it.height ? `${L("مقاس", "Size")}: <span class="num">${esc(it.width)} × ${esc(it.height)}</span> ${L("سم", "cm")}` : L("لم تُدخل المقاس بعد", "Size not entered yet")}</span>${specText(it) ? `<br><small>${esc(specText(it))}</small>` : ""}</div>
      <button class="q-sum-del" type="button" data-action="remove" data-id="${it.id}" aria-label="${L("حذف العنصر", "Remove item")}" title="${L("حذف", "Remove")}">${ICON.trash}</button></li>`;
  }).join("");
  const incomplete = est.lines.some((l) => l.status === "invalid");
  const totalTxt = incomplete ? "—" : est.status === "priced" ? fmtMoney(est.total) : est.status === "manual" ? L("تسعير يدوي", "Manual quote") : "—";
  $sum.innerHTML = `<h3><span class="q-sum-t"><span class="q-sum-ic">${ICON.bag}</span>${L("ملخص الطلب", "Quotation summary")}</span><span class="cnt">${fmtNum(state.items.length)} ${L("عنصر", "items")}</span></h3>
    ${state.items.length ? `<ul class="q-sum-items">${rows}</ul>` : `<p class="q-sum-empty">${L("لم تضف أي منتج بعد.", "No products added yet.")}</p>`}
    ${state.items.length && state.step >= 1 && state.step <= 4 ? `<button class="q-sum-add" type="button" data-action="summary-add">${ICON.plus}${L("إضافة منتج آخر", "Add another product")}</button>` : ""}
    <div class="q-sum-total"><span>${L("الإجمالي التقديري", "Estimated total")}</span><strong>${totalTxt}</strong></div>
    <p class="q-sum-note">${disclaimer()}</p>`;
  document.getElementById("q-bar-title").textContent = `${L("ملخص الطلب", "Summary")} (${fmtNum(state.items.length)})`;
  document.getElementById("q-bar-total").textContent = totalTxt;
}

/* ---------------- render ---------------- */
function render() {
  const done = state.step === 5;
  document.getElementById("q-side").hidden = done;
  document.getElementById("q-stepper-box").hidden = done;
  document.querySelector(".q-wrap").classList.toggle("is-done", done);
  $steps.innerHTML = STEPS.map((s, i) => `<li class="${i < state.step ? "is-past" : i === state.step ? "is-on" : ""}"><button type="button" class="${i === state.step ? "is-on" : ""} ${i < state.step ? "is-past" : ""}" data-action="goto" data-i="${i}" ${i === state.step || !canReach(i) ? "disabled" : ""} ${i === state.step ? 'aria-current="step"' : ""}><span class="n">${i < state.step ? ICON.tick : `0${i + 1}`}</span><span class="t">${t(s)}</span></button></li>`).join("");
  $main.innerHTML = [stepProduct, stepMeasure, stepSpecs, stepEstimate, stepCustomer, stepDone][state.step]();
  if (!done) renderSummary();
  document.body.classList.toggle("has-bar", !done);
}

/* ---------------- events ---------------- */
const item = (id) => state.items.find((i) => i.id === id);
function toast(msg) {
  document.querySelector(".q-toast")?.remove();
  const el = document.createElement("div"); el.className = "q-toast"; el.setAttribute("role", "status"); el.textContent = msg;
  document.body.appendChild(el); setTimeout(() => el.remove(), 2600);
}

async function submit() {
  customerErrors = customerCheck(state.customer);
  if (Object.keys(customerErrors).length) { render(); $main.querySelector('[aria-invalid="true"]')?.focus(); return; }
  if (!stepValid(1)) { go(1); showErrors = true; render(); return; }
  submitting = true; render();
  const c = { ...state.customer, mobile: normalizeEgMobile(state.customer.mobile), whatsapp: state.customer.whatsapp.trim() ? normalizeEgMobile(state.customer.whatsapp) : "" };
  let ref = newReference();
  const items = toEngineItems().map((x, i) => ({ ...x, notes: state.items[i].notes, profileName: profileLabel(x.profileId) || null }));
  const est = estimate();
  const payload = {
    ref, createdAt: new Date().toISOString(), source: "website-calculator", status: "pending-workshop-confirmation", lang: getLang(),
    customer: c, items, installation: state.installation,
    // Informational only: a backend MUST recalculate the price from `items` + its own pricing data.
    estimate: { status: est.status, total: est.total, currency: est.currency, isSample: est.isSample, pricingVersion: est.version },
  };
  const res = await deliver("quotation", payload, buildMessage({ ref, customer: c, items, estimate: est }));
  if (res.ref) { ref = res.ref; payload.ref = ref; }
  const message = buildMessage({ ref, customer: c, items, estimate: est });
  const submitted = { ref, payload: { ...payload, items: state.items.map((i) => ({ ...i })), customer: c }, estimate: est, delivered: res.delivered, message };
  submitting = false;
  const keepCustomer = state.customer;
  reset(); state.customer = keepCustomer; state.submitted = submitted; state.step = 5; save();
  render(); window.scrollTo({ top: 0, behavior: "smooth" });
  const h = $main.querySelector("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}

function onClick(e) {
  const b = e.target.closest("[data-action]"); if (!b || b.tagName === "INPUT" || b.tagName === "SELECT") return;
  const a = b.dataset.action; const id = b.dataset.id; const it = id ? item(id) : null;
  switch (a) {
    case "pick-product": addItem(b.dataset.id); showErrors = false; go(1); setTimeout(() => $main.querySelector(`[data-card="${state.items[state.activeItem].id}"] [data-field="width"]`)?.focus({ preventScroll: true }), 50); break;
    case "next": next(); break;
    case "back": go(Math.max(0, state.step - 1)); break;
    case "goto": { const j = Number(b.dataset.i); if (j !== state.step && canReach(j)) go(j); break; }
    case "summary-add": go(0); break;
    case "add-item": { const last = state.items[state.items.length - 1]; const n = addItem(last?.productId || "window"); save(); render(); document.getElementById(`${n.id}-width`)?.focus(); break; }
    case "dup": { const c = duplicateItem(id); save(); render(); if (c) toast(L("تم تكرار العنصر", "Item duplicated")); break; }
    case "remove": removeItem(id); save(); if (!state.items.length) go(0); else render(); toast(L("تم حذف العنصر", "Item removed")); break;
    case "qty-inc": case "qty-dec": { const q = Math.min(100, Math.max(1, (parseInt(normalizeDigits(it.qty), 10) || 1) + (a === "qty-inc" ? 1 : -1))); it.qty = q; save(); render(); document.getElementById(`${it.id}-q`)?.focus(); break; }
    case "tab": state.activeItem = Number(b.dataset.i); save(); render(); break;
    case "profile": it.profileId = b.dataset.v || null; save(); render(); break;
    case "brand": profBrand[it.id] = b.dataset.v; render(); break;
    case "glass": it.glassId = b.dataset.v; save(); render(); break;
    case "opt-toggle": { const k = b.dataset.opt; if (it.options[k]) delete it.options[k]; else it.options[k] = 1; save(); render(); document.querySelector(`[data-action="opt-toggle"][data-opt="${k}"]`)?.focus(); break; }
    case "installation": state.installation = !state.installation; save(); render(); document.querySelector('[data-action="installation"]')?.focus(); break;
    case "opt-inc": case "opt-dec": { const k = b.dataset.opt; it.options[k] = Math.min(20, Math.max(1, (Number(it.options[k]) || 1) + (a === "opt-inc" ? 1 : -1))); save(); render(); break; }
    case "apply-all": state.items.forEach((x) => { if (x.productId === it.productId && x !== it) { x.profileId = it.profileId; x.openingId = it.openingId; x.glassId = it.glassId; x.options = { ...it.options }; } }); save(); render(); toast(L("تم تطبيق المواصفات", "Specifications applied")); break;
    case "copy-msg": copyText(state.submitted.message).then((ok) => toast(ok ? L("تم نسخ نص الطلب", "Request text copied") : L("تعذر النسخ", "Copy failed"))); break;
    case "print": window.print(); break;
    case "new-quote": reset(); go(0); break;
    default:
  }
}

function onChange(e) {
  const el = e.target; const a = el.dataset.action; const it = el.dataset.id ? item(el.dataset.id) : null;
  if (a === "product-select") { changeProduct(it, el.value); save(); render(); document.getElementById(`${it.id}-p`)?.focus(); }
  else if (a === "opening") { it.openingId = el.dataset.v; sanitizeItem(it); save(); render(); }
  else if (el.dataset.cfield === "contactMethod") { state.customer.contactMethod = el.value; save(); }
}

function validateField(it, k) {
  const e = itemErrors(it);
  const input = document.getElementById(`${it.id}-${k}`); const msg = document.querySelector(`[data-err="${it.id}-${k}"]`);
  if (input) input.setAttribute("aria-invalid", e[k] ? "true" : "false");
  if (msg) msg.textContent = e[k] || "";
}

function onInput(e) {
  const el = e.target; const f = el.dataset.field;
  if (f) {
    const it = item(el.dataset.id);
    if (f === "width" || f === "height") {
      it[f] = normalizeDigits(el.value); // accept Arabic digits
      const area = document.querySelector(`[data-area="${it.id}"]`);
      const w = parseDecimal(it.width); const h = parseDecimal(it.height);
      if (area) area.innerHTML = !Number.isNaN(w) && !Number.isNaN(h) ? `${L("المساحة", "Area")}: <span class="num">${fmtNum((w * h) / 10000, 2)}</span> ${L("م² للقطعة", "m² per piece")}` : "";
      if (el.getAttribute("aria-invalid") === "true") validateField(it, f);
    } else if (f === "qty") { it.qty = normalizeDigits(el.value).replace(/\D/g, ""); }
    else if (f === "notes") it.notes = el.value;
    else if (f === "opt-qty") { it.options[el.dataset.opt] = Math.min(20, Math.max(1, parseInt(normalizeDigits(el.value), 10) || 1)); }
    save(); renderSummary();
  } else if (el.dataset.cfield) {
    state.customer[el.dataset.cfield] = el.value; save();
    if (customerErrors[el.dataset.cfield]) {
      customerErrors = customerCheck(state.customer);
      el.setAttribute("aria-invalid", customerErrors[el.dataset.cfield] ? "true" : "false");
      const m = $main.querySelector(`[data-cerr="${el.dataset.cfield}"]`); if (m) m.textContent = customerErrors[el.dataset.cfield] || "";
    }
  }
}

function onFocusOut(e) {
  const el = e.target; const f = el.dataset.field;
  if (!f) return;
  const it = item(el.dataset.id); if (!it) return;
  if (f === "width" || f === "height") { it._touched = { ...it._touched, [f]: true }; validateField(it, f); }
  if (f === "qty") { const q = parseInt(it.qty, 10); it.qty = Number.isInteger(q) && q >= 1 ? Math.min(q, 100) : 1; el.value = it.qty; save(); renderSummary(); }
  if (f === "opt-qty") { el.value = it.options[el.dataset.opt] || 1; }
}

export function init() {
  $main = document.getElementById("q-step"); $steps = document.getElementById("q-steps"); $sum = document.getElementById("q-sum");
  load();
  const legacy = (it) => { const m = LEGACY_PRODUCTS[it.productId]; if (!m) return; changeProduct(it, m.productId); it.openingId = m.openingId; sanitizeItem(it); };
  state.items.forEach(legacy);

  let pid = new URLSearchParams(location.search).get("product");
  const lg = LEGACY_PRODUCTS[pid]; if (lg) pid = lg.productId;
  if (pid && PRODUCT_MAP[pid]) {
    // Items the visitor never filled in (no size / notes) are leftovers from an earlier pick: replace them,
    // so choosing "kitchen" after "door" shows only the kitchen. Items with real input are kept.
    state.items = state.items.filter((i) => i.width || i.height || i.notes);
    if (!state.items.some((i) => i.productId === pid)) { const it = addItem(pid); if (lg) { it.openingId = lg.openingId; sanitizeItem(it); } }
    state.activeItem = Math.max(0, state.items.findIndex((i) => i.productId === pid));
    state.step = 1; history.replaceState(null, "", location.pathname);
  }

  const root = document.querySelector(".q");
  root.addEventListener("click", onClick);
  root.addEventListener("change", onChange);
  root.addEventListener("input", onInput);
  root.addEventListener("focusout", onFocusOut);
  $main.addEventListener("submit", (e) => { e.preventDefault(); if (e.target.id === "q-cust") submit(); });
  document.getElementById("q-bar").addEventListener("click", (e) => {
    const open = document.getElementById("q-sumwrap").classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("langchange", render);
  if (state.step === 5) state.step = 0;
  render();
}

init();
