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

  function facetById(id) {
    for (var i = 0; i < global.FACETS.length; i++) if (global.FACETS[i].id === id) return global.FACETS[i];
    return null;
  }

  /** Set the accent CSS variables for a colour on <body>. */
  function setAccent(color) {
    var s = document.body.style;
    s.setProperty("--accent", color);
    s.setProperty("--accent-ink", mix(color, "#ffffff", 0.15));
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
      el.style.setProperty("--c-light", mix(it.color, "#ffffff", 0.35));
      el.style.setProperty("--c-deep", mix(it.color, "#000000", 0.22));
      el.innerHTML = '<span class="orb o1"></span><span class="orb o2"></span><span class="orb o3"></span><span class="orb o4"></span>';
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
        '<a class="facet-tab" href="' + ROOT + f.id + '/"' + current + ' style="--c:' + f.color + '">' +
        '<span class="dot" aria-hidden="true"></span>' + esc(f.short) + "</a>"
      );
    }).join("");
    var atelierCurrent = currentId === "fashion" ? ' aria-current="page"' : "";
    el.innerHTML =
      '<a class="brand" href="' + ROOT + '" title="Back to the kaleidoscope">' + esc(global.PROFILE.name) + "</a>" +
      '<nav class="facet-tabs" aria-label="Facets">' + tabs + "</nav>" +
      '<a class="atelier-pill" href="' + ROOT + 'fashion/"' + atelierCurrent + ">Fashion <span aria-hidden=\"true\">✦</span></a>";
  }

  function renderFooter() {
    var el = document.getElementById("site-footer");
    if (!el) return;
    var p = global.PROFILE;
    el.innerHTML =
      "<span>© " + new Date().getFullYear() + " " + esc(p.name) + "</span>" +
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
    facetById: facetById,
    setAccent: setAccent,
    glass: glass,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    reveal: reveal
  };
})(window);
