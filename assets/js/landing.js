/*
 * Landing page: one kaleidoscope, fixed in the middle of a dark page and
 * held up to a bright light. The lens never moves; scrolling turns the tube
 * and changes what is inside it:
 *   scene 1  just the kaleidoscope; half a second later my name + LinkedIn
 *            surface in the middle, with a scroll prompt below the lens
 *   scene 2  four sectors of frosted glass, one per career facet, with my
 *            name pinned above the lens and the fashion link below it.
 * Hovering a sector clears its glass, tints the kaleidoscope, and turns the
 * page background into that facet's colour.
 */
(function () {
  "use strict";

  var intro = document.getElementById("intro");
  var cue = document.getElementById("scroll-cue");
  var pane = document.getElementById("pane");
  var caption = document.getElementById("caption");
  var atelier = document.getElementById("atelier-link");
  var scene2 = [document.getElementById("topbar"), document.getElementById("foot")];
  var canHover = window.matchMedia("(hover: hover)").matches;

  /* ---------- scene 1 content (from PROFILE) ---------- */

  ["intro-li", "topbar-li"].forEach(function (id) {
    var a = document.getElementById(id);
    a.href = PROFILE.linkedin;
    a.innerHTML = Site.esc(PROFILE.linkedinLabel) + ' <span aria-hidden="true">↗</span>';
  });

  // Only the kaleidoscope at first; the name surfaces a second later.
  setTimeout(function () { document.body.classList.add("intro-ready"); }, 500);

  /* ---------- the kaleidoscope, backlit ---------- */

  var glass = Site.glass(FACETS.concat([ATELIER]), null);

  var k = new Kaleidoscope(document.getElementById("kaleido"), {
    palette: FACETS.map(function (f) { return Site.lensTone(f.color); }),
    segments: 16,
    count: 52,
    sizeScale: 0.9,
    sparkles: 0,
    alpha: 0.58,
    light: true,
    static: true,
    pointer: false
  });

  /* ---------- scene 2: the four sectors (position set by each facet's `lens`) ---------- */

  var sectors = [];
  var leaving = false;
  var ORDER = { tl: 0, tr: 1, bl: 2, br: 3 };
  var byPos = FACETS.map(function (f, i) { return i; })
    .sort(function (a, b) { return ORDER[FACETS[a].lens] - ORDER[FACETS[b].lens]; });
  byPos.forEach(function (i) {
    var f = FACETS[i];
    var a = document.createElement("a");
    a.className = "sector sector-" + f.lens;
    a.href = f.id + "/";
    a.style.setProperty("--c", f.color);
    a.setAttribute("aria-label", f.label + (f.status === "live" ? "" : " (coming soon)"));
    a.innerHTML =
      '<span class="sector-label">' +
      // Each line stays whole; `lines` in facets.js sets where a long name breaks.
      '<span class="sector-name">' + (f.lines || [f.short]).map(function (t) {
        return '<span class="sector-line">' + Site.esc(t) + "</span>";
      }).join("") + "</span>" +
      "</span>";
    bind(a, i);
    pane.appendChild(a);
    sectors[i] = a;
  });
  /* ---------- facet names: curved small capitals on the inner circle ----------
   Dividers are numbered clockwise from the top: 1 top, 2 right, 3 bottom,
   4 left. Each name hugs the next divider clockwise from its sector
   (top-left -> 1, top-right -> 2, bottom-right -> 3, bottom-left -> 4), so the
   letter at that end stands parallel to the divider. Text always reads
   upright; two-row names line up at the same divider. */

  var NS = "http://www.w3.org/2000/svg";
  var arcSvg = document.createElementNS(NS, "svg");
  arcSvg.setAttribute("class", "arc-names");
  arcSvg.setAttribute("viewBox", "0 0 1000 1000");
  arcSvg.setAttribute("aria-hidden", "true");
  pane.appendChild(arcSvg);
  var arcGroups = [];

  // Quarter of the circle for each sector, in screen degrees (0 = right, 90 = bottom).
  var QUAD = {
    tl: { from: 180, to: 270, top: true },  // pinned at divider 1 (270)
    tr: { from: 270, to: 360, top: true },  // pinned at divider 2 (360)
    br: { from: 90,  to: 0,   top: false }, // pinned at divider 3 (90), reads up toward 2
    bl: { from: 180, to: 90,  top: false }  // pinned at divider 4 (180), reads down toward 3
  };

  function pt(r, deg) {
    var a = (deg * Math.PI) / 180;
    return (500 + r * Math.cos(a)).toFixed(2) + " " + (500 + r * Math.sin(a)).toFixed(2);
  }

  function buildArcs() {
    var lensPx = pane.offsetWidth || 600;
    var fs = Math.max(20, (9 * 1000) / lensPx);   // ~2% of the lens, never under 9px
    var track = 0.22 * fs;                          // letter-spacing
    var cap = 0.68 * fs, lh = 1.8 * fs;
    var Rb = 228;                                   // inner edge of the text band
    var gap = 16 + 0.4 * fs;                        // distance kept from the divider
    arcSvg.innerHTML = "";
    var defs = document.createElementNS(NS, "defs");
    arcSvg.appendChild(defs);
    arcGroups = [];

    FACETS.forEach(function (f, i) {
      var q = QUAD[f.lens];
      var rows = (f.lines || [f.short]).map(function (t) { return t.toUpperCase(); });
      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "arc-name");
      rows.forEach(function (text, row) {
        // Top: first row on the outside. Bottom (upright text hangs inward): first row on the inside.
        var r = q.top
          ? Rb + (rows.length - 1 - row) * lh
          : Rb + cap + row * lh;
        var gapDeg = ((q.top ? gap + track : gap) / r) * (180 / Math.PI);
        var id = "arc-" + f.id + "-" + row, d;
        if (q.top) {
          // clockwise, ending just short of the divider at `to`
          d = "M " + pt(r, q.from + 2) + " A " + r + " " + r + " 0 0 1 " + pt(r, q.to - gapDeg);
        } else {
          // counter-clockwise (so the text stays upright), starting just past the divider at `from`
          d = "M " + pt(r, q.from - gapDeg) + " A " + r + " " + r + " 0 0 0 " + pt(r, q.to + 2);
        }
        var path = document.createElementNS(NS, "path");
        path.setAttribute("id", id);
        path.setAttribute("d", d);
        path.setAttribute("fill", "none");
        defs.appendChild(path);
        var t = document.createElementNS(NS, "text");
        t.setAttribute("font-size", fs.toFixed(1));
        var tp = document.createElementNS(NS, "textPath");
        tp.setAttribute("href", "#" + id);
        tp.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", "#" + id);
        tp.setAttribute("startOffset", q.top ? "100%" : "0%");
        tp.setAttribute("text-anchor", q.top ? "end" : "start");
        tp.textContent = text;
        t.appendChild(tp);
        g.appendChild(t);
      });
      arcSvg.appendChild(g);
      arcGroups[i] = g;
    });
  }
  var arcTimer;
  window.addEventListener("resize", function () { clearTimeout(arcTimer); arcTimer = setTimeout(buildArcs, 120); });

  var jewel = document.createElement("span");
  jewel.className = "lens-jewel";
  jewel.setAttribute("aria-hidden", "true");
  pane.appendChild(jewel);

  /* ---------- scrolling turns the tube ---------- */

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var scene = 0;
  var ticking = false;
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { return v * v * (3 - 2 * v); }

  function setInert(el, on) {
    if ("inert" in el) el.inert = on;
    el.style.pointerEvents = on ? "none" : "";
    if (el.tagName === "A") el.tabIndex = on ? -1 : 0;
    el.querySelectorAll("a").forEach(function (a) { a.tabIndex = on ? -1 : 0; });
  }

  function onScroll() {
    ticking = false;
    var p = clamp01(window.scrollY / Math.max(1, window.innerHeight)); // 0 = scene 1, 1 = scene 2
    k.setTurn(p);

    var out = ease(clamp01(p / 0.42));          // scene 1 leaves...
    var inn = ease(clamp01((p - 0.42) / 0.45));  // ...then scene 2 arrives
    intro.style.opacity = (1 - out).toFixed(3);
    cue.style.opacity = (1 - out).toFixed(3);
    intro.style.transform = reduce ? "" : "scale(" + (1 + out * 0.12).toFixed(4) + ")";
    pane.style.opacity = inn.toFixed(3);
    scene2.forEach(function (el) {
      el.style.opacity = inn.toFixed(3);
      el.classList.toggle("is-on", inn > 0.01);
    });

    var next = p > 0.5 ? 2 : 1;
    if (next !== scene) {
      scene = next;
      setInert(intro, scene !== 1);
      setInert(cue, scene !== 1);
      setInert(pane, scene !== 2);
      scene2.forEach(function (el) { setInert(el, scene !== 2); });
      if (scene !== 2) setActive(-1);
    }
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- interaction ---------- */

  function captionFor(i) {
    if (i === "fashion") return '<span class="cap-title">Fashion Design</span><span class="cap-sep">·</span>Collections, sketches &amp; process';
    if (i < 0) return canHover ? "Hover a facet to look through the lens" : "Tap a facet to explore";
    var f = FACETS[i];
    return (
      '<span class="cap-title">' + Site.esc(f.label) + "</span>" +
      '<span class="cap-sep">·</span>' + Site.esc(f.blurb)
    );
  }

  function setActive(i) {
    if (leaving) return;
    var isFacet = typeof i === "number" && i >= 0;
    pane.classList.toggle("has-active", isFacet);
    sectors.forEach(function (s, j) { s.classList.toggle("is-active", j === i); });
    arcGroups.forEach(function (g, j) { g.classList.toggle("is-active", j === i); });
    k.setFocus(isFacet ? i : -1);
    glass.show(isFacet ? FACETS[i].id : i === "fashion" ? "fashion" : null);
    // The page is black by default; light colours (butter) flip the text around the lens to dark.
    var bg = isFacet ? FACETS[i].color : i === "fashion" ? ATELIER.color : "#000000";
    document.body.classList.toggle("tone-light", Site.isLight(bg));
    caption.innerHTML = captionFor(i);
  }

  function go(href, i) {
    if (leaving) return;
    setActive(i);
    leaving = true;
    document.body.classList.add("is-leaving");
    k.burst(650).then(function () { window.location.href = href; });
  }

  function plainClick(e) {
    return !(e.metaKey || e.ctrlKey || e.shiftKey || (e.button && e.button !== 0));
  }

  function bind(a, i) {
    a.addEventListener("pointerenter", function () { setActive(i); });
    a.addEventListener("pointerleave", function () { setActive(-1); });
    a.addEventListener("focus", function () { setActive(i); });
    a.addEventListener("blur", function () { setActive(-1); });
    a.addEventListener("click", function (e) {
      if (!plainClick(e)) return;
      e.preventDefault();
      go(FACETS[i].id + "/", i);
    });
  }

  atelier.addEventListener("pointerenter", function () { setActive("fashion"); });
  atelier.addEventListener("pointerleave", function () { setActive(-1); });
  atelier.addEventListener("focus", function () { setActive("fashion"); });
  atelier.addEventListener("blur", function () { setActive(-1); });
  atelier.addEventListener("click", function (e) {
    if (!plainClick(e)) return;
    e.preventDefault();
    go(atelier.getAttribute("href"), "fashion");
  });

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || scene !== 2) return;
    var n = parseInt(e.key, 10);
    // 1–4 follow the lens in reading order: top-left, top-right, bottom-left, bottom-right.
    if (n >= 1 && n <= byPos.length) go(FACETS[byPos[n - 1]].id + "/", byPos[n - 1]);
  });

  caption.innerHTML = captionFor(-1);
  buildArcs();
  onScroll();

  // Returning with the back button shouldn't show a page frozen mid-transition.
  window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
})();
