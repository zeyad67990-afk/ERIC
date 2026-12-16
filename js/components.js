/* Shared components: header, footer, floating WhatsApp button. Rendered on every page. */
(function () {
  var C = window.ERIC_CONFIG;
  var ICON = {
    wa: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.66.15-.2.3-.76.96-.93 1.16-.17.2-.34.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.34.44-.51.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.66-1.6-.91-2.19-.24-.57-.48-.5-.66-.5h-.56c-.2 0-.52.07-.8.37-.27.3-1.03 1-1.03 2.45s1.06 2.84 1.2 3.04c.15.2 2.08 3.18 5.04 4.46.7.3 1.25.48 1.68.62.7.22 1.35.19 1.86.12.57-.08 1.75-.72 2-1.4.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.5 9.5 0 0 1-4.84-1.33l-.35-.2-3.6.94.96-3.5-.23-.36a9.46 9.46 0 0 1-1.45-5.05c0-5.23 4.26-9.49 9.5-9.49 2.53 0 4.91.99 6.7 2.78a9.43 9.43 0 0 1 2.78 6.7c0 5.24-4.26 9.5-9.46 9.5zM20.5 3.5A11.4 11.4 0 0 0 12.04.1C5.74.1.62 5.22.62 11.5c0 2.01.53 3.98 1.53 5.71L.5 23.5l6.4-1.68a11.4 11.4 0 0 0 5.13 1.3h.01c6.3 0 11.42-5.12 11.42-11.4 0-3.05-1.19-5.92-3.36-8.2z"/></svg>',
    phone: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    pin: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg>',
    clock: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    share: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="6" r="2.500"/><circle cx="18" cy="18" r="2.500"/><path d="M8.300 10.800l7.400-3.600M8.300 13.200l7.400 3.600"/></svg>'
  };
  window.ERIC_ICONS = ICON;

  var nav = [
    ["home", "#home", "nav.home"], ["services", "#services", "nav.services"],
    ["gallery", "#gallery", "nav.gallery"], ["about", "#about", "nav.about"], ["contact", "#contact", "nav.contact"]
  ];
  var page = document.body.getAttribute("data-page") || "home";

  var links = nav.map(function (n) {
    return '<a class="nav__link" href="' + n[1] + '" data-spy="' + n[0] + '" data-i18n="' + n[2] + '"></a>';
  }).join("");

  var logo = function (cls) {
    return '<a class="logo ' + (cls || '') + '" href="#home" aria-label="ERIC"><span class="logo__word">ERIC</span><span class="logo__sub">Car Care</span></a>';
  };

  var header =
    '<a class="sr-only" href="#main" data-i18n="skip"></a>' +
    '<header class="header" id="header"><div class="container header__inner">' +
    logo() +
    '<nav class="nav" id="nav" aria-label="Main">' + links +
    '<a class="btn btn--solid btn--sm nav__cta-mobile" href="#booking" data-i18n="nav.book"></a></nav>' +
    '<div class="header__tools">' +
    '<button class="lang-btn" id="langBtn" type="button" data-i18n="lang.switch" data-i18n-aria="lang.aria"></button>' +
    '<a class="btn btn--solid btn--sm header__cta" href="#booking" data-i18n="nav.book"></a>' +
    '<button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="nav" data-i18n-aria="nav.menu"><span></span><span></span><span></span></button>' +
    '</div></div></header>';

  var footer =
    '<footer class="footer"><div class="container"><div class="footer__grid">' +
    '<div class="footer__brand">' + logo("logo--footer") + '<p data-i18n="footer.tag"></p></div>' +
    '<div><h4 data-i18n="footer.explore"></h4><ul>' +
    nav.map(function (n) { return '<li><a href="' + n[1] + '" data-i18n="' + n[2] + '"></a></li>'; }).join("") +
    '<li><a href="#booking" data-i18n="nav.book"></a></li></ul></div>' +
    '<div><h4 data-i18n="nav.services"></h4><ul>' +
    ["ppf", "ceramic", "tint", "correction", "interior"].map(function (s) { return '<li><a href="#booking" data-service="' + s + '" data-i18n="svc.' + s + '"></a></li>'; }).join("") +
    '</ul></div>' +
    '<div><h4 data-i18n="footer.contact"></h4><ul>' +
    '<li><a class="ltr" href="tel:' + C.phoneTel + '">' + C.phoneDisplay + '</a></li>' +
    '<li><a href="https://wa.me/' + C.whatsappNumber + '" target="_blank" rel="noopener" data-i18n="c.wa"></a></li>' +
    '<li><a href="' + C.mapsUrl + '" target="_blank" rel="noopener" data-i18n="c.map"></a></li></ul></div>' +
    '</div><div class="footer__bottom"><span data-i18n="footer.rights"></span><span data-i18n="footer.demo"></span></div></div></footer>' +
    '<a class="wa-float" href="https://wa.me/' + C.whatsappNumber + '" target="_blank" rel="noopener" data-i18n-aria="wa.aria">' + ICON.wa + '</a>';

  var h = document.getElementById("site-header"), f = document.getElementById("site-footer");
  if (h) h.outerHTML = header;
  if (f) f.outerHTML = footer;
})();
