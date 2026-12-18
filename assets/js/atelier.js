/*
 * Her Triplets (the fashion pages), built from content/fashion.js.
 *
 *   fashion/          every series as an overview card, three to a row, under
 *                     its year. Each card's panel steps through the series'
 *                     three looks (three seconds each); hovering shows the
 *                     series statement (if it has one), and a click opens the
 *                     series.
 *   fashion/series/   one series (?s=<slug>): its wall label, then the three
 *                     looks, each a two-slide carousel (the look on the
 *                     figure, then the origami it was folded from).
 */
(function (global) {
  "use strict";

  var ROOT = document.body.getAttribute("data-root") || "./";
  var SERIES = global.HER_TRIPLETS || [];
  var esc = global.Site.esc;
  var reduceMotion = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STEP_MS = 3000;
  // Every image is framed on one canvas by tools/frame_fashion.py, so the
  // sketched model stands in the same place, at the same size, in every look.
  var FRAME = [1025, 1830];
  var DIMS = ' width="' + FRAME[0] + '" height="' + FRAME[1] + '"';
  var AR = (FRAME[0] / FRAME[1]).toFixed(4);
  var VIEWS = ["On the figure", "The origami"];

  function two(n) { return (n < 10 ? "0" : "") + n; }
  function img(s, k, kind) { return ROOT + "assets/fashion/" + s.slug + "-" + two(k) + (kind === "origami" ? "-origami" : "") + ".webp"; }
  function seriesHref(s) { return ROOT + "fashion/series/?s=" + encodeURIComponent(s.slug); }
  function quoted(s) { return "“" + esc(s.title) + "”"; }

  /* ---------- overview: one card per series ---------- */

  function card(s, i) {
    var looks = s.looks.map(function (l, k) {
      return '<img class="card-look' + (k === 0 ? " is-on" : "") + '" src="' + img(s, k + 1) + '"' + DIMS +
        ' alt=""' + (k === 0 ? "" : ' loading="lazy"') + ">";
    }).join("");
    var ticks = s.looks.map(function (_, k) { return "<i" + (k === 0 ? ' class="is-on"' : "") + "></i>"; }).join("");
    return (
      '<a class="series-card" href="' + seriesHref(s) + '" data-reveal>' +
        '<span class="card-head"><span class="card-title">' + quoted(s) + "</span>" +
          (s.note ? '<span class="card-note">' + esc(s.note) + "</span>" : "") + "</span>" +
        '<span class="card-panel">' +
          looks +
          '<span class="card-ticks" aria-hidden="true">' + ticks + "</span>" +
          '<span class="card-hover">' +
            (s.statement ? '<span class="card-statement">' + esc(s.statement) + "</span>" : "") +
            '<span class="card-cta" aria-hidden="true">View the series →</span>' +
          "</span>" +
        "</span>" +
      "</a>"
    );
  }

  function cycle(el, offset) {
    var imgs = el.querySelectorAll(".card-look");
    var ticks = el.querySelectorAll(".card-ticks i");
    var i = 0, paused = false;
    function show(n) {
      i = n % imgs.length;
      imgs.forEach(function (m, j) { m.classList.toggle("is-on", j === i); });
      ticks.forEach(function (t, j) { t.classList.toggle("is-on", j === i); });
    }
    if (reduceMotion || imgs.length < 2) return;
    ["pointerenter", "focusin"].forEach(function (e) { el.addEventListener(e, function () { paused = true; }); });
    ["pointerleave", "focusout"].forEach(function (e) { el.addEventListener(e, function () { paused = false; }); });
    // cards are staggered so the row doesn't change in lockstep
    setTimeout(function () {
      setInterval(function () { if (!paused) show(i + 1); }, STEP_MS);
    }, offset);
  }

  // Series grouped by year, newest year first (within a year, in list order).
  function renderGrid(el) {
    var years = [];
    SERIES.forEach(function (s) { if (years.indexOf(s.year) < 0) years.push(s.year); });
    years.sort(function (a, b) { return b.localeCompare(a, undefined, { numeric: true }); });
    el.innerHTML = years.map(function (y) {
      return (
        '<section class="year-group" aria-labelledby="year-' + esc(y) + '">' +
          '<h2 class="year-title" id="year-' + esc(y) + '" data-reveal>' + esc(y) + "</h2>" +
          '<div class="series-grid">' + SERIES.filter(function (s) { return s.year === y; }).map(card).join("") + "</div>" +
        "</section>"
      );
    }).join("");
    el.querySelectorAll(".series-grid").forEach(function (g) {
      g.querySelectorAll(".series-card").forEach(function (c, k) { cycle(c, (k % 3) * (STEP_MS / 3)); });
    });
    fitHero();
  }

  // The brand block fills the first screen (below the sticky header).
  function fitHero() {
    var header = document.getElementById("site-header");
    function set() { document.documentElement.style.setProperty("--header-h", (header ? header.offsetHeight : 0) + "px"); }
    set();
    global.addEventListener("resize", set);
  }

  /* ---------- one series ---------- */

  function look(s, l, k) {
    var n = two(k), name = esc(s.title) + ", look " + n;
    return (
      '<figure class="series-look" data-reveal>' +
        '<div class="look-slides">' +
          '<div class="look-slide"><img src="' + img(s, k) + '"' + DIMS +
            ' alt="' + name + ", on the figure: " + esc(l.figureAlt) + '"></div>' +
          '<div class="look-slide"><img src="' + img(s, k, "origami") + '"' + DIMS +
            ' loading="lazy" alt="' + name + ", the origami: " + esc(l.origamiAlt) + '"></div>' +
        "</div>" +
        '<button class="look-nav look-prev" type="button" aria-label="' + name + ': show the look on the figure" hidden>←</button>' +
        '<button class="look-nav look-next" type="button" aria-label="' + name + ': show the origami" hidden>→</button>' +
        "<figcaption>" +
          '<span class="look-title">Look ' + n + "</span>" +
          '<span class="look-view" aria-live="polite"></span>' +
          '<span class="look-dots"><button type="button" aria-label="' + name + ': on the figure" aria-current="true"></button>' +
          '<button type="button" aria-label="' + name + ': the origami"></button></span>' +
        "</figcaption>" +
      "</figure>"
    );
  }

  function neighbour(s, label, cls) {
    return s ? '<a class="series-step ' + cls + '" href="' + seriesHref(s) + '"><span>' + label + "</span>" + quoted(s) + "</a>" : "<span></span>";
  }

  function renderSeries(el) {
    var slug = new URLSearchParams(global.location.search).get("s");
    var i = -1;
    SERIES.forEach(function (s, j) { if (s.slug === slug) i = j; });
    if (i < 0) {
      el.innerHTML =
        '<div class="wall-label"><h1 class="series-title">Series not found</h1>' +
        '<p class="wall-statement">That series isn’t here. <a href="' + ROOT + 'fashion/">See all of Her Triplets →</a></p></div>';
      return;
    }
    var s = SERIES[i];
    document.title = "“" + s.title + "”, " + s.year + " | Her Triplets | Keke Huang";
    el.innerHTML =
      '<div class="wall-label" data-reveal>' +
        '<h1 class="series-title">' + quoted(s) + "</h1>" +
        (s.note ? '<p class="series-note">' + esc(s.note) + "</p>" : "") +
        '<p class="wall-meta"><span>' + esc(s.year) + "</span><span>" + esc(s.medium) + "</span></p>" +
        (s.statement ? '<hr class="wall-rule"><p class="wall-statement">' + esc(s.statement) + "</p>" : "") +
      "</div>" +
      '<div class="series-row" style="--ar:' + AR + '">' + s.looks.map(function (l, k) { return look(s, l, k + 1); }).join("") + "</div>" +
      '<nav class="series-steps" aria-label="Other series">' +
        neighbour(SERIES[i - 1], "← Previous series", "is-prev") +
        neighbour(SERIES[i + 1], "Next series →", "is-next") +
      "</nav>";
    el.querySelectorAll(".series-look").forEach(carousel);
  }

  /* ---------- the look / origami carousel ---------- */

  function carousel(fig) {
    var track = fig.querySelector(".look-slides");
    var slides = track.querySelectorAll(".look-slide");
    var dots = fig.querySelectorAll(".look-dots button");
    var prev = fig.querySelector(".look-prev");
    var next = fig.querySelector(".look-next");
    var view = fig.querySelector(".look-view");
    var current = -1;

    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
    }
    function update() {
      var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i === current) return;
      current = i;
      dots.forEach(function (d, j) {
        if (j === i) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
      prev.hidden = i === 0;
      next.hidden = i === slides.length - 1;
      view.textContent = VIEWS[i] || "";
    }

    track.addEventListener("scroll", function () { requestAnimationFrame(update); }, { passive: true });
    dots.forEach(function (d, j) { d.addEventListener("click", function () { go(j); }); });
    prev.addEventListener("click", function () { go(current - 1); });
    next.addEventListener("click", function () { go(current + 1); });
    // a click on the picture flips to the other side (a swipe isn't a click)
    track.addEventListener("click", function () { go(current === 0 ? 1 : 0); });
    global.addEventListener("resize", function () { track.scrollLeft = current * track.clientWidth; });
    update();
  }

  /* ---------- "Back to work": the four career facets ---------- */

  function renderExplore(el) {
    el.innerHTML = global.FACETS.map(function (f) {
      return '<a class="explore-card" href="' + ROOT + f.id + '/" style="--c:' + f.color + ";--dot:" + global.Site.glow(f.color) + '">' +
        '<span class="explore-dot" aria-hidden="true"></span>' +
        '<span class="explore-title">' + esc(f.label) + "</span>" +
        '<span class="explore-meta">' + (f.status === "live" ? "Explore →" : "Coming soon") + "</span></a>";
    }).join("");
  }

  global.Atelier = { renderGrid: renderGrid, renderSeries: renderSeries, renderExplore: renderExplore };
})(window);
