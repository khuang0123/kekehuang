/*
 * Atelier: each look is a small two-slide carousel, the look on the figure
 * first, then the origami it was folded from. Swipe (touch or trackpad),
 * click the arrows or the dots, or click the picture to flip to the other one.
 */
(function () {
  "use strict";

  var VIEWS = ["On the figure", "The origami"];

  document.querySelectorAll(".series-look").forEach(function (fig) {
    var track = fig.querySelector(".look-slides");
    var slides = track.querySelectorAll(".look-slide");
    var dots = fig.querySelectorAll(".look-dots button");
    var prev = fig.querySelector(".look-prev");
    var next = fig.querySelector(".look-next");
    var view = fig.querySelector(".look-view");
    var current = 0;

    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
    }

    function update() {
      var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i === current && view.textContent) return;
      current = i;
      dots.forEach(function (d, j) {
        if (j === i) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
      prev.hidden = i === 0;
      next.hidden = i === slides.length - 1;
      view.textContent = VIEWS[i] || "";
      fig.classList.toggle("on-origami", i === 1);
    }

    track.addEventListener("scroll", function () { requestAnimationFrame(update); }, { passive: true });
    dots.forEach(function (d, j) { d.addEventListener("click", function () { go(j); }); });
    prev.addEventListener("click", function () { go(current - 1); });
    next.addEventListener("click", function () { go(current + 1); });
    // a click on the picture flips to the other side (a swipe isn't a click)
    track.addEventListener("click", function () { go(current === 0 ? 1 : 0); });
    window.addEventListener("resize", function () { track.scrollLeft = current * track.clientWidth; });

    view.textContent = "";
    update();
  });
})();
