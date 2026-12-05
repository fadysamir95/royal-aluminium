// Tiny i18n layer. Arabic (default) lives in the HTML itself; English is added with
// data-en / data-en-html / data-en-<attr> attributes, or as {ar, en} objects in JS.
const KEY = "royal-lang";
const ATTRS = ["placeholder", "content", "aria-label", "alt", "title"];
let lang = "ar";
try { const s = localStorage.getItem(KEY); if (s === "en" || s === "ar") lang = s; } catch { /* storage blocked */ }

export const getLang = () => lang;
export const L = (ar, en) => (lang === "ar" ? ar : en);
/** Picks a string from {ar, en} (falls back to Arabic). */
export const t = (o) => (o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.ar ?? "");

// Latin digits in both languages, so numbers match the template's own numerals and what users type.
const nf = (d = 0) => new Intl.NumberFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US", { maximumFractionDigits: d });
export const fmtNum = (n, d = 0) => nf(d).format(n);
export const fmtMoney = (n) => `${nf().format(n)} ${lang === "ar" ? "ج.م" : "EGP"}`;

const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase());

export function applyDom(root = document) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  const sel = ["[data-en]", "[data-en-html]", ...ATTRS.map((a) => `[data-en-${a}]`)].join(",");
  root.querySelectorAll(sel).forEach((el) => {
    if (el.dataset.en !== undefined) {
      if (el.dataset.ar === undefined) el.dataset.ar = el.textContent;
      el.textContent = lang === "en" ? el.dataset.en : el.dataset.ar;
    }
    if (el.dataset.enHtml !== undefined) {
      if (el.dataset.arHtml === undefined) el.dataset.arHtml = el.innerHTML;
      el.innerHTML = lang === "en" ? el.dataset.enHtml : el.dataset.arHtml;
    }
    for (const a of ATTRS) {
      const dk = camel(`en-${a}`); const ak = camel(`ar-${a}`);
      if (el.dataset[dk] === undefined) continue;
      if (el.dataset[ak] === undefined) el.dataset[ak] = el.getAttribute(a) ?? "";
      el.setAttribute(a, lang === "en" ? el.dataset[dk] : el.dataset[ak]);
    }
  });
  document.querySelectorAll("#langBtn").forEach((b) => { b.textContent = lang === "ar" ? "EN" : "ع"; b.lang = lang === "ar" ? "en" : "ar"; b.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية"); });
  document.querySelectorAll(".lang-btn-m").forEach((b) => { b.textContent = lang === "ar" ? "English" : "العربية"; b.lang = lang === "ar" ? "en" : "ar"; });
}

export function setLang(l) {
  lang = l;
  try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  applyDom();
  document.dispatchEvent(new CustomEvent("langchange", { detail: l }));
}
