/*
 * Her Triplets (the fashion pages), built from content/fashion.js.
 *
 *   fashion/          every series as an archive inventory card, three to a
 *                     row, under its year: the series' details written in by
 *                     hand, and its looks in a polaroid that steps through
 *                     them (three seconds each). Hovering turns the polaroid
 *                     over: the series statement is written on its back. A
 *                     click opens the series.
 *   fashion/series/   one series (?s=<slug>): its inventory card, then the
 *                     three looks, each a polaroid holding a two-slide
 *                     carousel (the look on the figure, then the origami it
 *                     was folded from).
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
  var VIEWS = ["on the figure", "the origami"];

  function two(n) { return (n < 10 ? "0" : "") + n; }
  function img(s, k, kind) { return ROOT + "assets/fashion/" + s.slug + "-" + two(k) + (kind === "origami" ? "-origami" : "") + ".webp"; }
  function seriesHref(s) { return ROOT + "fashion/series/?s=" + encodeURIComponent(s.slug); }
  function cardId(s) { return "s-" + s.slug; }
  function quoted(s) { return "“" + esc(s.title) + "”"; }

  /* ---------- the inventory card (shared by both pages) ---------- */

  // Printed labels are set in type; everything filled in is in Keke's hand.
  function field(label, value, cls) {
    return '<span class="inv-cell' + (cls ? " " + cls : "") + '"><span class="inv-label">' + label + "</span>" +
      '<span class="inv-value">' + value + "</span></span>";
  }
  function invNo(s) { return two(SERIES.length - SERIES.indexOf(s)); } // the oldest series is N° 01
  function invHead(s) {
    return '<span class="inv-hole" aria-hidden="true"></span>' +
      '<span class="inv-top"><span class="inv-no"><span class="inv-label">Inventory N°</span><span class="inv-value">' + invNo(s) + "</span></span></span>";
  }
  function invTable(s, extra) {
    return '<span class="inv-table">' +
      '<span class="inv-row">' + field("Collection", esc(s.title) + (s.note ? ' <span class="inv-note">' + esc(s.note) + "</span>" : ""), "inv-grow") + "</span>" +
      '<span class="inv-row">' + field("Medium", esc(s.medium || "").toLowerCase(), "inv-grow") + "</span>" +
      '<span class="inv-row">' + field("Year", esc(s.year), "inv-grow") + field("Looks", String(s.looks.length), "inv-grow") + "</span>" +
      (extra || "") +
    "</span>";
  }

  /* ---------- overview: one card per series ---------- */

  // The back of the instant film: grey bands printed with small type, a black
  // middle that the statement is written on in white.
  var FILM_WARN = '<span class="film-warn"><i></i>Don’t put in mouth.</span>';
  var FILM_TOP = '<span class="film-top">' + new Array(5).join(FILM_WARN) + "</span>";
  var FILM_MARK = '<span class="film-mark"><b>her triplets</b><small>Keke Huang</small></span>';
  var FILM_FOOT = '<span class="film-foot">' + FILM_MARK + FILM_MARK + "</span>";

  function card(s, i) {
    var looks = s.looks.map(function (l, k) {
      return '<img class="card-look' + (k === 0 ? " is-on" : "") + '" src="' + img(s, k + 1) + '"' + DIMS +
        ' alt=""' + (k === 0 ? "" : ' loading="lazy"') + ">";
    }).join("");
    return (
      '<a class="series-card inv-card" data-card="' + cardId(s) + '" href="' + seriesHref(s) + '" style="--tilt:' + [-1.6, 1.2, -0.7][i % 3] + 'deg" data-reveal>' +
        invHead(s) +
        invTable(s) +
        '<span class="inv-ref">' +
          '<span class="polaroid" style="--ar:' + AR + '">' +
            '<span class="pol-flip">' +
              '<span class="pol-front">' +
                '<span class="pol-photo">' + looks + "</span>" +
                '<span class="pol-strip"><span class="card-look-no">look 01</span></span>' +
              "</span>" +
              '<span class="pol-back" aria-hidden="true">' + FILM_TOP +
                '<span class="pol-dark">' +
                  '<span class="pol-text">' +
                    (s.statement ? esc(s.statement) : "“" + esc(s.title) + "”, " + esc(s.year)) +
                  "</span>" +
                  '<span class="pol-cta">see the series →</span>' +
                "</span>" + FILM_FOOT +
              "</span>" +
            "</span>" +
          "</span>" +
          '<span class="inv-label inv-ref-label">Reference image</span>' +
        "</span>" +
        (s.statement ? '<span class="visually-hidden">' + esc(s.statement) + "</span>" : "") +
      "</a>"
    );
  }

  // The writing on a polaroid's back shrinks until it fits.
  function fitBacks(root) {
    root.querySelectorAll(".pol-dark").forEach(function (b) {
      var t = b.querySelector(".pol-text");
      t.style.fontSize = "";
      var size = parseFloat(getComputedStyle(t).fontSize), guard = 40;
      while (guard-- && b.scrollHeight > b.clientHeight + 1 && size > 9) {
        size -= 0.5;
        t.style.fontSize = size + "px";
      }
    });
  }

  function cycle(el, offset) {
    var imgs = el.querySelectorAll(".card-look");
    var no = el.querySelector(".card-look-no");
    var i = 0, paused = false;
    function show(n) {
      i = n % imgs.length;
      imgs.forEach(function (m, j) { m.classList.toggle("is-on", j === i); });
      if (no) no.textContent = "look " + two(i + 1);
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
          '<h2 class="year-title" id="year-' + esc(y) + '" data-reveal><span class="year-tape"><span class="stamp">' + esc(y) + "</span></span></h2>" +
          '<div class="series-grid">' + SERIES.filter(function (s) { return s.year === y; }).map(card).join("") + "</div>" +
        "</section>"
      );
    }).join("");
    el.querySelectorAll(".series-grid").forEach(function (g) {
      g.querySelectorAll(".series-card").forEach(function (c, k) { cycle(c, (k % 3) * (STEP_MS / 3)); });
    });
    fitHero();
    fitBacks(el);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitBacks(el); });
    var t = 0;
    global.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { fitBacks(el); }, 150); });
    returnTo(el);
  }

  // Coming back from a series page (fashion/#s-<slug>): scroll to that card.
  // The cards carry data-card, not an id, so the browser doesn't also focus
  // the link (which would flip its polaroid over).
  function returnTo(el) {
    var id = decodeURIComponent(global.location.hash.slice(1));
    var target = null;
    el.querySelectorAll("[data-card]").forEach(function (c) { if (c.getAttribute("data-card") === id) target = c; });
    if (!target) return;
    function go() {
      // centred if the card fits below the header, otherwise its top just under the header
      var header = document.getElementById("site-header");
      var top = (header ? header.offsetHeight : 0) + 16;
      var r = target.getBoundingClientRect();
      var room = global.innerHeight - top;
      var y = global.scrollY + r.top - top - Math.max(0, (room - r.height) / 2);
      global.scrollTo({ top: Math.max(0, y), behavior: "instant" });
    }
    go();
    // once fonts land the page above can shift a little; settle on the card again
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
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
      '<figure class="series-look polaroid" style="--tilt:' + [-1.4, 0.9, -0.5][(k - 1) % 3] + 'deg" data-reveal>' +
        '<div class="pol-photo">' +
        '<div class="look-slides">' +
          '<div class="look-slide"><img src="' + img(s, k) + '"' + DIMS +
            ' alt="' + name + ", on the figure: " + esc(l.figureAlt) + '"></div>' +
          '<div class="look-slide"><img src="' + img(s, k, "origami") + '"' + DIMS +
            ' loading="lazy" alt="' + name + ", the origami: " + esc(l.origamiAlt) + '"></div>' +
        "</div>" +
        "</div>" +
        '<button class="look-nav look-prev" type="button" aria-label="' + name + ': show the look on the figure" hidden>←</button>' +
        '<button class="look-nav look-next" type="button" aria-label="' + name + ': show the origami" hidden>→</button>' +
        '<figcaption class="pol-strip">' +
          '<span class="look-title">look ' + n + "</span>" +
          '<span class="look-view" aria-live="polite"></span>' +
          '<span class="look-dots"><button type="button" aria-label="' + name + ': on the figure" aria-current="true"></button>' +
          '<button type="button" aria-label="' + name + ': the origami"></button></span>' +
        "</figcaption>" +
      "</figure>"
    );
  }

  // the previous / next series, each on a small inventory card
  function neighbour(s, label, cls, tilt) {
    if (!s) return "<span></span>";
    return '<a class="inv-card series-step ' + cls + '" href="' + seriesHref(s) + '" style="--tilt:' + tilt + 'deg">' +
      '<span class="inv-hole" aria-hidden="true"></span>' +
      '<span class="inv-top"><span class="inv-label">' + label + "</span></span>" +
      '<span class="inv-table"><span class="inv-row">' + field("Collection", esc(s.title), "inv-grow") + "</span>" +
      '<span class="inv-row">' + field("Year", esc(s.year), "inv-grow") + field("Inventory N°", invNo(s), "inv-grow") + "</span></span>" +
    "</a>";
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
    // the brand at the top left goes back to this series' card on the overview
    var brand = document.querySelector(".series-brand");
    if (brand) brand.href = ROOT + "fashion/#" + cardId(s);
    document.title = "“" + s.title + "”, " + s.year + " | Her Triplets | Keke Huang";
    el.innerHTML =
      '<div class="inv-card inv-wide" data-reveal>' +
        '<h1 class="visually-hidden">' + quoted(s) + ", " + esc(s.year) + "</h1>" +
        invHead(s) +
        invTable(s, s.statement ? '<span class="inv-row">' + field("Notes", esc(s.statement), "inv-grow inv-notes") + "</span>" : "") +
      "</div>" +
      '<div class="series-row" style="--ar:' + AR + '">' + s.looks.map(function (l, k) { return look(s, l, k + 1); }).join("") + "</div>" +
      '<nav class="series-steps" aria-label="Other series">' +
        neighbour(SERIES[i - 1], "← Previous series", "is-prev", -1.2) +
        neighbour(SERIES[i + 1], "Next series →", "is-next", 1) +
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

  global.Atelier = { renderGrid: renderGrid, renderSeries: renderSeries };
})(window);
