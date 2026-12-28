/* Shared helpers: header, footer, glass backgrounds, scroll reveal. */
(function (global) {
  "use strict";

  var ROOT = document.body.getAttribute("data-root") || "./";

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /** Escape, then turn *text* into <em>text</em>. */
  function rich(str) {
    return esc(str).replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  /** Mix a hex colour toward another hex colour (amt 0..1). */
  function mix(hexA, hexB, amt) {
    function p(h) { h = h.replace("#", ""); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    var A = p(hexA), B = p(hexB);
    return "#" + A.map(function (v, i) {
      var m = Math.round(v + (B[i] - v) * amt);
      return ("0" + m.toString(16)).slice(-2);
    }).join("");
  }

  /** Relative luminance (0 = black, 1 = white). */
  function luminance(hex) {
    var h = hex.replace("#", "");
    var c = [0, 2, 4].map(function (i) {
      var v = parseInt(h.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function isLight(hex) { return luminance(hex) > 0.45; }
  /** Scale a colour's HSL saturation by `f` (capped at 100%). */
  function saturate(hex, f) {
    var h = hex.replace("#", "");
    var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min, hue = 0, sat = 0;
    if (d) {
      sat = d / (1 - Math.abs(2 * l - 1));
      hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      hue *= 60; if (hue < 0) hue += 360;
    }
    sat = Math.min(1, sat * f);
    var c = (1 - Math.abs(2 * l - 1)) * sat, x = c * (1 - Math.abs(((hue / 60) % 2) - 1)), m = l - c / 2;
    var rgb = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
    return "#" + rgb.map(function (v) { return ("0" + Math.round((v + m) * 255).toString(16)).slice(-2); }).join("");
  }

  /** A colour for tinted glass against white light: richer, never too pale or too dark. */
  function lensTone(hex) {
    var h = hex.replace("#", "");
    var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min, hue = 0, sat = 0;
    if (d) {
      sat = d / (1 - Math.abs(2 * l - 1));
      hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      hue *= 60; if (hue < 0) hue += 360;
    }
    sat = Math.min(1, Math.max(0.45, sat * 1.5));
    l = Math.min(0.62, Math.max(0.42, l));
    var c = (1 - Math.abs(2 * l - 1)) * sat, x = c * (1 - Math.abs(((hue / 60) % 2) - 1)), m = l - c / 2;
    var rgb = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
    return "#" + rgb.map(function (v) { return ("0" + Math.round((v + m) * 255).toString(16)).slice(-2); }).join("");
  }

  /** Very dark colours (maroon, espresso) lifted so they stay visible on dark glass. */
  function glow(hex) { return luminance(hex) < 0.06 ? mix(hex, "#ffffff", 0.32) : hex; }

  function facetById(id) {
    for (var i = 0; i < global.FACETS.length; i++) if (global.FACETS[i].id === id) return global.FACETS[i];
    return null;
  }

  /** Set the accent CSS variables for a colour on <body>. */
  function setAccent(color) {
    var s = document.body.style;
    var light = isLight(color);
    document.body.classList.toggle("tone-light", light);
    s.setProperty("--accent", color);
    // Italic accents: a deeper shade on light colours, a paler one on dark colours.
    s.setProperty("--accent-ink", light ? mix(color, "#5a3d14", 0.72) : mix(color, "#ffffff", 0.55));
    if (luminance(color) > 0.9) {
      // Near-white (fashion): crisp near-black text instead of warm brown.
      s.setProperty("--ink-rgb", "22, 20, 26");
      s.setProperty("--on-ink", "#ffffff");
      s.setProperty("--accent-ink", "#6e6a73");
    }
  }

  /**
   * Frosted, semi-transparent "glass" backgrounds, one layer per colour.
   * Returns { show(id|null) } to crossfade between them.
   */
  function glass(items, initial) {
    var host = document.createElement("div");
    host.className = "glass-host";
    host.setAttribute("aria-hidden", "true");
    var layers = {};
    items.forEach(function (it) {
      var el = document.createElement("div");
      el.className = "glass" + (it.id === initial ? " is-on is-instant" : "");
      el.setAttribute("data-glass", it.id);
      el.style.setProperty("--c", it.color);
      el.style.setProperty("--c-light", mix(it.color, "#ffffff", 0.3));
      el.style.setProperty("--c-deep", mix(it.color, "#000000", isLight(it.color) ? 0.06 : 0.18));
      el.style.setProperty("--mix", isLight(it.color) ? "97%" : "90%");
      el.style.setProperty("--falloff", luminance(it.color) > 0.9 ? "0" : "0.07");

      host.appendChild(el);
      layers[it.id] = el;
    });
    document.body.insertBefore(host, document.body.firstChild);
    // Drop the "instant" flag after first paint so later changes animate.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        Object.keys(layers).forEach(function (k) { layers[k].classList.remove("is-instant"); });
      });
    });
    return {
      show: function (id) {
        Object.keys(layers).forEach(function (k) { layers[k].classList.toggle("is-on", k === id); });
      }
    };
  }

  function renderHeader(currentId) {
    var el = document.getElementById("site-header");
    if (!el) return;
    var tabs = global.FACETS.map(function (f) {
      var current = f.id === currentId ? ' aria-current="page"' : "";
      return (
        '<a class="facet-tab" href="' + ROOT + f.id + '/"' + current + ' style="--c:' + f.color + '">' + esc(f.short) + "</a>"
      );
    }).join("");
    var atelierCurrent = currentId === "fashion" ? ' aria-current="page"' : "";
    el.innerHTML =
      '<a class="brand" href="' + ROOT + '" title="Back to the kaleidoscope">' + esc(global.PROFILE.name) + "</a>" +
      // Against the right edge of the screen. At rest only this page's tab shows, a crayon-filled label;
      // hovering, focusing or tapping slides out the other sectors to its left and Fashion at the edge.
      '<nav class="facet-tabs" aria-label="Sectors">' +
      // the open list's border, drawn by hand (path set below, whenever the list changes size)
      '<svg class="tabs-border" aria-hidden="true" focusable="false"><path filter="url(#icon-crayon)"/></svg>' +
      tabs +
      // a small hand-drawn stroke between the sectors and Fashion
      '<span class="tabs-sep" aria-hidden="true"><svg viewBox="0 0 8 26" focusable="false"><path filter="url(#icon-crayon)" d="M4.3 2.6C3.7 8.4 4.6 14.2 3.9 19.6C3.8 21 3.9 22.2 4 23.4"/></svg></span>' +
      '<a class="facet-tab facet-tab-fashion" href="' + ROOT + 'fashion/"' + atelierCurrent + ">Fashion</a>" +
      "</nav>";
    var nav = el.querySelector(".facet-tabs");
    var border = nav.querySelector(".tabs-border");
    function drawBorder() {
      var w = nav.offsetWidth, h = nav.offsetHeight;
      if (!w || !h) return;
      border.setAttribute("viewBox", "0 0 " + w + " " + h);
      border.querySelector("path").setAttribute("d", handTab(w, h, parseFloat(getComputedStyle(nav).borderTopLeftRadius) || h / 2));
    }
    if (global.ResizeObserver) new ResizeObserver(drawBorder).observe(nav);
    drawBorder();
    // touch screens have no hover: the first tap opens the tabs, a tap anywhere else closes them
    var lastPointer = "mouse";
    nav.addEventListener("pointerdown", function (e) { lastPointer = e.pointerType; });
    nav.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") || (lastPointer !== "touch" && lastPointer !== "pen")) return;
      e.preventDefault();
      nav.classList.add("is-open");
    });
    document.addEventListener("click", function (e) { if (!nav.contains(e.target)) nav.classList.remove("is-open"); });
    nav.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") nav.classList.remove("is-open"); });
  }

  // The open tab list's outline as one wobbly pencil stroke: along the top from the screen's
  // edge, round the left end, and back along the bottom (the right side is the screen's edge)
  function handTab(w, h, radius) {
    var seed = 7331;
    function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function J() { return (rand() - 0.5) * 1.6; }
    var m = 1.6, r = Math.min(radius, h / 2), pts = [], i, n;
    n = Math.max(1, Math.round((w - r) / 55));
    for (i = 0; i <= n; i++) pts.push([w + 4 - (w + 4 - r) * (i / n), m + (i && i < n ? J() : 0)]);
    if (r >= h / 2 - 0.5) { // a round end
      for (i = 1; i < 6; i++) { var a = -Math.PI / 2 - (i / 6) * Math.PI; pts.push([r + Math.cos(a) * (r - m) + J() * 0.3, h / 2 + Math.sin(a) * (h / 2 - m) + J() * 0.3]); }
    } else { // two rounded corners and the left side between them
      for (i = 1; i < 3; i++) { var b = -Math.PI / 2 - (i / 3) * Math.PI / 2; pts.push([r + Math.cos(b) * (r - m), r + Math.sin(b) * (r - m)]); }
      n = Math.max(1, Math.round((h - 2 * r) / 55));
      for (i = 0; i <= n; i++) pts.push([m + (i && i < n ? J() : 0), r + (h - 2 * r) * (i / n)]);
      for (i = 1; i < 3; i++) { var c = Math.PI - (i / 3) * Math.PI / 2; pts.push([r + Math.cos(c) * (r - m), h - r + Math.sin(c) * (r - m)]); }
    }
    n = Math.max(1, Math.round((w - r) / 55));
    for (i = 0; i <= n; i++) pts.push([r + (w + 4 - r) * (i / n), h - m + (i && i < n ? J() : 0)]);
    var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (i = 0; i < pts.length - 1; i++) { // a smooth curve through the points
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += " C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) +
        " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) +
        " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d;
  }

  // Hand-drawn icons (email, LinkedIn) in the page's colour, with a crayon texture
  var ICON_FX = ' filter="url(#icon-crayon)"';
  var icons = {
    envelope:
      '<svg viewBox="0 0 48 40" aria-hidden="true" focusable="false"><g' + ICON_FX + '>' +
      '<path d="M5.2 8.6C14 7.6 33 7.9 42.6 8.3C43.4 15 43.1 25 42.4 31.6C32 32.4 15 32.2 5.6 31.5C4.9 24 4.8 15 5.2 8.6Z"/>' +
      '<path d="M5.8 9.4C12 15 18 19.6 23.8 22.4C30 19.4 36 14.6 42 9.1"/>' +
      '<path class="faint" d="M6.4 30.6C10.6 26.8 14.6 23.2 18.4 19.9M41.6 30.8C37.6 27 33.6 23.3 29.6 19.8"/>' +
      "</g></svg>",
    linkedin:
      '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g' + ICON_FX + '>' +
      '<path d="M7.4 5.6C15 5 26 5.1 33.2 5.8C35 6 35.4 7.6 35.3 9.4C35.6 17 35.4 25 34.8 32.2C34.6 34 33.2 34.6 31.4 34.6C23 35 15 35 8.2 34.4C6.4 34.2 5.6 33 5.7 31.2C5.4 23 5.5 15 5.9 8C6 6.6 6.4 5.8 7.4 5.6Z"/>' +
      '<circle class="dot" cx="12.6" cy="12.3" r="1.9"/>' +
      '<path d="M12.4 17.2C12.6 21 12.5 25 12.7 29.4"/>' +
      '<path d="M18.6 17.4C18.7 21.5 18.6 25.5 18.8 29.6M18.8 21.6C20.2 18.4 23.6 17 26.2 18.2C28.4 19.2 28.6 21.4 28.6 24C28.7 26 28.6 27.8 28.7 29.5"/>' +
      "</g></svg>"
  };
  // the icons' crayon filter, put on the page once
  function iconDefs() {
    if (document.getElementById("icon-crayon")) return;
    var d = document.createElement("div");
    d.innerHTML =
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' +
      '<filter id="icon-crayon" filterUnits="userSpaceOnUse" x="-50" y="-50" width="3000" height="1200">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" result="rough"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="rough" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="edge"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="8" result="grain"/>' +
      '<feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -0.6" result="speckle"/>' +
      '<feComposite in="edge" in2="speckle" operator="in"/></filter></svg>';
    document.body.appendChild(d.firstChild);
  }
  if (document.body) iconDefs(); else document.addEventListener("DOMContentLoaded", iconDefs);

  function renderFooter() {
    var el = document.getElementById("site-footer");
    if (!el) return;
    var p = global.PROFILE;
    el.innerHTML =
      "<span>© " + new Date().getFullYear() + ' <span class="hand-name">' + esc(p.name) + "</span></span>" +
      '<span class="footer-links">' +
      '<a class="icon-link" href="mailto:' + esc(p.email) + '" aria-label="Email Keke" title="Email">' + icons.envelope + "</a>" +
      '<a class="icon-link" href="' + esc(p.linkedin) + '" target="_blank" rel="noopener" aria-label="Keke on LinkedIn (opens in a new tab)" title="LinkedIn">' + icons.linkedin + "</a>" +
      '<a href="' + ROOT + '">All facets</a>' +
      "</span>";
  }

  var reduceMotion = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function reveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in global) || reduceMotion) {
      items.forEach(function (n) { n.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (n) { io.observe(n); });
  }

  global.Site = {
    ROOT: ROOT,
    esc: esc,
    rich: rich,
    mix: mix,
    luminance: luminance,
    isLight: isLight,
    glow: glow,
    saturate: saturate,
    lensTone: lensTone,
    facetById: facetById,
    setAccent: setAccent,
    glass: glass,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    icons: icons,
    reveal: reveal
  };
})(window);
