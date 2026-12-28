/*
 * Landing page: one kaleidoscope, fixed in the middle of a dark page and
 * held up to a bright light. The lens never moves; scrolling turns the tube
 * (one way going down, back the other way going up) and changes what is in it:
 *   stop 0     just the kaleidoscope, with "scroll to read Keke's story" below
 *   stops 1-4  my story, one passage per scroll (PROFILE.story)
 *   last stop  four sectors of frosted glass, one per career facet, my name
 *              above the lens, and fashion design in a small half-lens at the
 *              right edge of the screen (the bottom edge on phones).
 * Hovering a sector turns the tube so it points straight up (or down), makes
 * its pattern brighter and more vivid, tints the kaleidoscope, and turns the
 * page background into that facet's colour.
 */
(function () {
  "use strict";

  var cue = document.getElementById("scroll-cue");
  var light = document.getElementById("inner-light");
  var storyBox = document.getElementById("story");
  var pane = document.getElementById("pane");
  var caption = document.getElementById("caption");
  var atelier = document.getElementById("atelier-link");
  var lastScene = [document.getElementById("topbar"), document.getElementById("foot"), atelier];
  // one scroll stop for the bare lens, one per story passage, one for the facets
  var STOPS = document.querySelectorAll(".scroll-stop").length - 1; // the facets' stop
  var canHover = window.matchMedia("(hover: hover)").matches;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- content (from PROFILE) ---------- */

  var topLi = document.getElementById("topbar-li");
  topLi.href = PROFILE.linkedin;
  topLi.innerHTML = Site.esc(PROFILE.linkedinLabel) + ' <span aria-hidden="true">↗</span>';

  // "kaleidoscope" is written with every letter in a different colour, like
  // the caption on the cover (the paper kaleidoscope's pink, gold, teal, blue)
  var KALEIDO = ["#8a2f2a", "#c9a43a", "#7684a2", "#2f5d3a"]; // brick red, butter (deepened to read), slate, dark green
  function addWords(parent, text) {
    text.split(/(kaleidoscope)/i).forEach(function (part, i) {
      if (!(i % 2)) {
        if (part) parent.appendChild(document.createTextNode(part));
        return;
      }
      var word = document.createElement("span");
      word.className = "kaleido-word";
      part.split("").forEach(function (ch, k) {
        var l = document.createElement("span");
        l.style.color = KALEIDO[k % KALEIDO.length];
        l.textContent = ch;
        word.appendChild(l);
      });
      parent.appendChild(word);
    });
  }

  var passages = (PROFILE.story || []).slice(0, STOPS - 1).map(function (paras) {
    var el = document.createElement("div");
    el.className = "story-text";
    [].concat(paras).forEach(function (text) {
      var p = document.createElement("p");
      // "\n" starts a new line within the paragraph
      text.split("\n").forEach(function (line, n) {
        if (n) p.appendChild(document.createElement("br"));
        // hyphenated words (KEE-kee) and words joined by a dash stay on one line
        line.split(/(\S+[-\u2014]\S+)/).forEach(function (part, i) {
          if (i % 2) {
            var w = document.createElement("span");
            w.className = "nowrap";
            addWords(w, part);
            p.appendChild(w);
          } else if (part) {
            addWords(p, part);
          }
        });
      });
      el.appendChild(p);
    });
    storyBox.appendChild(el);
    return el;
  });

  // Long passages are set smaller, so every line of every passage sits inside
  // the white of the circle of light: each line's corners are checked against it.
  var range = document.createRange();
  function fitsCircle(el, R) {
    var box = el.getBoundingClientRect();
    var k = box.width / el.offsetWidth || 1;   // undo any scale applied while scrolling
    var cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    range.selectNodeContents(el);
    var rects = range.getClientRects();
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (!r.width) continue;
      var dx = Math.max(Math.abs(r.left - cx), Math.abs(r.right - cx)) / k;
      var dy = Math.max(Math.abs(r.top - cy), Math.abs(r.bottom - cy)) / k;
      if (dx * dx + dy * dy > R * R) return false;
    }
    return true;
  }
  // Tries a few column widths; keeps a wide one that still allows (nearly) the largest text.
  function fitStory() {
    var lensW = storyBox.offsetWidth;
    if (!lensW) return;
    var R = lensW * 0.37;   // the clear white of the circle of light
    passages.forEach(function (el) {
      el.style.fontSize = "";
      el.style.width = "";
      var max = parseFloat(getComputedStyle(el).fontSize);
      var tries = [], top = 0;
      for (var w = 0.44; w <= 0.7; w += 0.04) {
        el.style.width = (w * lensW).toFixed(1) + "px";
        var size = max;
        el.style.fontSize = size.toFixed(2) + "px";
        while (!fitsCircle(el, R) && size > 11) {
          size *= 0.96;
          el.style.fontSize = size.toFixed(2) + "px";
        }
        tries.push({ size: size, width: w });
        top = Math.max(top, size);
      }
      // the widest column whose text is within 4% of the largest that fits
      var best = tries.filter(function (t) { return t.size >= top * 0.96; }).pop();
      el.style.width = (best.width * lensW).toFixed(1) + "px";
      el.style.fontSize = best.size.toFixed(2) + "px";
    });
  }
  fitStory();
  window.addEventListener("resize", fitStory);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitStory);

  // Only the kaleidoscope at first; the scroll prompt comes in below it.
  function startIntro() {
    document.body.classList.add("intro-ready");
  }

  // The oil-pastel cover (cover.js) opens the site; the intro starts once it
  // has been picked up and held to the eye.
  // Scrolling up from the bare lens puts it back down (cover:closing); the
  // prompt goes with it and comes back when it is picked up again.
  document.addEventListener("cover:opened", startIntro);
  document.addEventListener("cover:closing", function () { document.body.classList.remove("intro-ready"); });
  if (!(document.documentElement.classList.contains("cover-on") && document.getElementById("cover"))) startIntro();

  /* ---------- the kaleidoscope, backlit ---------- */

  var glass = Site.glass(FACETS.concat([ATELIER]), null);

  var k = new Kaleidoscope(document.getElementById("kaleido"), {
    palette: FACETS.map(function (f) { return Site.lensTone(f.color); }),
    segments: 8,
    count: 62,
    sizeScale: 1.12,
    sparkles: 0,
    alpha: 0.9,
    light: true,
    tiles: true,
    static: true,
    pointer: false
  });

  /* ---------- last stop: the four sectors (position set by each facet's `lens`) ---------- */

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
    // sized for the handwriting, whose capitals are small for its size
    var fs = Math.max(40, 16000 / lensPx) * scale;   // ~4% of the lens, never under ~16px
    var track = 0.12 * fs;                            // letter-spacing
    var cap = 0.55 * fs, lh = 1.2 * fs;
    var R1 = 262;                                     // first row: same band in every sector
    var gap = 14 + 0.3 * fs;                          // clearance kept from each divider
    arcSvg.innerHTML = "";
    var defs = document.createElementNS(NS, "defs");
    arcSvg.appendChild(defs);
    // lipstick on glass: smooth creamy strokes with soft drag streaks, colour
    // built up a little darker at the edges, a soft satin sheen, a faint shadow behind
    var u = fs / 50; // filter sizes follow the lettering
    // one look at rest (matte, satin) and a shiny one for the hovered name
    function lipstick(id, sh) {
      return (
      '<filter id="' + id + '" x="-6%" y="-25%" width="112%" height="150%" color-interpolation-filters="sRGB">' +
        // the stroke's edge: smooth, just slightly uneven
        '<feTurbulence type="fractalNoise" baseFrequency="' + (0.12 / u).toFixed(3) + '" numOctaves="1" seed="4" result="rough"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="rough" scale="' + (1.8 * u).toFixed(2) + '" xChannelSelector="R" yChannelSelector="G" result="ink"/>' +
        // drag streaks: the colour a little thinner in places (never gone)
        '<feTurbulence type="fractalNoise" baseFrequency="' + (0.5 / u).toFixed(3) + ' ' + (0.06 / u).toFixed(3) + '" numOctaves="2" seed="11" result="grain"/>' +
        '<feColorMatrix in="grain" type="matrix" values="0.32 0 0 0 0.74  0.32 0 0 0 0.74  0.32 0 0 0 0.74  0 0 0 0 1" result="tone"/>' +
        '<feBlend in="ink" in2="tone" mode="multiply" result="streaked"/>' +
        '<feComposite in="streaked" in2="ink" operator="in" result="body"/>' +
        '<feComposite in="body" in2="ink" operator="arithmetic" k1="0" k2="0.6" k3="0.4" k4="0" result="cream"/>' +
        // more colour piles up at the edge of each stroke
        '<feMorphology in="ink" operator="erode" radius="' + (1.1 * u).toFixed(2) + '" result="core"/>' +
        '<feGaussianBlur in="core" stdDeviation="' + (0.8 * u).toFixed(2) + '" result="coreSoft"/>' +
        '<feComposite in="ink" in2="coreSoft" operator="out" result="rim"/>' +
        '<feColorMatrix in="rim" type="matrix" values="0.62 0 0 0 0  0 0.62 0 0 0  0 0 0.62 0 0  0 0 0 0.7 0" result="rimDark"/>' +
        // a soft satin sheen (matte, not wet) along each stroke
        '<feGaussianBlur in="ink" stdDeviation="' + (1.4 * u).toFixed(2) + '" result="bump"/>' +
        '<feSpecularLighting in="bump" surfaceScale="' + (sh.scale * u).toFixed(2) + '" specularConstant="' + sh.c + '" specularExponent="' + sh.exp + '" lighting-color="#ffffff" result="spec">' +
          '<feDistantLight azimuth="225" elevation="42"/>' +
        '</feSpecularLighting>' +
        '<feComposite in="spec" in2="ink" operator="in" result="shine"/>' +
        '<feMerge result="lips"><feMergeNode in="cream"/><feMergeNode in="rimDark"/></feMerge>' +
        '<feComposite in="shine" in2="lips" operator="arithmetic" k1="0" k2="' + sh.k + '" k3="1" k4="0" result="lit"/>' +
        '<feComposite in="lit" in2="ink" operator="in" result="glossy"/>' +
        // it sits on the glass: a faint shadow just behind
        '<feGaussianBlur in="ink" stdDeviation="' + (1.3 * u).toFixed(2) + '" result="soft"/>' +
        '<feOffset in="soft" dx="' + (1 * u).toFixed(2) + '" dy="' + (1.6 * u).toFixed(2) + '" result="drop"/>' +
        '<feColorMatrix in="drop" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.06  0 0 0 0 0.05  0 0 0 0.22 0" result="shadow"/>' +
        '<feMerge><feMergeNode in="shadow"/><feMergeNode in="glossy"/></feMerge>' +
      '</filter>'
      );
    }
    defs.innerHTML =
      lipstick("pastel-glass", { scale: 3, c: 0.75, exp: 9, k: 0.22 }) +
      lipstick("lip-gloss", { scale: 6, c: 1.25, exp: 26, k: 0.95 });
    arcGroups = [];
    var worst = 0;

    FACETS.forEach(function (f, i) {
      var q = QUAD[f.lens];
      var rows = (f.lines || [f.short]).map(function (t) { return t.toUpperCase(); });
      var g = document.createElementNS(NS, "g");
      // each name in its facet's own colour, with its own outline colour
      g.setAttribute("class", "arc-name");
      g.style.setProperty("--c", f.lip || f.sig || f.ink || f.color); // the name's own colour (its lipstick), and...
      g.style.setProperty("--o", f.outline || "#36230c"); // ...its outline (dark)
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
  var scene = -1;
  var ticking = false;
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { return v * v * (3 - 2 * v); }

  function setInert(el, on) {
    if ("inert" in el) el.inert = on;
    el.style.pointerEvents = on ? "none" : "";
    if (el.tagName === "A") el.tabIndex = on ? -1 : 0;
    el.querySelectorAll("a").forEach(function (a) { a.tabIndex = on ? -1 : 0; });
  }

  // How much of something to show at scroll position p, peaking at `at`.
  function near(p, at, half) { return ease(clamp01(1 - Math.abs(p - at) / half)); }

  function onScroll() {
    ticking = false;
    // 0 = just the lens, then the story, then (STOPS) the facets
    var p = Math.max(0, Math.min(STOPS, window.scrollY / Math.max(1, window.innerHeight)));
    k.setTurn(p);

    cue.style.opacity = (1 - ease(clamp01(p / 0.4))).toFixed(3);
    // the circle of light the words sit on comes up with the first passage
    light.style.opacity = ease(clamp01((p - 0.15) / 0.6)).toFixed(3);
    // and is wider while the story is on it, so longer passages fit
    light.style.scale = (1 + 0.2 * (1 - ease(clamp01((p - (STOPS - 0.8)) / 0.6)))).toFixed(4);
    passages.forEach(function (el, i) {
      var v = near(p, i + 1, 0.62);
      el.style.opacity = v.toFixed(3);
      el.style.transform = reduce ? "" : "scale(" + (0.9 + 0.1 * v).toFixed(4) + ")";
      el.style.filter = reduce || v > 0.98 ? "" : "blur(" + ((1 - v) * 5).toFixed(2) + "px)";
    });
    var inn = ease(clamp01((p - (STOPS - 0.62)) / 0.62));
    // only the four sector borders on the last stop: the lens's own seams fade away
    k.seams = 1 - inn;
    pane.style.opacity = inn.toFixed(3);
    lastScene.forEach(function (el) {
      el.style.opacity = inn.toFixed(3);
      el.classList.toggle("is-on", inn > 0.01);
    });
    atelier.style.setProperty("--in", inn.toFixed(3));

    var next = Math.round(p);
    if (next !== scene) {
      scene = next;
      setInert(cue, scene !== 0);
      passages.forEach(function (el, i) { el.setAttribute("aria-hidden", scene === i + 1 ? "false" : "true"); });
      setInert(pane, scene !== STOPS);
      lastScene.forEach(function (el) { setInert(el, scene !== STOPS); });
      if (scene !== STOPS) setActive(-1);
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
      '<span class="cap-note">' + Site.esc(f.note) + "</span>" +
      '<span class="cap-areas">' + Site.esc(f.blurb) + "</span>"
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
    // the fashion lens is plain white: it just fades out with the scene
    if (i === "fashion") setTimeout(function () { window.location.href = href; }, 420);
    else k.burst(650).then(function () { window.location.href = href; });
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
    if (scene !== STOPS || leaving) return;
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
    if (e.metaKey || e.ctrlKey || e.altKey || scene !== STOPS) return;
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
