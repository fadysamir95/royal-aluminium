/* ROYAL — page script (template: Lucerna). GSAP 3.13 + ScrollTrigger + ScrollSmoother (self-hosted, js/vendor).
   Loaded as a module so it can share i18n and site config with the quotation calculator. It runs on
   index.html and quote.html: every section block below skips itself when its markup is not on the page. */
import { t, L, getLang, setLang, applyDom } from "./i18n.js";
import { SITE } from "./config/site.js";
import { PRODUCTS, PRODUCT_MAP, OPENING_MAP } from "./config/catalog.js";
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isPhone = function () { return window.matchMedia("(max-width: 768px)").matches; };
  var html = document.documentElement;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, ScrollSmoother = window.ScrollSmoother;
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
  var smoother = null;

  /* ---------- Preloader: short intro, only on the first visit of a session (refresh / coming back skips it) ---------- */
  var seen = false; try { seen = !!sessionStorage.getItem("royal-pre"); } catch (e) {}
  var PRE_MIN = 2800, HOLD = seen ? 150 : 3200; // hero intro starts right after the preloader fades
  var pre = $(".preloader");
  function preloaderDone() {
    html.classList.remove("no-scroll");
    window.__PRELOADER_DONE__ = true;
    window.dispatchEvent(new Event("preloader:done"));
  }
  if (!pre || reduce || seen) { if (pre) pre.remove(); preloaderDone(); }
  else {
    try { sessionStorage.setItem("royal-pre", "1"); } catch (e) {}
    var dim = $(".pre-dim", pre), on = $(".pre-on", pre);
    var tl = gsap.timeline();
    tl.timeScale(2.6); // original 5.65s sequence -> ~2.2s
    // a dim light sweeps across the wordmark (0.5s → 3.6s), peaking at ~35% brightness around 2.2s
    tl.set(dim, { opacity: 0 })
      .to(dim, { opacity: .24, duration: 1.1, ease: "sine.in" }, .5)
      .fromTo(dim, { maskPosition: "100% 0", webkitMaskPosition: "100% 0" }, { maskPosition: "0% 0", webkitMaskPosition: "0% 0", duration: 2.6, ease: "none" }, .5)
      .to(dim, { opacity: .35, duration: .55, ease: "sine.inOut" }, 1.65)
      .to(dim, { opacity: 0, duration: 1.4, ease: "sine.out" }, 2.25)
      // dark until 4.2s, then the whole wordmark switches on (4.2s → 5.65s)
      .to(on, { opacity: 1, duration: 1.45, ease: "power2.out" }, 4.2);
    setTimeout(function () {
      gsap.to(pre, { opacity: 0, duration: .8, ease: "power2.out", onStart: preloaderDone, onComplete: function () { pre.remove(); } });
    }, PRE_MIN);
  }

  /* ---------- Smooth scroll: ScrollSmoother, smooth 1.5, created when the preloader ends ---------- */
  function makeSmoother() {
    if (reduce || smoother || !$("#smooth-wrapper")) return;
    smoother = ScrollSmoother.create({ wrapper: "#smooth-wrapper", content: "#smooth-content", smooth: 1.5, effects: true });
    ScrollTrigger.refresh();
  }
  if (window.__PRELOADER_DONE__) makeSmoother(); else window.addEventListener("preloader:done", makeSmoother, { once: true });
  function scrollToEl(el) {
    if (!el) return;
    if (smoother) smoother.scrollTo(el, true, "top 76px"); else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }
  // Arriving with a #section in the URL (e.g. about.html -> index.html#solutions): the smooth-scroll wrapper breaks the
  // browser's own jump, so scroll there once the preloader and smoother are ready.
  function jumpToHash() {
    var id = location.hash; if (!id || id.length < 2) return;
    var el; try { el = document.querySelector(id); } catch (e) { return; }
    if (!el) return;
    setTimeout(function () { ScrollTrigger.refresh(); if (smoother) smoother.scrollTo(el, false, "top 76px"); else el.scrollIntoView(); }, 350);
  }
  if (window.__PRELOADER_DONE__) jumpToHash(); else window.addEventListener("preloader:done", jumpToHash, { once: true });
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute("href"); if (id.length < 2) return;
    var el = document.querySelector(id); if (!el) return;
    e.preventDefault(); closeMega(); closeMenu(); scrollToEl(el);
  });

  /* ---------- 1. Hero slider ---------- */
  var navItems = $$(".nav-item"), hl = $(".nav-hl"), cur = 0, busy = false;
  var slideSel = function (i) { return "#slide-" + i; };
  var textSel = function (i) { return slideSel(i) + " h1, " + slideSel(i) + " .h1, " + slideSel(i) + " p, " + slideSel(i) + " .hero-cta, " + slideSel(i) + " .hero-trust"; };
  function hlLeft(i) { var r = navItems[i].getBoundingClientRect(); return r.left + r.width / 2 - hl.offsetWidth / 2; }
  function heroFinal() {
    gsap.set(slideSel(0), { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)" });
    gsap.set(textSel(0), { opacity: 1, yPercent: 0, y: 0 });
    gsap.set(navItems, { opacity: 1, y: 0 });
    gsap.set(hl, { left: hlLeft(0), autoAlpha: 1 });
  }
  function heroIntro() {
    gsap.set(slideSel(0), { autoAlpha: 0, clipPath: "inset(0% 0% 0% 100%)" });
    gsap.set(textSel(0), { opacity: 0, yPercent: 100, y: 0 });
    gsap.set(navItems, { opacity: 0, y: 20 });
    var t = gsap.timeline();
    t.to(slideSel(0), { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: .8, ease: "power3.out" })
     .to(textSel(0), { yPercent: 0, opacity: 1, stagger: .1, duration: .6, ease: "power3.out" }, "-=0.3")
     .to(navItems, { y: 0, opacity: 1, stagger: .1, duration: .4, ease: "power3.out" }, "-=0.4");
    gsap.set(hl, { left: hlLeft(0) });
    gsap.to(hl, { autoAlpha: 1, duration: .25, delay: 1 });
  }
  if (!hl) { /* no hero on this page */ } else if (reduce) heroFinal(); else setTimeout(heroIntro, HOLD);
  navItems.forEach(function (b, n) {
    b.addEventListener("click", function () {
      if (n === cur || busy) return;
      busy = true;
      var t = gsap.timeline({ onComplete: function () { busy = false; } });
      t.to(slideSel(cur), { autoAlpha: 0, clipPath: "inset(0% 100% 0% 0%)", duration: reduce ? 0 : .6, ease: "power3.inOut" })
       .fromTo(slideSel(n), { autoAlpha: 0, clipPath: "inset(0% 0% 0% 100%)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: reduce ? 0 : .6, ease: "power3.inOut" }, "-=0.3")
       .fromTo(textSel(n), { yPercent: 100, opacity: 0, y: 0 }, { yPercent: 0, y: 0, opacity: 1, stagger: .1, duration: reduce ? 0 : .6, ease: "power3.out" }, "-=0.2");
      t.to(hl, { left: hlLeft(n), duration: .25, ease: "power2.out" }, 0);
      navItems.forEach(function (o, k) { o.classList.toggle("is-on", k === n); o.setAttribute("aria-selected", k === n); });
      cur = n;
      setProgress(n);
    });
  });
  /* Progress bar + prev/next arrows (they reuse the numbered buttons, so all transitions stay in one place) */
  var sliderNav = $(".slider-nav");
  function setProgress(n) { if (sliderNav) sliderNav.style.setProperty("--p", (n + 1) / navItems.length); }
  setProgress(0);
  $$(".nav-arrow").forEach(function (a) {
    a.addEventListener("click", function () {
      var d = a.dataset.dir === "next" ? 1 : -1;
      navItems[(cur + d + navItems.length) % navItems.length].click();
    });
  });
  window.addEventListener("resize", function () { if (hl && gsap.getProperty(hl, "opacity") > 0) gsap.set(hl, { left: hlLeft(cur) }); });

  /* ---------- 2. Highlights: text rises, cards tilt up from the edges ---------- */
  (function () {
    var sec = $(".sec2"), txt = $$(".sec2-text p, .sec2-text h2"), cards = $$(".grid > *");
    if (!sec) return;
    function reset() {
      if (reduce) { gsap.set(txt, { yPercent: 0, opacity: 1, clearProps: "transform" }); gsap.set(cards, { y: 0, opacity: 1, rotateX: 0, clearProps: "transform" }); return; }
      gsap.set(txt, { yPercent: 100, opacity: 0 });
      gsap.set(cards, { y: 40, opacity: 0, rotateX: 8, transformOrigin: "top center" });
    }
    function play() {
      if (reduce) return;
      var t = gsap.timeline();
      t.to(txt, { yPercent: 0, opacity: 1, stagger: .08, ease: "power4.out", duration: 1.1, clearProps: "transform" })
       .to(cards, { y: 0, opacity: 1, rotateX: 0, transformOrigin: "top center", stagger: { amount: .6, from: "edges" }, duration: 1, ease: "power3.out", clearProps: "transform" }, "-=0.6");
    }
    reset();
    ScrollTrigger.create({ trigger: sec, start: "top center", onEnter: play, onEnterBack: play });
    ScrollTrigger.create({ trigger: sec, start: "top bottom", end: "bottom top", onToggle: function (s) { if (!s.isActive) reset(); } });
  })();

  /* Product cards: titles + descriptions stay visible; hover lift / zoom is CSS. The arrow button animates here. */
  $$(".card-img").forEach(function (c) {
    var arr = $(".arrow-btn", c), ic = $(".ic", arr);
    c.addEventListener("mouseenter", function () { gsap.to(arr, { background: "#ffffff", color: "#102b55", duration: .5, ease: "power2.out" }); gsap.to(ic, { rotate: 45, duration: .4, ease: "power2.out" }); });
    c.addEventListener("mouseleave", function () { gsap.to(arr, { background: "rgba(255,255,255,0)", color: "#ffffff", duration: .5, ease: "power2.out" }); gsap.to(ic, { rotate: 0, duration: .4, ease: "power2.out" }); });
  });

  /* ---------- 3. Projects ---------- */
  (function () {
    var sec = $(".sec4"), track = $("#track"), arrowSvg = $(".circ-text");
    if (!sec) return;
    var parts = [$(".info-text"), track, arrowSvg].filter(Boolean);
    function reset() { if (reduce) gsap.set(parts, { autoAlpha: 1, y: 0, clearProps: "transform" }); else gsap.set(parts, { autoAlpha: 0, y: 24 }); }
    function play() { if (!reduce) gsap.to(parts, { autoAlpha: 1, y: 0, duration: .9, ease: "power3.out", stagger: .12, overwrite: true, clearProps: "transform" }); }
    reset();
    ScrollTrigger.create({ trigger: sec, start: "top center-=200px", onEnter: play, onEnterBack: play });
    ScrollTrigger.create({ trigger: sec, start: "top bottom", end: "bottom top", onToggle: function (s) { if (!s.isActive) reset(); } });

    // circular text turns once every 10s
    if (!reduce) gsap.to(".circ-rot", { rotation: -360, svgOrigin: "75 75", duration: 10, repeat: -1, ease: "none" });

    var animating = false, drag = { on: false, sx: 0, cx: 0, moved: false };
    function next() {
      if (animating || isPhone()) return;
      animating = true;
      var kids = Array.prototype.slice.call(track.children), first = kids[0], rest = kids.slice(1), w = first.offsetWidth;
      gsap.timeline({ onComplete: function () { gsap.set(kids, { clearProps: "all" }); track.appendChild(first); animating = false; } })
        .to(first, { opacity: 0, scale: .9, duration: .5, ease: "power2.inOut" }, 0)
        .to(rest, { x: "-=" + (w + 60), duration: 1, ease: "power2.out" }, 0);
    }
    arrowSvg.addEventListener("click", next);
    arrowSvg.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } });

    track.addEventListener("pointerdown", function (e) {
      if (animating || isPhone() || e.target.closest("[data-stop-drag] button")) return;
      drag = { on: true, sx: e.clientX, cx: e.clientX, moved: false, id: e.pointerId };
      track.setPointerCapture(e.pointerId); track.classList.add("is-drag");
    });
    track.addEventListener("pointermove", function (e) {
      if (!drag.on) return;
      drag.cx = e.clientX; if (Math.abs(drag.cx - drag.sx) > 4) drag.moved = true;
      var o = drag.cx - drag.sx; if (o >= 0) return;
      var kids = Array.prototype.slice.call(track.children), first = kids[0], rest = kids.slice(1), w = first.offsetWidth + 60;
      o = Math.max(o, -w); var p = Math.min(1, Math.abs(o) / w);
      gsap.set(first, { opacity: 1 - p, scale: 1 - .1 * p }); gsap.set(rest, { x: o });
    });
    function up() {
      if (!drag.on) return;
      track.classList.remove("is-drag");
      var o = drag.cx - drag.sx; drag.on = false;
      var kids = Array.prototype.slice.call(track.children), first = kids[0], rest = kids.slice(1), w = first.offsetWidth + 60;
      var p = Math.min(1, Math.abs(Math.min(0, o)) / w);
      if (p >= .5) {
        animating = true;
        var d = .4 * (1 - p);
        gsap.timeline({ onComplete: function () { gsap.set(kids, { clearProps: "all" }); track.appendChild(first); animating = false; } })
          .to(first, { opacity: 0, scale: .9, duration: Math.max(.1, d), ease: "power2.out" }, 0)
          .to(rest, { x: -w, duration: Math.max(.2, 1.5 * d), ease: "power2.out" }, 0);
      } else {
        gsap.to(first, { opacity: 1, scale: 1, duration: .3, ease: "power2.out" });
        gsap.to(rest, { x: 0, duration: .3, ease: "power2.out" });
      }
    }
    track.addEventListener("pointerup", up); track.addEventListener("pointercancel", up); track.addEventListener("pointerleave", up);

    // hotspots: one tooltip open at a time
    $$(".ptr", track).forEach(function (p) {
      p.addEventListener("click", function (e) {
        e.stopPropagation();
        var was = p.classList.contains("is-on");
        $$(".ptr.is-on").forEach(function (o) { o.classList.remove("is-on"); });
        if (!was) p.classList.add("is-on");
      });
    });
    // phone: progress bar under the native scroll-snap strip
    var bar = $(".track-progress span");
    track.addEventListener("scroll", function () {
      var m = track.scrollWidth - track.clientWidth; var k = m ? track.scrollLeft / m : 0;
      bar.style.transform = "scaleX(" + Math.max(.0001, .25 + .75 * k) + ")";
    }, { passive: true });
  })();

  /* ---------- 4. About: pick a product, its part of the house lights up ---------- */
  (function () {
    var sec = $(".ab"); if (!sec) return;
    var tabs = $$(".ab-tab", sec), regs = $$(".ab-reg", sec), tags = $$(".ab-tag", sec), infos = $$(".ab-info-body", sec), panel = $("#ab-info"), cur = 0, timer = 0, auto = true;
    function set(i, focus) {
      cur = i;
      tabs.forEach(function (o, k) { var on = k === i; o.classList.toggle("is-on", on); o.setAttribute("aria-selected", on); o.tabIndex = on ? 0 : -1; });
      regs.forEach(function (o, k) { o.classList.toggle("is-on", k === i); });
      tags.forEach(function (o, k) { o.classList.toggle("is-on", k === i); });
      infos.forEach(function (o, k) { o.hidden = k !== i; o.classList.toggle("is-on", k === i); });
      panel.setAttribute("aria-labelledby", "ab-tab-" + i);
      if (focus) tabs[i].focus();
    }
    function user(i, focus) { auto = false; clearInterval(timer); set(i, focus); }
    tabs.forEach(function (o, i) {
      o.addEventListener("click", function () { user(i); });
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) o.addEventListener("mouseenter", function () { user(i); });
      o.addEventListener("keydown", function (e) {
        var n = tabs.length, d = 0, rtl = getLang() === "ar";
        if (e.key === "ArrowRight") d = rtl ? -1 : 1; else if (e.key === "ArrowLeft") d = rtl ? 1 : -1;
        else if (e.key === "Home") { e.preventDefault(); return user(0, true); } else if (e.key === "End") { e.preventDefault(); return user(n - 1, true); }
        if (d) { e.preventDefault(); user((cur + d + n) % n, true); }
      });
    });
    $$(".ab-hit", sec).forEach(function (p) { p.addEventListener("click", function () { user(+p.parentNode.dataset.i); }); });
    // gentle auto-tour while the section is on screen, until the visitor picks something
    if (!reduce) {
      ScrollTrigger.create({ trigger: sec, start: "top 70%", end: "bottom 30%",
        onToggle: function (s) { clearInterval(timer); if (s.isActive && auto) timer = setInterval(function () { set((cur + 1) % tabs.length); }, 3800); } });
      var els = [$(".ab-head", sec), $(".ab-stage", sec)];
      gsap.set(els, { autoAlpha: 0, y: 28 });
      ScrollTrigger.create({ trigger: sec, start: "top 80%", once: true, onEnter: function () { gsap.to(els, { autoAlpha: 1, y: 0, duration: .9, ease: "power3.out", stagger: .15 }); } });
    }
  })();

  /* ---------- 5. Why ROYAL: pick a feature, the picture cross-fades ---------- */
  (function () {
    var sec = $(".why"); if (!sec) return;
    var items = $$(".why-item", sec), imgs = $$(".why-img", sec), panel = $("#why-media"), cur = 0;
    function set(i, focus) {
      cur = i;
      items.forEach(function (o, k) { var on = k === i; o.classList.toggle("is-on", on); o.setAttribute("aria-selected", on); o.tabIndex = on ? 0 : -1; });
      imgs.forEach(function (o, k) { o.classList.toggle("is-on", k === i); });
      panel.setAttribute("aria-labelledby", "why-tab-" + i);
      if (focus) items[i].focus();
    }
    items.forEach(function (o, i) {
      o.addEventListener("click", function () { set(i); });
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) o.addEventListener("mouseenter", function () { set(i); });
      o.addEventListener("keydown", function (e) {
        var n = items.length, d = 0, rtl = getLang() === "ar";
        if (e.key === "ArrowRight") d = rtl ? -1 : 1; else if (e.key === "ArrowLeft") d = rtl ? 1 : -1;
        else if (e.key === "ArrowDown") d = 1; else if (e.key === "ArrowUp") d = -1;
        else if (e.key === "Home") { e.preventDefault(); return set(0, true); } else if (e.key === "End") { e.preventDefault(); return set(n - 1, true); }
        if (d) { e.preventDefault(); set((cur + d + n) % n, true); }
      });
    });
    if (!reduce) {
      var els = [$(".why-text", sec), $(".why-media", sec)];
      gsap.set(els, { autoAlpha: 0, y: 28 });
      ScrollTrigger.create({ trigger: sec, start: "top 75%", once: true, onEnter: function () { gsap.to(els, { autoAlpha: 1, y: 0, duration: .9, ease: "power3.out", stagger: .15 }); } });
    }
  })();

  /* ---------- Header: mega menu ---------- */
  var hdrScrolled = function () {
    var h = $("#hdr"); if (!h) return;
    var y = window.scrollY || 0, on = h.classList.contains("is-scrolled");
    if (!on && y > 40) h.classList.add("is-scrolled"); else if (on && y < 4) h.classList.remove("is-scrolled");
  };
  window.addEventListener("scroll", hdrScrolled, { passive: true }); hdrScrolled();

  /* ---------- Home: highlight the nav link of the section in view (Home / Our solutions / Our work) ---------- */
  (function () {
    var proj = $("#projects"), sol = $("#solutions"), lh = $('.menu-link[href="#top"]'), lp = $('.menu-link[href="#projects"]'), ls = $('.menu-link[href="#solutions"]');
    if (!proj || !sol || !lh || !lp || !ls) return;
    var links = { h: lh, p: lp, s: ls };
    function set(n) { Object.keys(links).forEach(function (k) { if (k === n) links[k].setAttribute("aria-current", "page"); else links[k].removeAttribute("aria-current"); }); }
    set("h");
    function spy(el, key, before) {
      ScrollTrigger.create({ trigger: el, start: "top 45%", end: "bottom 45%", onToggle: function (st) { set(st.isActive ? key : st.direction < 0 ? before : ""); } });
    }
    spy(proj, "p", "h"); spy(sol, "s", "p");
  })();
  var hdr = $("#hdr"), megaBtn = $(".has-mega"), mega = $("#mega"), backdrop = $(".mega-backdrop"), megaOpen = false;
  var QUOTE = "quote.html";
  // Mega menu content. Items: [label ar, label en, product id (catalog.js), art (img/p-*.svg), short ar, short en]
  var cats = [
    { n: ["الشبابيك", "Windows"], sub: ["اختر نوع الشباك المناسب لمساحتك", "Pick the window type that suits your space"], feat: "window", items: [
      ["شباك ألوميتال", "Aluminum window", "window", "window", "شبابيك بتصميمات عصرية وعزل ممتاز", "Modern windows with great insulation"],
      ["شباك جرار", "Sliding window", "sliding", "sliding", "يوفر مساحة ويناسب الأسطح العريضة", "Saves space, suits wide openings"],
      ["شباك مفصلي", "Hinged window", "hinged", "hinged", "فتح كامل وتهوية ممتازة", "Full opening and great ventilation"]] },
    { n: ["الأبواب", "Doors"], sub: ["أبواب للمداخل والبلكونات والغرف", "Doors for entrances, balconies and rooms"], feat: "door", items: [["باب ألوميتال", "Aluminum door", "door", "door"]] },
    { n: ["المطابخ", "Kitchens"], sub: ["مطابخ عملية بتشطيبات متينة", "Practical kitchens with durable finishes"], feat: "kitchen", items: [["مطبخ ألوميتال", "Aluminum kitchen", "kitchen", "kitchen"]] },
    { n: ["القواطع", "Partitions"], sub: ["قواطع زجاج وألوميتال للمكاتب والمحلات", "Glass & aluminum partitions for offices and shops"], feat: "partition", items: [["قاطع زجاج وألوميتال", "Glass & aluminum partition", "partition", "partition"]] },
    { n: ["الواجهات", "Facades"], sub: ["واجهات زجاجية بمظهر عصري", "Glass facades with a modern look"], feat: "facade", items: [["واجهة زجاج وألوميتال", "Glass & aluminum facade", "facade", "facade"]] },
    { n: ["شغل مخصص", "Custom work"], sub: ["نصمم وننفذ حسب طلبك", "Designed and built to your request"], feat: "custom", items: [["شغل ألوميتال مخصص", "Custom aluminum work", "custom", "custom"]] }
  ];
  var megaCat = 0;
  function pick(pair) { return getLang() === "ar" ? pair[0] : pair[1]; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function itemShort(i) { var p = PRODUCT_MAP[i[2]]; return i[4] ? pick([i[4], i[5]]) : (p ? t(p.short) : ""); }
  function itemsHtml(c, cls) {
    return c.items.map(function (i) {
      return '<a class="' + cls + '" href="' + QUOTE + "?product=" + i[2] + '"><span class="mi-img"><img src="img/p-' + i[3] + '.svg" alt="" loading="lazy" width="56" height="56"></span>' +
        '<span class="mi-tx"><b>' + esc(pick(i)) + "</b><small>" + esc(itemShort(i)) + "</small></span></a>";
    }).join("");
  }
  function renderMega() {
    var c = cats[megaCat], p = PRODUCT_MAP[c.feat], d = getLang() === "ar" ? 0 : 1;
    $$(".mega-cat").forEach(function (o) {
      var on = +o.dataset.cat === megaCat;
      o.classList.toggle("is-on", on); o.setAttribute("aria-selected", on); o.tabIndex = on ? 0 : -1;
    });
    $("#mega-panel").setAttribute("aria-labelledby", "mega-tab-" + megaCat);
    $("[data-mega-h]").textContent = pick(c.n);
    $("[data-mega-sub]").textContent = pick(c.sub);
    $("[data-mega-a]").innerHTML = itemsHtml(c, "mega-item");
    var chips = (p && p.openings && c.items.length === 1 ? p.openings.map(function (id) { return OPENING_MAP[id] && t(OPENING_MAP[id].name); }).filter(Boolean) : []);
    $("[data-mega-chips]").innerHTML = chips.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("");
    $("[data-mega-chips]").hidden = !chips.length;
    $("[data-mega-all]").setAttribute("href", QUOTE + "?product=" + c.feat);
    if (p) {
      $("[data-mega-feat]").innerHTML = '<a class="mega-feat" href="' + QUOTE + "?product=" + p.id + '"><span class="mf-tag">' + L("منتج مميز", "Featured") + "</span>" +
        '<span class="mf-img"><img src="img/p-' + (p.art || p.id) + '.svg" alt="" loading="lazy"></span>' +
        "<b>" + esc(t(p.name)) + "</b><small>" + esc(t(p.short)) + '</small><span class="mf-cta">' + L("استكشف المنتج", "Explore product") +
        ' <svg class="ic"><use href="#arrow"/></svg></span></a>';
    }
    $$("[data-mm-sub]").forEach(function (box) {
      box.innerHTML = cats.map(function (cc) {
        return '<p class="mm-sub-h">' + esc(pick(cc.n)) + "</p>" + itemsHtml(cc, "mm-sub-a");
      }).join("");
    });
  }
  renderMega();
  document.addEventListener("langchange", renderMega);
  var megaParts = [$("[data-mega-body]"), $("[data-mega-feat]")];
  var closeTimer = 0;
  function openMega() {
    clearTimeout(closeTimer);
    if (megaOpen) return;
    megaOpen = true; megaBtn.setAttribute("aria-expanded", "true");
    var d = reduce ? 0 : 1;
    gsap.to(mega, { autoAlpha: 1, duration: .35 * d, ease: "power2.out", overwrite: "auto" });
    gsap.to(backdrop, { autoAlpha: 1, duration: .3 * d, ease: "none", overwrite: "auto" });
    gsap.to(hdr, { "--mm-bg": 1, duration: .4 * d, ease: "power2.out" });
    gsap.fromTo(megaParts, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: .35 * d, ease: "power2.out", overwrite: "auto" });
  }
  function closeMega() {
    clearTimeout(closeTimer);
    if (!megaOpen) return; megaOpen = false; megaBtn.setAttribute("aria-expanded", "false");
    var d = reduce ? 0 : 1;
    gsap.to(mega, { autoAlpha: 0, duration: .25 * d, ease: "power2.in", overwrite: "auto" });
    gsap.to(backdrop, { autoAlpha: 0, duration: .25 * d, ease: "power2.in", overwrite: "auto" });
    gsap.to(hdr, { "--mm-bg": 0, duration: .3 * d, ease: "power2.in" });
  }
  function setCat(i, focus) {
    if (i === megaCat) { if (focus) $$(".mega-cat")[i].focus(); return; }
    var d = reduce ? 0 : .2;
    gsap.timeline({ defaults: { duration: d, ease: "power2.out" } })
      .to(megaParts, { y: 4, autoAlpha: 0, overwrite: "auto" })
      .add(function () { megaCat = i; renderMega(); })
      .fromTo(megaParts, { y: 4, autoAlpha: 0 }, { y: 0, autoAlpha: 1, overwrite: "auto" });
    if (focus) $$(".mega-cat")[i].focus();
  }
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  megaBtn.setAttribute("aria-haspopup", "true"); megaBtn.setAttribute("aria-controls", "mega");
  megaBtn.addEventListener("click", function (e) { e.stopPropagation(); megaOpen ? closeMega() : openMega(); });
  backdrop.addEventListener("click", closeMega);
  // Hover-intent: short delay in both directions so crossing the gap between the nav and the panel never closes it.
  if (canHover) {
    var over = function () { clearTimeout(closeTimer); if (!megaOpen && !isPhone()) closeTimer = setTimeout(openMega, 120); };
    var out = function () { clearTimeout(closeTimer); if (megaOpen) closeTimer = setTimeout(closeMega, 260); };
    [megaBtn, mega].forEach(function (el) { el.addEventListener("mouseenter", over); el.addEventListener("mouseleave", out); });
  }
  $$(".mega-cat").forEach(function (b, idx, all) {
    b.addEventListener("click", function () { setCat(+b.dataset.cat); });
    if (canHover) b.addEventListener("mouseenter", function () { setCat(+b.dataset.cat); });
    b.addEventListener("keydown", function (e) {
      var k = e.key, n = all.length, i = +b.dataset.cat;
      if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); setCat((i + (k === "ArrowDown" ? 1 : n - 1)) % n, true); }
      else if (k === "Home") { e.preventDefault(); setCat(0, true); }
      else if (k === "End") { e.preventDefault(); setCat(n - 1, true); }
      else if (k === "ArrowRight" || k === "ArrowLeft") {
        var toward = (k === "ArrowLeft") === (getLang() === "ar"); // toward the products column
        if (toward) { var f = $(".mega-item", mega); if (f) { e.preventDefault(); f.focus(); } }
      }
    });
  });
  mega.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeMega(); megaBtn.focus(); e.stopPropagation(); }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      var towardCats = (e.key === "ArrowRight") === (getLang() === "ar");
      if (towardCats && e.target.closest(".mega-mid")) { e.preventDefault(); $$(".mega-cat")[megaCat].focus(); }
    }
  });
  megaBtn.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); openMega(); setTimeout(function () { $$(".mega-cat")[megaCat].focus(); }, 60); }
  });
  // Mobile menu: expandable products list
  $$(".mm-acc").forEach(function (btn) {
    var box = $("#" + btn.getAttribute("aria-controls"));
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", open); box.hidden = !open;
    });
    box.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
  });

  /* Search: the input grows out of the circle (.5s) */
  var sBar = $("#searchBar"), sBtn = $("#searchBtn"), q = $("#q"), res = $("#results");
  function renderRes() {
    var term = q.value.trim().toLowerCase();
    if (!term) { res.hidden = true; return; }
    var list = PRODUCTS.filter(function (p) { return [p.name.ar, p.name.en, p.short.ar, p.short.en].join(" ").toLowerCase().indexOf(term) > -1; }).slice(0, 6);
    res.innerHTML = list.length
      ? list.map(function (p) { return '<li><a href="' + QUOTE + "?product=" + p.id + '">' + t(p.name) + " <small>" + L("احسب التكلفة", "Get a quote") + "</small></a></li>"; }).join("")
      : '<li><a href="' + QUOTE + '">' + L("لا نتائج", "No match") + " <small>" + L("ابدأ عرض سعر", "Start a quote") + "</small></a></li>";
    res.hidden = false;
  }
  function setSearch(open) {
    sBar.classList.toggle("is-open", open); sBtn.classList.toggle("is-on", open); sBtn.setAttribute("aria-expanded", open);
    q.tabIndex = open ? 0 : -1;
    if (open) { setLogin(false); setTimeout(function () { q.focus(); }, 60); } else { q.value = ""; res.hidden = true; }
  }
  sBtn.addEventListener("click", function () { setSearch(!sBar.classList.contains("is-open")); });
  q.addEventListener("input", renderRes);
  res.addEventListener("click", function () { setSearch(false); });

  /* Trade area: the circle widens into a bar and the form drops down */
  var lBtn = $("#loginBtn"), lWrap = $("#tradeWrap");
  function setLogin(open) {
    lBtn.classList.toggle("is-collapsed", !open); lBtn.setAttribute("aria-expanded", open); lWrap.classList.toggle("is-open", open);
    if (open) setSearch(false);
  }
  lBtn.addEventListener("click", function () { setLogin(lBtn.classList.contains("is-collapsed")); });
  document.addEventListener("mousedown", function (e) {
    if (!e.target.closest("#login")) setLogin(false);
    if (!e.target.closest("#searchBar")) { if (sBar.classList.contains("is-open")) setSearch(false); }
    if (megaOpen && !e.target.closest(".mega,.has-mega")) closeMega();
  });

  /* ---------- Phone menu: overlay .25s, panel drops 1s power2.out; closing plays it back ---------- */
  var mm = $("#mmenu"), burger = $(".burger"), mmTl = gsap.timeline({ paused: true });
  mmTl.to(".mm-overlay", { autoAlpha: 1, duration: .25, ease: "none" })
      .to(".mm-panel", { autoAlpha: 1, yPercent: 0, duration: 1, ease: "power2.out" }, "-=0.1");
  gsap.set(".mm-panel", { y: 0, yPercent: -100, autoAlpha: 0 });
  mmTl.eventCallback("onReverseComplete", function () { mm.classList.remove("is-open"); });
  function openMenu() { mm.classList.add("is-open"); mm.setAttribute("aria-hidden", "false"); burger.setAttribute("aria-expanded", "true"); if (reduce) mmTl.progress(1); else mmTl.timeScale(1).play(); $(".mm-close").focus(); }
  function closeMenu() { if (!mm.classList.contains("is-open")) return; mm.setAttribute("aria-hidden", "true"); burger.setAttribute("aria-expanded", "false"); if (reduce) { mmTl.progress(0); mm.classList.remove("is-open"); } else mmTl.timeScale(1).reverse(); }
  burger.addEventListener("click", openMenu);
  $(".mm-close").addEventListener("click", function () { closeMenu(); burger.focus(); });
  $(".mm-overlay").addEventListener("click", closeMenu);

  /* ---------- Contact drawer: scrim .25s, drawer slides in .35s power3.out; out .28s power3.in ---------- */
  var drawer = $("#contact"), scrim = $(".scrim"), opener = null;
  function openDrawer(from) {
    opener = from; closeMenu(); closeMega();
    gsap.set(scrim, { display: "block" }); gsap.set(drawer, { display: "flex" });
    gsap.to(scrim, { opacity: 1, duration: .25, ease: "power2.out" });
    gsap.to(drawer, { x: 0, duration: reduce ? 0 : .35, ease: "power3.out" });
    drawer.setAttribute("aria-hidden", "false"); if (smoother) smoother.paused(true); else html.classList.add("no-scroll");
    setTimeout(function () { $('input[name="name"]', drawer).focus(); }, 80);
  }
  function closeDrawer() {
    gsap.to(scrim, { opacity: 0, duration: .2, ease: "power2.in" });
    gsap.to(drawer, { x: "100%", duration: reduce ? 0 : .28, ease: "power3.in", onComplete: function () { gsap.set([drawer, scrim], { display: "none" }); } });
    drawer.setAttribute("aria-hidden", "true"); if (smoother) smoother.paused(false); else html.classList.remove("no-scroll");
    if (opener) opener.focus();
  }
  $$('[data-open="contact"]').forEach(function (b) { b.addEventListener("click", function () { openDrawer(b); }); });
  $(".drawer-x").addEventListener("click", closeDrawer); scrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (drawer.getAttribute("aria-hidden") === "false") closeDrawer(); else if (mm.classList.contains("is-open")) closeMenu(); else { closeMega(); setLogin(false); setSearch(false); }
  });

  /* ---------- Footer accordions (height tween) ---------- */
  $$(".acc").forEach(function (a) {
    var btn = $(".acc-btn", a), panel = $(".acc-panel", a);
    btn.addEventListener("click", function () {
      var open = !a.classList.contains("is-open"); a.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", open);
      gsap.to(panel, { height: open ? "auto" : 0, duration: reduce ? 0 : .35, ease: open ? "power2.out" : "power2.in", onComplete: function () { ScrollTrigger.refresh(); } });
    });
  });

  /* ---------- Silk backgrounds (footer, number card): a small WebGL shader of drifting satin light ---------- */
  var PALETTES = { ink: [[.035, .114, .231], [.09, .29, .52]], sun: [[.047, .608, .667], [.867, .949, .957]] };
  $$("canvas.silk").forEach(function (cv) {
    var gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    var pal = PALETTES[cv.dataset.silk] || PALETTES.ink;
    if (!gl) { cv.style.background = "rgb(" + pal[0].map(function (v) { return Math.round(v * 255); }).join(",") + ")"; return; }
    var vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    var fs = "precision mediump float;uniform vec2 r;uniform float t;uniform vec3 a;uniform vec3 b;" +
      "void main(){vec2 u=gl_FragCoord.xy/r.y;float s=t*.18;" +
      "float w=sin(u.x*1.6+sin(u.y*2.1+s*1.3)*1.4+s)*.5+.5;" +
      "float v=sin(u.y*2.4+sin(u.x*1.7-s*1.1)*1.6-s*.8)*.5+.5;" +
      "float f=smoothstep(.15,1.,w*v);f=pow(f,1.6);" +
      "float g=smoothstep(.55,.98,sin((u.x+u.y)*2.2+sin(u.x*3.-s)*.9+s*1.4)*.5+.5)*.35;" +
      "vec3 c=mix(a,b,clamp(f*.75+g,0.,1.));gl_FragColor=vec4(c,1.);}";
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var ur = gl.getUniformLocation(pr, "r"), ut = gl.getUniformLocation(pr, "t");
    gl.uniform3fv(gl.getUniformLocation(pr, "a"), pal[0]); gl.uniform3fv(gl.getUniformLocation(pr, "b"), pal[1]);
    var visible = false, t0 = performance.now();
    function size() { var d = Math.min(window.devicePixelRatio || 1, 1.5) * .5; cv.width = Math.max(1, cv.clientWidth * d); cv.height = Math.max(1, cv.clientHeight * d); gl.viewport(0, 0, cv.width, cv.height); }
    function draw(now) { gl.uniform2f(ur, cv.width, cv.height); gl.uniform1f(ut, reduce ? 3 : (now - t0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    function loop(now) { if (!visible) return; draw(now); requestAnimationFrame(loop); }
    size(); draw(t0 + 3000); window.addEventListener("resize", function () { size(); draw(performance.now()); });
    if (!reduce && "IntersectionObserver" in window) new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !visible) { visible = true; requestAnimationFrame(loop); } visible = v; }).observe(cv);
  });

  /* ---------- Formgong forms: success only when the server answers success: true ---------- */
  $$("form.fg").forEach(function (form) {
    var fgKey = SITE.api.formgong && SITE.api.formgong.accessKey, keyInput = form.elements.namedItem("access_key");
    if (fgKey && keyInput) keyInput.value = fgKey;
    var send = $("button[type=submit]", form), label = $("[data-label]", form), status = $("[data-status]", form), text = label.textContent;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      send.disabled = true; label.textContent = L("جاري الإرسال…", "Sending…"); status.textContent = ""; status.classList.remove("err");
      var first = ((form.elements.namedItem("name") || {}).value || "").trim().split(/\s+/)[0];
      fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (res) {
          if (res && res.success === true) { $("[data-name]", form).textContent = first || ""; form.reset(); form.classList.add("is-sent"); $(".fg-sent", form).focus(); }
          else { status.textContent = L("تعذر الإرسال. حاول مرة أخرى.", "Could not send. Please try again."); status.classList.add("err"); }
        })
        .catch(function () { status.textContent = L("تعذر الإرسال. تأكد من الاتصال وحاول مرة أخرى.", "Could not send. Check your connection and try again."); status.classList.add("err"); })
        .finally(function () { send.disabled = false; label.textContent = getLang() === "en" ? (label.dataset.en || text) : (label.dataset.ar || text); });
    });
    $("[data-again]", form).addEventListener("click", function () { form.classList.remove("is-sent"); form.elements.namedItem("name").focus(); });
  });

  /* ---------- Contact details from js/config/site.js (only values that exist are shown) ---------- */
  function renderContact() {
    var c = SITE.contact, items = [];
    (c.phones || (c.phone ? [c.phone] : [])).forEach(function (p) { items.push(["tel:" + p, p]); });
    if (c.whatsapp) items.push(["https://wa.me/" + String(c.whatsapp).replace(/\D/g, ""), "WhatsApp"]);
    if (c.email) items.push(["mailto:" + c.email, c.email]);
    $$("[data-contact-links]").forEach(function (box) {
      $$(".dyn", box).forEach(function (n) { n.parentNode.removeChild(n); });
      items.slice().reverse().forEach(function (i) {
        var a = document.createElement("a"); a.href = i[0]; a.textContent = i[1]; a.dir = "ltr";
        if (box.tagName === "UL") { var li = document.createElement("li"); li.className = "dyn"; li.appendChild(a); box.insertBefore(li, box.firstChild); }
        else { a.className = "dyn"; box.insertBefore(a, box.firstChild); }
      });
    });
    /* Footer: icon rows built only from values that exist in js/config/site.js */
    var FI = {
      phone: '<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
      wa: '<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6L3 21Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-.8.8c-.9-.4-1.7-1.2-2.1-2.1l.8-.8-1-2L9 9.5Z"/></svg>',
      mail: '<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
      fb: '<svg class="fi" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8.5A.5.5 0 0 1 14 8Z"/></svg>',
      ig: '<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/></svg>'
    };
    var rows = [];
    (c.phones || (c.phone ? [c.phone] : [])).forEach(function (p) { rows.push(["tel:" + p, FI.phone, p, true, false]); });
    if (c.whatsapp) rows.push(["https://wa.me/" + String(c.whatsapp).replace(/\D/g, ""), FI.wa, L("واتساب", "WhatsApp"), false, true]);
    if (c.email) rows.push(["mailto:" + c.email, FI.mail, c.email, true, false]);
    $$("[data-footer-contact]").forEach(function (ul) {
      $$(".dyn", ul).forEach(function (n) { n.parentNode.removeChild(n); });
      rows.slice().reverse().forEach(function (r) {
        var li = document.createElement("li"); li.className = "dyn";
        var a = document.createElement("a"); a.href = r[0]; if (r[4]) { a.target = "_blank"; a.rel = "noopener"; }
        a.innerHTML = r[1]; var s = document.createElement("span"); s.textContent = r[2]; if (r[3]) s.dir = "ltr"; a.appendChild(s);
        li.appendChild(a); ul.insertBefore(li, ul.firstChild);
      });
    });
    var soc = [];
    if (SITE.social && SITE.social.facebook) soc.push([SITE.social.facebook, FI.fb, "Facebook"]);
    if (SITE.social && SITE.social.instagram) soc.push([SITE.social.instagram, FI.ig, "Instagram"]);
    if (c.whatsapp) soc.push(["https://wa.me/" + String(c.whatsapp).replace(/\D/g, ""), FI.wa, "WhatsApp"]);
    $$("[data-social]").forEach(function (box) {
      box.innerHTML = "";
      soc.forEach(function (x) { var a = document.createElement("a"); a.href = x[0]; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", x[2]); a.innerHTML = x[1]; box.appendChild(a); });
    });
    var list = $("[data-contact-list]");
    if (list) list.innerHTML = items.length
      ? items.map(function (i) { return '<li><a href="' + i[0] + '" dir="ltr">' + i[1] + "</a></li>"; }).join("")
      : '<li class="muted">' + L("بيانات التواصل المباشر (هاتف / واتساب / بريد) ستُضاف قريبًا.", "Direct contact details (phone / WhatsApp / email) will be added soon.") + "</li>";
  }

  /* ---------- Language: Arabic (default) / English ---------- */
  $$("#langBtn, .lang-btn-m").forEach(function (b) { b.addEventListener("click", function () { setLang(getLang() === "ar" ? "en" : "ar"); }); });
  document.addEventListener("langchange", function () {
    renderMega(); renderRes(); renderContact();
    if (hl && gsap.getProperty(hl, "opacity") > 0) gsap.set(hl, { left: hlLeft(cur) });
    setTimeout(function () { ScrollTrigger.refresh(); }, 50);
  });
  applyDom(); renderMega(); renderContact();
})();
