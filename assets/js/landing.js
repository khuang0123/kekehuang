/*
 * Landing page: a kaleidoscope lens in the middle, LinkedIn curved along the
 * top edge of the lens, and the four career facets curved around the bottom
 * edge. Hovering a facet tints the lens and turns the background into a
 * glassy version of that facet's colour.
 */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var XLINK = "http://www.w3.org/1999/xlink";
  var C = 500; // centre of the 1000-unit-wide drawing

  var stage = document.getElementById("stage");
  var svg = document.getElementById("ring");
  var lens = document.getElementById("lens");
  var caption = document.getElementById("caption");
  var atelier = document.getElementById("atelier-link");
  var canHover = window.matchMedia("(hover: hover)").matches;

  var glass = Site.glass(FACETS.concat([ATELIER]), null);

  var k = new Kaleidoscope(document.getElementById("kaleido"), {
    palette: FACETS.map(function (f) { return f.color; }),
    segments: 16,
    count: 46,
    sizeScale: 0.85,
    sparkles: 8,
    background: "#0b0a10",
    alpha: 0.55
  });

  var segs = [];
  var active = -1;
  var leaving = false;

  /* ---------- geometry helpers ---------- */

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
  function link(href, parent) {
    var a = el("a", { href: href }, parent);
    a.setAttributeNS(XLINK, "xlink:href", href);
    return a;
  }

  function measure(text, cls, size) {
    var t = el("text", { class: cls, "font-size": size, x: 0, y: -9999 }, svg);
    t.textContent = text;
    var w = t.getComputedTextLength();
    svg.removeChild(t);
    return w;
  }

  /* ---------- build the ring ---------- */

  function build() {
    var narrow = window.innerWidth < 640;
    var g = narrow
      ? { r: 282, label: 31, top: 23, hit: 66 }
      : { r: 330, label: 30, top: 19, hit: 66 };

    var rLine = g.r + 12;
    var rTop = g.r + 26;                       // LinkedIn baseline (text sits outside it)
    var rLabel = g.r + 20 + g.label * 0.78;    // facet baseline (text hangs inward from it)
    var rHitOuter = g.r + g.hit;

    // On phones, crop the drawing to the ring so the lens can fill the width.
    var vbLeft = narrow ? C - rHitOuter - 8 : 0;
    var vbW = 1000 - 2 * vbLeft;
    var vbTop = C - (rTop + g.top) - 14;
    var vbBottom = C + rHitOuter + 6;
    var vbH = vbBottom - vbTop;

    svg.innerHTML = "";
    svg.setAttribute("viewBox", [vbLeft, vbTop, vbW, vbH].map(function (v) { return v.toFixed(1); }).join(" "));
    stage.style.setProperty("--ar", (vbW / vbH).toFixed(4));

    lens.style.left = (((C - g.r - vbLeft) / vbW) * 100) + "%";
    lens.style.width = (((2 * g.r) / vbW) * 100) + "%";
    lens.style.top = (((C - g.r - vbTop) / vbH) * 100) + "%";
    lens.style.height = (((2 * g.r) / vbH) * 100) + "%";

    var defs = el("defs", {}, svg);

    /* Top contour: LinkedIn */
    el("path", { class: "top-line", d: arc(rLine, 186, 354, 1) }, svg);
    el("path", { id: "tp-top", d: arc(rTop, 196, 344, 1), fill: "none" }, defs);
    var li = link(PROFILE.linkedin, svg);
    li.setAttribute("target", "_blank");
    li.setAttribute("rel", "noopener");
    li.setAttribute("class", "li-link");
    li.setAttribute("aria-label", "LinkedIn profile (opens in a new tab)");
    el("path", { class: "hit", d: arc(rTop + g.top * 0.4, 232, 308, 1), "stroke-width": g.top * 2.4 }, li);
    var liText = el("text", { class: "li-text", "font-size": g.top }, li);
    var liPath = el("textPath", { href: "#tp-top", startOffset: "50%", "text-anchor": "middle" }, liText);
    liPath.setAttributeNS(XLINK, "xlink:href", "#tp-top");
    liPath.textContent = PROFILE.linkedinLabel.toUpperCase() + "  ↗";

    /* Bottom contour: the four facets */
    var endPad = 4, gap = 3, innerPad = 2.5;
    var available = 180 - 2 * endPad - gap * (FACETS.length - 1);
    var levels = ["label", "short", "tiny"];
    var texts, needs;
    for (var L = 0; L < levels.length; L++) {
      texts = FACETS.map(function (f) { return f[levels[L]] || f.short || f.label; });
      needs = texts.map(function (t, i) {
        var w = measure(FACETS[i].num + "  " + t, "seg-label", g.label);
        return (w / rLabel) * (180 / Math.PI) + 2 * innerPad;
      });
      var total = needs.reduce(function (a, b) { return a + b; }, 0);
      if (total <= available) break;
    }
    // Still too long even with the shortest labels: shrink the type to fit.
    var sumNeeds = needs.reduce(function (a, b) { return a + b; }, 0);
    if (sumNeeds > available) {
      var shrink = (available - 2 * innerPad * FACETS.length) / (sumNeeds - 2 * innerPad * FACETS.length);
      g.label *= shrink * 0.98;
      needs = needs.map(function (n) { return (n - 2 * innerPad) * shrink * 0.98 + 2 * innerPad; });
    }
    var extra = Math.max(0, available - needs.reduce(function (a, b) { return a + b; }, 0)) / FACETS.length;

    segs = [];
    var cur = 180 - endPad;
    FACETS.forEach(function (f, i) {
      var a0 = cur, a1 = cur - needs[i] - extra;
      cur = a1 - gap;

      el("path", { id: "tp-" + f.id, d: arc(rLabel, a0, a1, 0), fill: "none" }, defs);

      var a = link(f.id + "/", svg);
      a.setAttribute("class", "seg");
      a.setAttribute("style", "--c:" + f.color);
      a.setAttribute("aria-label", f.label + (f.status === "live" ? "" : " (coming soon)"));
      a.setAttribute("data-index", i);

      el("path", { class: "hit", d: arc((g.r + rHitOuter) / 2, a0, a1, 0), "stroke-width": g.hit }, a);
      el("path", { class: "seg-line", d: arc(rLine, a0 - 0.6, a1 + 0.6, 0) }, a);

      var text = el("text", { class: "seg-label", "font-size": g.label }, a);
      var tp = el("textPath", { href: "#tp-" + f.id, startOffset: "50%", "text-anchor": "middle" }, text);
      tp.setAttributeNS(XLINK, "xlink:href", "#tp-" + f.id);
      var num = el("tspan", { class: "seg-num" }, tp);
      num.textContent = f.num + "  ";
      var lab = el("tspan", {}, tp);
      lab.textContent = texts[i];

      bind(a, i);
      segs.push(a);
    });

    setActive(active, true);
  }

  /* ---------- interaction ---------- */

  function captionFor(i) {
    if (i === "fashion") return '<span class="cap-title">Fashion Design</span><span class="cap-sep">·</span>Collections, sketches &amp; process';
    if (i < 0) return canHover ? "Hover a facet to look through the lens" : "Tap a facet to explore";
    var f = FACETS[i];
    return (
      '<span class="cap-num" style="color:' + f.color + '">' + f.num + "</span>" +
      '<span class="cap-title">' + Site.esc(f.label) + "</span>" +
      '<span class="cap-sep">·</span>' + Site.esc(f.blurb) +
      (f.status === "live" ? "" : '<span class="cap-soon">Coming soon</span>')
    );
  }

  function setActive(i, quiet) {
    if (leaving) return;
    active = i;
    var isFacet = typeof i === "number" && i >= 0;
    stage.classList.toggle("has-active", isFacet);
    segs.forEach(function (s, j) { s.classList.toggle("is-active", j === i); });
    if (quiet && i === -1) { caption.innerHTML = captionFor(-1); return; }
    k.setFocus(isFacet ? i : -1);
    glass.show(isFacet ? FACETS[i].id : i === "fashion" ? "fashion" : null);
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
    if (n >= 1 && n <= FACETS.length) go(FACETS[n - 1].id + "/", n - 1);
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 150);
  });

  build();
  // Re-measure once the display font has loaded (fallback fonts are wider).
  if (document.fonts && document.fonts.load) {
    document.fonts.load('400 30px "Fraunces"').then(build, function () {});
  }
  window.addEventListener("load", build);

  // Returning with the back button shouldn't show a page frozen mid-transition.
  window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
})();
