/*
 * Landing page: one kaleidoscope, fixed in the middle of a dark page and
 * held up to a bright light. The lens never moves; scrolling turns the tube
 * and changes what is inside it:
 *   scene 1  just the kaleidoscope; half a second later my name + LinkedIn
 *            surface in the middle, with a scroll prompt below the lens
 *   scene 2  four sectors of frosted glass, one per career facet, with my
 *            name pinned above the lens and the fashion link below it.
 * Hovering a sector turns the tube so it points straight up (or down), makes
 * its pattern brighter and more vivid, tints the kaleidoscope, and turns the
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
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- scene 1 content (from PROFILE) ---------- */

  ["intro-li", "topbar-li"].forEach(function (id) {
    var a = document.getElementById(id);
    a.href = PROFILE.linkedin;
    a.innerHTML = Site.esc(PROFILE.linkedinLabel) + ' <span aria-hidden="true">↗</span>';
  });

  // Only the kaleidoscope at first; the name surfaces a second later.
  function startIntro() {
    setTimeout(function () { document.body.classList.add("intro-ready"); }, 500);
  }

  /* ---------- the sketched cover: pick up the kaleidoscope, hold it to your eye ---------- */

  var root = document.documentElement;
  var cover = document.getElementById("cover");
  var viewerEl = document.getElementById("viewer");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var SVGNS = "http://www.w3.org/2000/svg";

  // A hand-drawn circle of radius r (unit-sized; it is scaled up on screen).
  function wobblyCircle(r, seed) {
    var n = 28, pts = [];
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, j = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
      pts.push([Math.cos(a) * r * (1 + ((j - Math.floor(j)) - 0.5) * 0.022), Math.sin(a) * r * (1 + ((j - Math.floor(j)) - 0.5) * 0.022)]);
    }
    var d = "M" + pts[0][0].toFixed(4) + " " + pts[0][1].toFixed(4);
    for (i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += " C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(4) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(4) + " " +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(4) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(4) + " " +
        p2[0].toFixed(4) + " " + p2[1].toFixed(4);
    }
    return d + "Z";
  }

  // Looking down the eyepiece: white all round, the tube's end face as a
  // pencil-drawn ring, and through its hole the kaleidoscope page itself.
  function buildPeek(W, H) {
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "peek");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML =
      '<defs><mask id="peek-hole" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="#fff"/><g class="peek-g"><circle r="1" fill="#000"/></g></mask></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="#fff" mask="url(#peek-hole)"/>' +
      '<g class="peek-g" fill="none" stroke="#232326" stroke-linecap="round">' +
      '<path d="' + wobblyCircle(1.9, 1) + wobblyCircle(1, 2) + '" fill="#f4efe6" fill-rule="evenodd" stroke="none"/>' +
      '<path d="' + wobblyCircle(1.9, 3) + '" stroke-width="2.6" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + wobblyCircle(1.91, 4) + '" stroke-width="1.2" stroke-opacity=".5" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + wobblyCircle(1.62, 5) + '" stroke-width="1.8" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + wobblyCircle(1.12, 6) + '" stroke-width="1.6" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + wobblyCircle(1, 7) + '" stroke-width="2.6" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + wobblyCircle(1.01, 8) + '" stroke-width="1.2" stroke-opacity=".5" vector-effect="non-scaling-stroke"/>' +
      "</g>";
    return svg;
  }

  if (root.classList.contains("cover-on") && cover) {
    var opened = false;
    window.scrollTo(0, 0);
    if ("inert" in viewerEl) viewerEl.inert = true;
    if (themeMeta) themeMeta.content = "#ffffff";

    var reveal = function () {
      root.classList.remove("cover-on");
      if ("inert" in viewerEl) viewerEl.inert = false;
      if (cover.parentNode) cover.remove();
      startIntro();
    };

    var openCover = function () {
      if (opened) return;
      opened = true;
      if (themeMeta) themeMeta.content = "#000000";
      if (reduceMotion || !cover.animate) {
        cover.style.transition = "opacity 0.4s ease";
        cover.style.opacity = "0";
        setTimeout(reveal, 420);
        return;
      }
      cover.classList.add("is-opening");
      var sketch = cover.querySelector(".sketch");
      var tube = cover.querySelector(".sketch-tube");
      var box = sketch.getBoundingClientRect(), k = box.width / sketch.viewBox.baseVal.width;
      var lens = document.getElementById("lens").getBoundingClientRect();
      var cx = lens.left + lens.width / 2, cy = lens.top + lens.height / 2;
      var W = innerWidth, H = innerHeight;
      // The eyepiece end of the tube (x 170, y 222 in the drawing) comes to the
      // middle of the lens, big and nearly end-on, as if right at your eye.
      var r0 = Math.min(W, H) * 0.24;                 // the tube's end, on screen, at the hand-over
      var s = r0 / (124 * k);
      var dx = (cx - (box.left + 170 * k)) / k, dy = (cy - (box.top + 222 * k)) / k;
      var LIFT = 380, BRING = 720;

      [cover.querySelector(".sketch-shadow"), cover.querySelector(".cover-caption")].forEach(function (el) {
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: "forwards" });
      });
      tube.style.transformOrigin = "170px 222px";
      tube.animate([
        { transform: "translate(0px, 0px) rotate(0deg) scale(1, 1)", easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        { transform: "translate(-6px, -22px) rotate(-7deg) scale(1.06, 1.06)", offset: LIFT / (LIFT + BRING), easing: "cubic-bezier(0.45, 0, 0.4, 1)" },
        { transform: "translate(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px) rotate(0deg) scale(" + (s * 0.16).toFixed(3) + ", " + s.toFixed(3) + ")" }
      ], { duration: LIFT + BRING, fill: "forwards" });
      tube.animate([{ opacity: 1 }, { opacity: 1, offset: 0.76 }, { opacity: 0 }], { duration: LIFT + BRING, fill: "forwards" });

      setTimeout(function () {
        var peek = buildPeek(W, H);
        var groups = peek.querySelectorAll(".peek-g");
        var h0 = r0 / 1.9, h1 = Math.sqrt(W * W + H * H) * 0.56;
        var setR = function (h) {
          groups.forEach(function (g) { g.setAttribute("transform", "translate(" + cx + " " + cy + ") scale(" + h + ")"); });
        };
        setR(h0);
        document.body.appendChild(peek);
        peek.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: "forwards" });
        // with the ring in place, the white page behind it goes, and the hole
        // shows the kaleidoscope
        setTimeout(function () { cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" }); }, 270);
        var t0 = performance.now() + 300, D = 1000;
        var step = function (now) {
          var t = Math.min(1, Math.max(0, (now - t0) / D));
          var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          setR(h0 * Math.pow(h1 / h0, e));           // grows as it comes up to the eye
          if (t < 1) requestAnimationFrame(step);
          else { peek.remove(); reveal(); }
        };
        requestAnimationFrame(step);
      }, LIFT + BRING - 260);
    };
    document.getElementById("cover-open").addEventListener("click", openCover);
  } else {
    root.classList.remove("cover-on");
    if (cover) cover.remove();
    startIntro();
  }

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
   Each name is centred on its sector's centre line and follows the circle.
   Every name's first row sits on the same band; text always reads upright. */

  var NS = "http://www.w3.org/2000/svg";
  var arcSvg = document.createElementNS(NS, "svg");
  arcSvg.setAttribute("class", "arc-names");
  arcSvg.setAttribute("viewBox", "0 0 1000 1000");
  arcSvg.setAttribute("aria-hidden", "true");
  pane.appendChild(arcSvg);
  var arcGroups = [];

  // Centre line of each sector, in screen degrees (0 = right, 90 = down).
  // Top sectors read clockwise, bottom ones counter-clockwise so letters stay upright.
  var QUAD = {
    tl: { mid: 225, top: true },
    tr: { mid: 315, top: true },
    br: { mid: 45,  top: false },
    bl: { mid: 135, top: false }
  };

  function pt(r, deg) {
    var a = (deg * Math.PI) / 180;
    return (500 + r * Math.cos(a)).toFixed(2) + " " + (500 + r * Math.sin(a)).toFixed(2);
  }

  function buildArcs(scale) {
    scale = scale || 1;
    var lensPx = pane.offsetWidth || 600;
    var fs = Math.max(26.5, 11000 / lensPx) * scale; // ~2.65% of the lens, never under 11px
    var track = 0.22 * fs;                            // letter-spacing
    var cap = 0.68 * fs, lh = 1.75 * fs;
    var R1 = 262;                                     // first row: same band in every sector
    var gap = 14 + 0.3 * fs;                          // clearance kept from each divider
    arcSvg.innerHTML = "";
    var defs = document.createElementNS(NS, "defs");
    arcSvg.appendChild(defs);
    arcGroups = [];
    var worst = 0;

    FACETS.forEach(function (f, i) {
      var q = QUAD[f.lens];
      var rows = (f.lines || [f.short]).map(function (t) { return t.toUpperCase(); });
      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "arc-name");
      arcSvg.appendChild(g); // in the document first, so the text can be measured
      rows.forEach(function (text, row) {
        // The outermost row of every name shares one band: the first row on top,
        // the last row on the bottom (upright text hangs toward the centre).
        // Other rows step inward from it.
        var r = q.top ? R1 - row * lh : R1 + cap - (rows.length - 1 - row) * lh;
        // letter-spacing leaves trailing space; nudge forward by half of it to stay centred
        var nudge = ((track / 2) / r) * (180 / Math.PI) * (q.top ? 1 : -1);
        var c = q.mid + nudge, a0 = c - 90, a1 = c + 90;
        var id = "arc-" + f.id + "-" + row;
        var d = q.top
          ? "M " + pt(r, a0) + " A " + r + " " + r + " 0 0 1 " + pt(r, a1)
          : "M " + pt(r, a1) + " A " + r + " " + r + " 0 0 0 " + pt(r, a0);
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
        tp.setAttribute("startOffset", "50%");
        tp.setAttribute("text-anchor", "middle");
        tp.textContent = text;
        t.appendChild(tp);
        g.appendChild(t);
        // room inside the quarter, at the glyphs' widest radius
        var room = (Math.PI / 2) * (q.top ? r : r - cap) - 2 * gap;
        var len = 0;
        try { len = tp.getComputedTextLength(); } catch (e) {}
        if (len) worst = Math.max(worst, len / room);
      });
      arcGroups[i] = g;
    });
    // shrink everything together if a name would run into a divider
    if (worst > 1 && scale === 1) buildArcs(1 / worst);
  }
  var arcTimer;
  window.addEventListener("resize", function () { clearTimeout(arcTimer); arcTimer = setTimeout(function () { buildArcs(); }, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { buildArcs(); });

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
    if (i === "fashion") return '<span class="cap-title">Her Triplets</span><span class="cap-sep">·</span>Original fashion design in origami';
    if (i < 0) return canHover ? "Hover a facet to look through the lens" : "Tap a facet to explore";
    var f = FACETS[i];
    return (
      '<span class="cap-title">' + Site.esc(f.label) + "</span>" +
      '<span class="cap-sep">·</span>' + Site.esc(f.blurb)
    );
  }

  /* Hovering turns the tube so that sector points straight up (top sectors)
     or straight down (bottom sectors); leaving turns it back. */
  var TURN = { tl: 45, tr: -45, br: 45, bl: -45 };
  var BASE = { br: 0, bl: 90, tl: 180, tr: 270 };   // where each quarter starts, clockwise from 3 o'clock
  var turnables = [pane, document.getElementById("kaleido")];
  var current = -1;

  function turnTo(deg) {
    if (reduce) deg = 0;
    turnables.forEach(function (el) { el.style.rotate = deg + "deg"; });
  }

  function setActive(i) {
    if (leaving) return;
    var isFacet = typeof i === "number" && i >= 0;
    current = isFacet ? i : -1;
    turnTo(isFacet ? TURN[FACETS[i].lens] : 0);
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
    // Pointer hover is worked out from the pointer's angle (below), since the
    // sectors turn underneath it; keyboard focus still picks a sector directly.
    a.addEventListener("focus", function () { if (a.matches(":focus-visible")) setActive(i); });
    a.addEventListener("blur", function () { if (current === i) setActive(-1); });
    a.addEventListener("click", function (e) {
      if (!plainClick(e)) return;
      e.preventDefault();
      // a click goes to the lit sector, wherever the turn has left it
      var j = e.detail && current >= 0 ? current : i;
      go(FACETS[j].id + "/", j);
    });
  }

  function inArc(a, start) { return ((a - start) % 360 + 360) % 360 < 90; }

  // Which sector the pointer means. The sector the pointer first enters stays
  // selected (and the lens stays turned to it) for as long as the pointer is
  // inside the circle; to pick another, leave the circle and come back in.
  function sectorAt(e) {
    var r = pane.parentNode.getBoundingClientRect();
    var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    if (Math.sqrt(dx * dx + dy * dy) > r.width / 2) return -1;
    if (typeof current === "number" && current >= 0) return current;
    var a = (Math.atan2(dy, dx) * 180) / Math.PI;
    for (var j = 0; j < FACETS.length; j++) if (inArc(a, BASE[FACETS[j].lens])) return j;
    return -1;
  }
  function track(e) {
    if (scene !== 2 || leaving) return;
    var j = sectorAt(e);
    if (j !== current) setActive(j);
  }
  pane.addEventListener("pointermove", track);
  pane.addEventListener("pointerdown", track);
  pane.addEventListener("pointerleave", function () { if (!leaving) setActive(-1); });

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
