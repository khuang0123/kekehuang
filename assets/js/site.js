/* Shared helpers: header, footer, scroll reveal. */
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

  function facetById(id) {
    for (var i = 0; i < global.FACETS.length; i++) if (global.FACETS[i].id === id) return global.FACETS[i];
    return null;
  }

  function brandMark() {
    var c = global.FACETS.map(function (f) { return f.color; });
    var stops = [], n = 8;
    for (var i = 0; i < n; i++) {
      stops.push(c[i % c.length] + " " + (i * 100) / n + "% " + ((i + 1) * 100) / n + "%");
    }
    return '<span class="brand-mark" style="background:conic-gradient(' + stops.join(",") + ')" aria-hidden="true"></span>';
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
      '<a class="brand" href="' + ROOT + '" title="Back to the kaleidoscope">' + brandMark() +
      "<span>" + esc(global.PROFILE.name) + "</span></a>" +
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

  function reveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in global) || (global.Kaleidoscope && global.Kaleidoscope.reduceMotion)) {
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

  /** A jewel-like disc kaleidoscope in shades of one colour. */
  function disc(canvas, color, extra) {
    if (!canvas || !global.Kaleidoscope) return null;
    var mix = global.Kaleidoscope.mix;
    var palette = [color, mix(color, "#ffffff", 0.45), mix(color, "#ffffff", 0.75), mix(color, "#000000", 0.2)];
    if (extra) palette = palette.concat(extra);
    return new global.Kaleidoscope(canvas, {
      palette: palette,
      segments: 14,
      count: 34,
      sparkles: 6,
      background: "#120f19",
      alpha: 0.6,
      pointer: true
    });
  }

  global.Site = {
    ROOT: ROOT,
    esc: esc,
    rich: rich,
    facetById: facetById,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    reveal: reveal,
    disc: disc
  };
})(window);
