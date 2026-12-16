/*
 * Landing page: a kaleidoscope lens in the middle, covered by a pane of
 * dimmed glass split into four even sectors, one per career facet.
 * The LinkedIn profile is curved along the top edge of the lens.
 * Hovering a sector clears its glass, tints the kaleidoscope, and turns the
 * page background into a glassy version of that facet's colour.
 */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var XLINK = "http://www.w3.org/1999/xlink";
  var C = 500; // centre of the 1000-unit-wide drawing

  var stage = document.getElementById("stage");
  var svg = document.getElementById("ring");
  var lens = document.getElementById("lens");
  var pane = document.getElementById("pane");
  var caption = document.getElementById("caption");
  var atelier = document.getElementById("atelier-link");
  var canHover = window.matchMedia("(hover: hover)").matches;

  var glass = Site.glass(FACETS.concat([ATELIER]), null);

  var k = new Kaleidoscope(document.getElementById("kaleido"), {
    // Very dark colours (maroon) are lifted a little so they still glow in the lens.
    palette: FACETS.map(function (f) { return Site.glow(f.color); }),
    segments: 16,
    count: 46,
    sizeScale: 0.85,
    sparkles: 8,
    background: "#0b0a10",
    alpha: 0.55,
    static: true
  });

  var sectors = [];
  var leaving = false;

  /* ---------- the four sectors (position set by each facet's `lens`) ---------- */

  var ORDER = { tl: 0, tr: 1, bl: 2, br: 3 };
  var byPos = FACETS.map(function (f, i) { return i; })
    .sort(function (a, b) { return ORDER[FACETS[a].lens] - ORDER[FACETS[b].lens]; });
  byPos.forEach(function (i) {
    var f = FACETS[i];
    var a = document.createElement("a");
    a.className = "sector sector-" + f.lens;
    a.href = f.id + "/";
    a.style.setProperty("--c", f.color);
    a.style.setProperty("--dot", Site.glow(f.color));
    a.setAttribute("aria-label", f.label + (f.status === "live" ? "" : " (coming soon)"));
    a.innerHTML =
      '<span class="sector-label">' +
      '<span class="sector-dot" aria-hidden="true"></span>' +
      '<span class="sector-name">' + Site.esc(f.short) + "</span>" +
      (f.status === "live" ? "" : '<span class="sector-soon">Coming soon</span>') +
      "</span>";
    bind(a, i);
    pane.appendChild(a);
    sectors[i] = a;
  });

  /* ---------- the ring: LinkedIn on the top contour ---------- */

  function pt(r, deg) {
    var a = (deg * Math.PI) / 180;
    return (C + r * Math.cos(a)).toFixed(2) + " " + (C + r * Math.sin(a)).toFixed(2);
  }
  // Screen angles: 0 = right, 90 = bottom, 180 = left, 270 = top.
  function arc(r, from, to, sweep) {
    var large = Math.abs(to - from) > 180 ? 1 : 0;
    return "M " + pt(r, from) + " A " + r + " " + r + " 0 " + large + " " + sweep + " " + pt(r, to);
  }
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var key in attrs) n.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function build() {
    var narrow = window.innerWidth < 640;
    var g = narrow ? { r: 330, top: 27 } : { r: 330, top: 19 };

    var rLine = g.r + 12;
    var rTop = g.r + 26; // LinkedIn baseline (text sits outside it)
    var reach = rTop + g.top + 14;

    var vbLeft = C - reach;
    var vbW = 2 * reach;
    var vbTop = C - reach;
    var vbH = reach + g.r + 22;

    svg.innerHTML = "";
    svg.setAttribute("viewBox", [vbLeft, vbTop, vbW, vbH].map(function (v) { return v.toFixed(1); }).join(" "));
    stage.style.setProperty("--ar", (vbW / vbH).toFixed(4));

    lens.style.left = (((C - g.r - vbLeft) / vbW) * 100) + "%";
    lens.style.width = (((2 * g.r) / vbW) * 100) + "%";
    lens.style.top = (((C - g.r - vbTop) / vbH) * 100) + "%";
    lens.style.height = (((2 * g.r) / vbH) * 100) + "%";

    var defs = el("defs", {}, svg);
    el("path", { class: "top-line", d: arc(rLine, 0, 359.9, 1) }, svg);
    el("path", { id: "tp-top", d: arc(rTop, 196, 344, 1), fill: "none" }, defs);

    var li = el("a", { href: PROFILE.linkedin, target: "_blank", rel: "noopener", class: "li-link",
      "aria-label": "LinkedIn profile (opens in a new tab)" }, svg);
    li.setAttributeNS(XLINK, "xlink:href", PROFILE.linkedin);
    el("path", { class: "hit", d: arc(rTop + g.top * 0.4, 228, 312, 1), "stroke-width": g.top * 2.4 }, li);
    var liText = el("text", { class: "li-text", "font-size": g.top }, li);
    var tp = el("textPath", { href: "#tp-top", startOffset: "50%", "text-anchor": "middle" }, liText);
    tp.setAttributeNS(XLINK, "xlink:href", "#tp-top");
    tp.textContent = PROFILE.linkedinLabel.toUpperCase() + "  ↗";
  }

  /* ---------- interaction ---------- */

  function captionFor(i) {
    if (i === "fashion") return '<span class="cap-title">Fashion Design</span><span class="cap-sep">·</span>Collections, sketches &amp; process';
    if (i < 0) return canHover ? "Hover a facet to look through the lens" : "Tap a facet to explore";
    var f = FACETS[i];
    return (
      '<span class="cap-dot" style="background:' + Site.glow(f.color) + '"></span>' +
      '<span class="cap-title">' + Site.esc(f.label) + "</span>" +
      '<span class="cap-sep">·</span>' + Site.esc(f.blurb)
    );
  }

  function setActive(i) {
    if (leaving) return;
    var isFacet = typeof i === "number" && i >= 0;
    pane.classList.toggle("has-active", isFacet);
    sectors.forEach(function (s, j) { s.classList.toggle("is-active", j === i); });
    k.setFocus(isFacet ? i : -1);
    glass.show(isFacet ? FACETS[i].id : i === "fashion" ? "fashion" : null);
    document.body.classList.toggle("tone-light",
      (isFacet && Site.isLight(FACETS[i].color)) || (i === "fashion" && Site.isLight(ATELIER.color)));
    lens.style.setProperty("--glow", isFacet ? FACETS[i].color : i === "fashion" ? ATELIER.color : "rgba(255,255,255,0.08)");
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
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var n = parseInt(e.key, 10);
    // 1–4 follow the lens in reading order: top-left, top-right, bottom-left, bottom-right.
    if (n >= 1 && n <= byPos.length) go(FACETS[byPos[n - 1]].id + "/", byPos[n - 1]);
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 150);
  });

  build();
  caption.innerHTML = captionFor(-1);

  // Returning with the back button shouldn't show a page frozen mid-transition.
  window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
})();
