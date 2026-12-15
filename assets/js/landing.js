/* Landing page: kaleidoscope + facet chooser. */
(function () {
  "use strict";

  var esc = Site.esc;
  var grid = document.getElementById("facet-grid");
  var canvas = document.getElementById("kaleido");

  grid.innerHTML = FACETS.map(function (f, i) {
    var badge = f.status === "live"
      ? '<span class="facet-status is-live">Live</span>'
      : '<span class="facet-status">Coming soon</span>';
    return (
      '<a class="facet-card" href="' + f.id + '/" data-index="' + i + '" style="--accent:' + f.color + '">' +
      '<span class="facet-top"><span class="facet-num">' + esc(f.num) + "</span>" + badge + "</span>" +
      '<span class="facet-title">' + esc(f.label) + "</span>" +
      '<span class="facet-desc">' + esc(f.blurb) + "</span>" +
      '<span class="facet-arrow" aria-hidden="true">Explore →</span>' +
      "</a>"
    );
  }).join("");

  var k = new Kaleidoscope(canvas, {
    palette: FACETS.map(function (f) { return f.color; }),
    segments: 16,
    count: 60,
    sizeScale: 0.72,
    sparkles: 10,
    background: "#0b0a10",
    alpha: 0.5
  });

  var leaving = false;
  function go(href, index) {
    if (leaving) return;
    leaving = true;
    if (index != null) k.setFocus(index);
    document.body.classList.add("is-leaving");
    k.burst(700).then(function () { window.location.href = href; });
  }

  var cards = grid.querySelectorAll(".facet-card");
  cards.forEach(function (card) {
    var i = +card.getAttribute("data-index");
    card.addEventListener("pointerenter", function () { if (!leaving) k.setFocus(i); });
    card.addEventListener("focus", function () { if (!leaving) k.setFocus(i); });
    card.addEventListener("pointerleave", function () { if (!leaving) k.setFocus(-1); });
    card.addEventListener("blur", function () { if (!leaving) k.setFocus(-1); });
    card.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      go(card.getAttribute("href"), i);
    });
  });

  var atelier = document.getElementById("atelier-link");
  atelier.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(atelier.getAttribute("href"), null);
  });

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= FACETS.length) go(FACETS[n - 1].id + "/", n - 1);
  });

  // Coming back via the browser's back button shouldn't leave the page mid-transition.
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) { leaving = false; document.body.classList.remove("is-leaving"); location.reload(); }
  });
})();
