/* ERIC — core behaviour: language switch (RTL/LTR), header, reveal, booking form, lightbox. */
(function () {
  "use strict";
  var C = window.ERIC_CONFIG, DICT = window.ERIC_I18N;
  var page = document.body.getAttribute("data-page") || "home";
  var lang = "en";

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function t(key) { return (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key; }
  function waUrl(text) { return "https://wa.me/" + C.whatsappNumber + (text ? "?text=" + encodeURIComponent(text) : ""); }

  /* ---------- Language ---------- */
  function applyLang(next) {
    lang = next === "ar" ? "ar" : "en";
    var root = document.documentElement;
    root.setAttribute("lang", lang);
    root.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    store("eric-lang", lang);

    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) { el.setAttribute("alt", t(el.getAttribute("data-i18n-alt"))); });

    var title = t("meta." + page + ".title"), desc = t("meta." + page + ".desc");
    document.title = title;
    [["meta[name=description]", desc], ["meta[property='og:title']", title], ["meta[property='og:description']", desc]].forEach(function (m) {
      var el = document.querySelector(m[0]); if (el) el.setAttribute("content", m[1]);
    });
    var ogl = document.querySelector("meta[property='og:locale']"); if (ogl) ogl.setAttribute("content", lang === "ar" ? "ar_SA" : "en_US");

    // Quote links (services page): prefilled WhatsApp text in the current language
    document.querySelectorAll("[data-quote]").forEach(function (a) {
      a.setAttribute("href", waUrl(t("quote.msg").replace("{service}", t(a.getAttribute("data-quote")))));
    });
    // Lightbox labels
    if (lb.root) refreshLightboxLabels();
    // Re-validate visible errors in new language
    document.querySelectorAll(".field.is-invalid").forEach(function (f) { setErr(f, f.getAttribute("data-err")); });
    window.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }

  /* ---------- Header ---------- */
  function initHeader() {
    var header = document.getElementById("header");
    var onScroll = function () { header.classList.toggle("is-solid", window.scrollY > 40); };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

    var btn = document.getElementById("menuBtn");
    function setMenu(open) {
      document.documentElement.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function () { setMenu(!document.documentElement.classList.contains("menu-open")); });
    document.querySelectorAll("#nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1100) setMenu(false); });

    document.getElementById("langBtn").addEventListener("click", function () { applyLang(lang === "ar" ? "en" : "ar"); });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- Booking form ---------- */
  function setErr(field, key) {
    var msg = field.querySelector(".err");
    if (key) { field.classList.add("is-invalid"); field.setAttribute("data-err", key); msg.textContent = t(key); }
    else { field.classList.remove("is-invalid"); field.removeAttribute("data-err"); msg.textContent = ""; }
  }
  function todayISO() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }

  function initBooking() {
    var form = document.getElementById("bookingForm");
    if (!form) return;
    var date = form.elements.date; date.min = todayISO();

    var qs = new URLSearchParams(location.search).get("service");
    if (qs && form.elements.service.querySelector('option[value="' + qs + '"]')) form.elements.service.value = qs;

    var rules = {
      name: function (v) { return v.trim() ? null : "f.err.required"; },
      phone: function (v) { var d = v.replace(/[^\d]/g, ""); if (!v.trim()) return "f.err.required"; return d.length >= 7 && d.length <= 15 && /^[+\d\s()-]+$/.test(v) ? null : "f.err.phone"; },
      car: function (v) { return v.trim() ? null : "f.err.required"; },
      service: function (v) { return v ? null : "f.err.required"; },
      date: function (v) { if (!v) return "f.err.required"; return v >= todayISO() ? null : "f.err.date"; }
    };
    Object.keys(rules).forEach(function (n) {
      var el = form.elements[n], field = el.closest(".field");
      el.addEventListener("blur", function () { setErr(field, rules[n](el.value)); });
      el.addEventListener("input", function () { if (field.classList.contains("is-invalid")) setErr(field, rules[n](el.value)); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(rules).forEach(function (n) {
        var el = form.elements[n], err = rules[n](el.value);
        setErr(el.closest(".field"), err);
        if (err && !firstBad) firstBad = el;
      });
      if (firstBad) { firstBad.focus(); return; }

      var f = form.elements, svcText = f.service.options[f.service.selectedIndex].text;
      var lines = [
        t("wa.msg.hello"), "",
        t("wa.msg.name") + ": " + f.name.value.trim(),
        t("wa.msg.phone") + ": " + f.phone.value.trim(),
        t("wa.msg.car") + ": " + f.car.value.trim(),
        t("wa.msg.service") + ": " + svcText,
        t("wa.msg.date") + ": " + f.date.value
      ];
      if (f.notes.value.trim()) lines.push(t("wa.msg.notes") + ": " + f.notes.value.trim());
      lines.push("", t("wa.msg.thanks"));
      var url = waUrl(lines.join("\n"));

      var fb = document.getElementById("fallback");
      fb.querySelector("a").setAttribute("href", url);
      fb.classList.add("is-visible");
      var w = window.open(url, "_blank", "noopener");
      if (!w) fb.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ---------- Lightbox ---------- */
  var lb = {};
  function refreshLightboxLabels() {
    lb.close.setAttribute("aria-label", t("lb.close")); lb.prev.setAttribute("aria-label", t("lb.prev")); lb.next.setAttribute("aria-label", t("lb.next"));
    if (lb.items) { lb.img.alt = t(lb.items[lb.i].getAttribute("data-cap")); }
  }
  function initLightbox() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".gallery__item"));
    if (!items.length) return;
    var chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    var chevR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    var x = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
    var root = document.createElement("div");
    root.className = "lightbox"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true");
    root.innerHTML = '<button class="lightbox__btn lightbox__close" type="button">' + x + '</button>' +
      '<button class="lightbox__btn lightbox__prev" type="button">' + chev + '</button>' +
      '<img alt=""><button class="lightbox__btn lightbox__next" type="button">' + chevR + '</button><div class="lightbox__count"></div>';
    document.body.appendChild(root);
    lb = { root: root, items: items, i: 0, img: root.querySelector("img"), close: root.querySelector(".lightbox__close"),
      prev: root.querySelector(".lightbox__prev"), next: root.querySelector(".lightbox__next"), count: root.querySelector(".lightbox__count"), last: null };

    function show(i) {
      lb.i = (i + items.length) % items.length;
      var it = items[lb.i];
      lb.img.src = it.getAttribute("data-full");
      lb.img.alt = t(it.getAttribute("data-cap"));
      lb.count.textContent = (lb.i + 1) + " / " + items.length;
    }
    function open(i) { lb.last = document.activeElement; show(i); root.classList.add("is-open"); document.documentElement.style.overflow = "hidden"; lb.close.focus(); }
    function close() { root.classList.remove("is-open"); document.documentElement.style.overflow = ""; if (lb.last) lb.last.focus(); }

    items.forEach(function (it, i) { it.addEventListener("click", function () { open(i); }); });
    lb.close.addEventListener("click", close);
    lb.prev.addEventListener("click", function () { show(lb.i + (document.documentElement.dir === "rtl" ? 1 : -1)); });
    lb.next.addEventListener("click", function () { show(lb.i + (document.documentElement.dir === "rtl" ? -1 : 1)); });
    root.addEventListener("click", function (e) { if (e.target === root) close(); });
    document.addEventListener("keydown", function (e) {
      if (!root.classList.contains("is-open")) return;
      var rtl = document.documentElement.dir === "rtl";
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(lb.i + (rtl ? -1 : 1));
      if (e.key === "ArrowLeft") show(lb.i + (rtl ? 1 : -1));
    });
    var sx = null;
    root.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(lb.i + (dx < 0 ? 1 : -1) * (document.documentElement.dir === "rtl" ? -1 : 1));
    });
  }

  /* ---------- Contact page: working hours / socials from config ---------- */
  function initContact() {
    var h = document.getElementById("hoursValue");
    if (h && C.workingHours) { h.removeAttribute("data-i18n"); h.textContent = C.workingHours[lang] || C.workingHours.en; window.addEventListener("langchange", function () { h.textContent = C.workingHours[lang] || C.workingHours.en; }); }
    var s = document.getElementById("socials");
    if (s && C.socials && C.socials.length) {
      s.innerHTML = C.socials.map(function (x) { return '<a class="chip" href="' + x.url + '" target="_blank" rel="noopener">' + x.name + "</a>"; }).join("");
    }
  }

  /* ---------- Single page: scroll spy + service preselect ---------- */
  function initOnePage() {
    var ids = ["home", "services", "gallery", "about", "booking", "contact"];
    var links = {}; document.querySelectorAll("[data-spy]").forEach(function (a) { links[a.getAttribute("data-spy")] = a; });
    function spy() {
      var y = window.scrollY + window.innerHeight * 0.35, cur = "home";
      ids.forEach(function (id) { var el = document.getElementById(id); if (el && el.offsetTop <= y) cur = id; });
      Object.keys(links).forEach(function (k) { var on = k === cur; links[k].classList.toggle("is-active", on); if (on) links[k].setAttribute("aria-current", "true"); else links[k].removeAttribute("aria-current"); });
    }
    spy(); window.addEventListener("scroll", spy, { passive: true });
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-service]"); if (!a) return;
      var sel = document.getElementById("f-service"); if (sel) { sel.value = a.getAttribute("data-service"); var f = sel.closest(".field"); if (f.classList.contains("is-invalid")) setErr(f, null); }
    });
  }

  /* ---------- Boot ---------- */
  document.documentElement.classList.remove("no-js");
  initHeader();
  var saved = store("eric-lang");
  var initial = saved || ((navigator.language || "").toLowerCase().indexOf("ar") === 0 ? "ar" : "en");
  initLightbox();
  applyLang(initial);
  initBooking();
  initContact();
  initOnePage();
  initReveal();
})();
