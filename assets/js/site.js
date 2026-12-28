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
    var hasCurrent = global.FACETS.some(function (f) { return f.id === currentId; });
    el.innerHTML =
      '<a class="brand" href="' + ROOT + '" title="Back to the kaleidoscope">' + esc(global.PROFILE.name) + "</a>" +
      '<a class="atelier-pill" href="' + ROOT + 'fashion/"' + atelierCurrent + ">Fashion <span aria-hidden=\"true\">✦</span></a>" +
      // The sector tabs sit against the right edge of the screen. At rest only this page's sector shows
      // (or "Sectors" off them); hovering, focusing or tapping slides the others out to the left.
      '<nav class="facet-tabs' + (hasCurrent ? "" : " no-current") + '" aria-label="Sectors">' +
      (hasCurrent ? "" : '<span class="facet-tabs-label" aria-hidden="true">Sectors</span>') + tabs +
      // phones have no room for the Fashion button beside the tabs, so it joins the open list there
      '<a class="facet-tab facet-tab-fashion" href="' + ROOT + 'fashion/"' + atelierCurrent + ">Fashion ✦</a>" +
      "</nav>";
    var nav = el.querySelector(".facet-tabs");
    // room for the resting tabs, so the Fashion button stops short of them
    function fit() {
      var open = nav.classList.contains("is-open");
      nav.classList.add("is-measuring");
      el.style.setProperty("--tabs-w", nav.offsetWidth + "px");
      var pill = el.querySelector(".atelier-pill");
      if (pill) el.style.setProperty("--fashion-w", pill.offsetWidth + "px");
      nav.classList.remove("is-measuring");
      if (open) nav.classList.add("is-open");
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    global.addEventListener("resize", fit);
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

  function renderFooter() {
    var el = document.getElementById("site-footer");
    if (!el) return;
    var p = global.PROFILE;
    el.innerHTML =
      "<span>© " + new Date().getFullYear() + ' <span class="hand-name">' + esc(p.name) + "</span></span>" +
      '<span class="footer-links">' +
      '<a href="mailto:' + esc(p.email) + '">Email</a>' +
      '<a href="' + esc(p.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' +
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
    reveal: reveal
  };
})(window);
