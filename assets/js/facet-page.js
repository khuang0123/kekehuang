/* Renders a facet page from window.SiteContent[facetId]. */
(function () {
  "use strict";

  var esc = Site.esc, rich = Site.rich, ROOT = Site.ROOT;
  var id = document.body.getAttribute("data-facet");
  var facet = Site.facetById(id);
  var data = (window.SiteContent || {})[id] || {};
  var root = document.getElementById("facet-root");
  var mix = Kaleidoscope.mix;

  document.body.style.setProperty("--accent", facet.color);
  document.body.style.setProperty("--accent-ink", mix(facet.color, "#16141b", 0.38));
  document.body.style.setProperty("--accent-soft", mix(facet.color, "#f8f5ef", 0.86));

  Site.renderHeader(id);
  Site.renderFooter();

  var P = window.PROFILE;
  var live = facet.status === "live" && data.experience;

  function eyebrow(text) {
    return '<p class="eyebrow">Facet ' + esc(facet.num) + " · " + esc(text) + "</p>";
  }

  function sectionLabel(num, text) {
    return '<p class="section-label"><span>' + num + "</span>" + esc(text) + "</p>";
  }

  function contactButtons() {
    var html =
      '<a class="btn btn-solid" href="mailto:' + esc(P.email) + '">Get in touch</a>' +
      '<a class="btn btn-ghost" href="' + esc(P.linkedin) + '" target="_blank" rel="noopener">LinkedIn ↗</a>';
    if (data.resume) {
      html += '<a class="btn btn-ghost" href="' + esc(data.resume) + '" target="_blank" rel="noopener">Résumé (PDF) ↓</a>';
    }
    return html;
  }

  function hero(extra) {
    return (
      '<section class="hero">' +
      '<div class="hero-copy" data-reveal>' +
      eyebrow(facet.label) +
      "<h1>" + rich(data.headline || facet.label) + "</h1>" +
      extra +
      "</div>" +
      '<div class="hero-disc" data-reveal><canvas id="hero-kaleido" aria-hidden="true"></canvas></div>' +
      "</section>"
    );
  }

  function explore() {
    var others = FACETS.filter(function (f) { return f.id !== id; });
    var cards = others.map(function (f) {
      return (
        '<a class="explore-card" href="' + ROOT + f.id + '/" style="--c:' + f.color + '">' +
        '<span class="explore-num">' + esc(f.num) + "</span>" +
        '<span class="explore-title">' + esc(f.label) + "</span>" +
        '<span class="explore-meta">' + (f.status === "live" ? "Explore →" : "Coming soon") + "</span>" +
        "</a>"
      );
    }).join("");
    cards +=
      '<a class="explore-card explore-atelier" href="' + ROOT + 'fashion/" style="--c:' + ATELIER.color + '">' +
      '<span class="explore-num">✦</span>' +
      '<span class="explore-title">Fashion Design</span>' +
      '<span class="explore-meta">The atelier →</span>' +
      "</a>";
    return (
      '<section class="section explore">' +
      '<h2 class="section-title" data-reveal>Turn the <em>kaleidoscope</em></h2>' +
      '<div class="explore-grid" data-reveal>' + cards + "</div>" +
      "</section>"
    );
  }

  function renderLive() {
    var html = hero(
      '<p class="hero-summary">' + esc(data.summary) + "</p>" +
      '<div class="hero-actions">' + contactButtons() + "</div>"
    );

    if (data.stats && data.stats.length) {
      html +=
        '<section class="stats" aria-label="Highlights">' +
        data.stats.map(function (s) {
          return (
            '<div class="stat" data-reveal><span class="stat-value">' + esc(s.value) + "</span>" +
            '<span class="stat-label">' + esc(s.label) + "</span></div>"
          );
        }).join("") +
        "</section>";
    }

    var n = 1;
    function num() { return ("0" + n++).slice(-2); }

    if (data.pillars && data.pillars.length) {
      html +=
        '<section class="section">' +
        sectionLabel(num(), "Strengths") +
        '<h2 class="section-title" data-reveal>' + rich(data.pillarsTitle || "What I bring") + "</h2>" +
        '<div class="pillars">' +
        data.pillars.map(function (p, i) {
          return (
            '<article class="pillar" data-reveal style="--d:' + i * 60 + 'ms">' +
            '<span class="pillar-num">' + ("0" + (i + 1)).slice(-2) + "</span>" +
            "<h3>" + esc(p.title) + "</h3>" +
            "<p>" + esc(p.text) + "</p>" +
            (p.proof ? '<p class="pillar-proof">' + esc(p.proof) + "</p>" : "") +
            "</article>"
          );
        }).join("") +
        "</div></section>";
    }

    html +=
      '<section class="section">' +
      sectionLabel(num(), "Experience") +
      '<h2 class="section-title" data-reveal>Where I\'ve <em>made an impact</em></h2>' +
      '<ol class="timeline">' +
      data.experience.map(function (job) {
        var roles = job.roles.map(function (r) {
          return '<li><span class="role-title">' + esc(r.title) + '</span><span class="role-dates">' + esc(r.dates) + "</span></li>";
        }).join("");
        var focus = (job.focus || []).map(function (f) { return '<li class="chip">' + esc(f) + "</li>"; }).join("");
        var bullets = job.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
        return (
          '<li class="job" data-reveal>' +
          '<div class="job-meta">' +
          '<h3 class="job-company">' + esc(job.company) + "</h3>" +
          (job.descriptor ? '<p class="job-desc">' + esc(job.descriptor) + "</p>" : "") +
          '<ul class="job-roles">' + roles + "</ul>" +
          '<p class="job-loc">' + esc(job.location) + "</p>" +
          (focus ? '<ul class="chips" aria-label="Focus areas">' + focus + "</ul>" : "") +
          "</div>" +
          '<ul class="job-bullets">' + bullets + "</ul>" +
          "</li>"
        );
      }).join("") +
      "</ol></section>";

    html +=
      '<section class="section split">' +
      '<div data-reveal>' +
      sectionLabel(num(), "Education") +
      (data.education || []).map(function (e) {
        return (
          '<article class="edu">' +
          '<h3>' + esc(e.school) + "</h3>" +
          '<p class="edu-degree">' + esc(e.degree) + "</p>" +
          '<p class="edu-meta">' + esc(e.dates) + " · " + esc(e.location) + "</p>" +
          (e.detail ? '<p class="edu-detail">' + esc(e.detail) + "</p>" : "") +
          "</article>"
        );
      }).join("") +
      "</div>" +
      '<div data-reveal>' +
      sectionLabel(num(), "Toolkit") +
      (data.skills || []).map(function (s) {
        return (
          '<div class="skill-group"><h3>' + esc(s.group) + "</h3>" +
          '<ul class="chips">' + s.items.map(function (it) { return '<li class="chip">' + esc(it) + "</li>"; }).join("") + "</ul></div>"
        );
      }).join("") +
      "</div>" +
      "</section>";

    if (data.cta) {
      html +=
        '<section class="cta" data-reveal>' +
        '<h2>' + rich(data.cta.title) + "</h2>" +
        "<p>" + esc(data.cta.text) + "</p>" +
        '<div class="hero-actions">' + contactButtons() + "</div>" +
        "</section>";
    }

    html += explore();
    return html;
  }

  function renderSoon() {
    return (
      hero(
        '<p class="hero-summary">' + esc(data.teaser || "") + "</p>" +
        '<p class="soon-badge"><span class="pulse" aria-hidden="true"></span>This facet is still being cut and polished.</p>' +
        '<div class="hero-actions">' +
        '<a class="btn btn-solid" href="' + ROOT + 'marketing/">See Marketing &amp; Growth →</a>' +
        '<a class="btn btn-ghost" href="mailto:' + esc(P.email) + '">Get in touch</a>' +
        "</div>"
      ) + explore()
    );
  }

  root.innerHTML = live ? renderLive() : renderSoon();
  document.title = (data.pageTitle || facet.label) + " | " + P.name;

  Site.disc(document.getElementById("hero-kaleido"), facet.color);
  Site.reveal();
})();
