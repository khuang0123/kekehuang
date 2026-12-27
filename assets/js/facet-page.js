/* Renders a facet page from window.SiteContent[facetId]. */
(function () {
  "use strict";

  var esc = Site.esc, rich = Site.rich, ROOT = Site.ROOT;
  var id = document.body.getAttribute("data-facet");
  var facet = Site.facetById(id);
  var data = (window.SiteContent || {})[id] || {};
  var root = document.getElementById("facet-root");
  Site.setAccent(facet.color);
  Site.glass([{ id: id, color: facet.color }], id);

  Site.renderHeader(id);
  Site.renderFooter();

  var P = window.PROFILE;
  var live = facet.status === "live" && data.experience;

  function eyebrow(text) {
    return '<p class="eyebrow">' + esc(text) + "</p>";
  }

  function sectionLabel(text) {
    return '<p class="section-label">' + esc(text) + "</p>";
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

  // The toolkit, drawn as a toolbox: a handle, a lid with "toolkit" in her handwriting, and one tray per skill group
  function toolbox() {
    if (!data.skills || !data.skills.length) return "";
    return (
      '<aside class="toolbox" aria-label="Toolkit">' +
      '<span class="toolbox-handle" aria-hidden="true"></span>' +
      '<div class="toolbox-lid"><h2 class="toolbox-title">toolkit</h2><span class="latch" aria-hidden="true"></span><span class="latch" aria-hidden="true"></span></div>' +
      '<div class="toolbox-trays">' +
      data.skills.map(function (sk) {
        return (
          '<div class="tray"><h3 class="tray-label">' + esc(sk.group) + "</h3>" +
          '<ul class="tools">' + sk.items.map(function (it) { return '<li class="tool">' + esc(it) + "</li>"; }).join("") + "</ul></div>"
        );
      }).join("") +
      "</div></aside>"
    );
  }

  function hero(extra, aside) {
    return (
      '<section class="hero hero-story">' +
      '<div class="hero-copy" data-reveal>' +
      eyebrow(facet.label) +
      "<h1>" + rich(facet.note || data.headline || facet.label) + "</h1>" +
      (aside ? '<div class="hero-row"><div class="hero-main">' + extra + "</div>" + aside + "</div>" : extra) +
      "</div>" +
      "</section>"
    );
  }

  function explore() {
    var others = FACETS.filter(function (f) { return f.id !== id; });
    var cards = others.map(function (f) {
      return (
        '<a class="explore-card" href="' + ROOT + f.id + '/" style="--c:' + f.color + ";--dot:" + Site.glow(f.color) + '">' +
        '<span class="explore-dot" aria-hidden="true"></span>' +
        '<span class="explore-title">' + esc(f.label) + "</span>" +
        '<span class="explore-meta">' + (f.status === "live" ? "Explore →" : "Coming soon") + "</span>" +
        "</a>"
      );
    }).join("");
    cards +=
      '<a class="explore-card explore-atelier" href="' + ROOT + 'fashion/" style="--c:' + ATELIER.color + '">' +
      '<span class="explore-dot" aria-hidden="true"></span>' +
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
      '<div class="hero-actions">' + contactButtons() + "</div>",
      toolbox()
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


    if (data.pillars && data.pillars.length) {
      html +=
        '<section class="section">' +
        sectionLabel("Strengths") +
        '<h2 class="section-title" data-reveal>' + rich(data.pillarsTitle || "What I bring") + "</h2>" +
        '<div class="pillars">' +
        data.pillars.map(function (p, i) {
          return (
            '<article class="pillar" data-reveal style="--d:' + i * 60 + 'ms">' +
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
      sectionLabel("Experience") +
      '<h2 class="section-title" data-reveal>Where I\'ve <em>made an impact</em></h2>' +
      '<ol class="timeline">' +
      data.experience.map(function (job) {
        var roles = job.roles.map(function (r) {
          return '<li><span class="role-title">' + esc(r.title) + '</span><span class="role-dates">' + esc(r.dates) + "</span></li>";
        }).join("");
        var focus = (job.focus || []).map(function (f) { return '<li class="chip">' + esc(f) + "</li>"; }).join("");
        var bullets = job.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
        var cases = (job.projects || []).map(function (c) {
          return (
            '<article class="case">' +
            '<h4 class="case-title">' + esc(c.title) + "</h4>" +
            (c.tools ? '<p class="case-tools">' + esc(c.tools) + "</p>" : "") +
            '<ul class="job-bullets">' + c.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" +
            "</article>"
          );
        }).join("");
        return (
          '<li class="job" data-reveal>' +
          '<div class="job-meta">' +
          '<h3 class="job-company">' + esc(job.company) + "</h3>" +
          (job.descriptor ? '<p class="job-desc">' + esc(job.descriptor) + "</p>" : "") +
          '<ul class="job-roles">' + roles + "</ul>" +
          '<p class="job-loc">' + esc(job.location) + "</p>" +
          (focus ? '<ul class="chips" aria-label="Focus areas">' + focus + "</ul>" : "") +
          "</div>" +
          '<div class="job-body">' +
          '<ul class="job-bullets">' + bullets + "</ul>" +
          (cases ? '<p class="case-label">Selected cases</p><div class="cases">' + cases + "</div>" : "") +
          "</div>" +
          "</li>"
        );
      }).join("") +
      "</ol></section>";

    if (data.projects && data.projects.length) {
      html +=
        '<section class="section">' +
        sectionLabel(data.projectsLabel || "Projects") +
        '<h2 class="section-title" data-reveal>' + rich(data.projectsTitle || "Built *on my own time*") + "</h2>" +
        '<ol class="timeline">' +
        data.projects.map(function (pr) {
          var tools = (pr.tools || []).map(function (t) { return '<li class="chip">' + esc(t) + "</li>"; }).join("");
          return (
            '<li class="job project" data-reveal>' +
            '<div class="job-meta">' +
            '<h3 class="job-company">' + esc(pr.title) + "</h3>" +
            (pr.context ? '<p class="job-desc">' + esc(pr.context) + "</p>" : "") +
            '<ul class="job-roles"><li><span class="role-dates">' + esc(pr.dates) + "</span></li></ul>" +
            (tools ? '<ul class="chips" aria-label="Tools">' + tools + "</ul>" : "") +
            "</div>" +
            '<ul class="job-bullets">' + pr.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" +
            "</li>"
          );
        }).join("") +
        "</ol></section>";
    }

    // Education comes last: school (with its logo), degree, and the coursework relevant to this facet
    html +=
      '<section class="section">' +
      sectionLabel("Education") +
      '<div class="edu-grid">' +
      (data.education || []).map(function (e) {
        var courses = (e.courses || []).map(function (c) { return '<li class="chip">' + esc(c) + "</li>"; }).join("");
        return (
          '<article class="edu" data-reveal>' +
          (e.logo ? '<img class="edu-logo" src="' + ROOT + esc(e.logo) + '" alt="' + esc(e.school) + ' logo" width="64" height="64" loading="lazy">' : "") +
          '<div class="edu-text">' +
          "<h3>" + esc(e.school) + "</h3>" +
          '<p class="edu-degree">' + esc(e.degree) + "</p>" +
          '<p class="edu-meta">' + esc(e.dates) + " · " + esc(e.location) + "</p>" +
          (courses ? '<p class="edu-courses-label">Relevant coursework</p><ul class="chips">' + courses + "</ul>" : "") +
          "</div>" +
          "</article>"
        );
      }).join("") +
      "</div></section>";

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
        '<a class="btn btn-solid" href="' + ROOT + 'marketing/">See Growth Marketing →</a>' +
        '<a class="btn btn-ghost" href="mailto:' + esc(P.email) + '">Get in touch</a>' +
        "</div>"
      ) + explore()
    );
  }

  root.innerHTML = live ? renderLive() : renderSoon();

  // Wider screens: keep each handwritten headline on one line, shrinking a long one just enough to fit.
  var wide = window.matchMedia("(min-width: 900px)");
  function fitOne(h) {
    h.style.fontSize = "";
    h.style.whiteSpace = "";
    if (!wide.matches) return;
    var size = parseFloat(getComputedStyle(h).fontSize);
    var need = h.scrollWidth, room = h.clientWidth;
    if (need <= room) return;
    var fit = Math.floor(size * room / need * 0.98);
    if (fit < 26) { h.style.whiteSpace = "normal"; return; } // too long even small: let it wrap
    h.style.fontSize = fit + "px";
  }
  function fitHeadline() {
    root.querySelectorAll(".hero-story h1, .section-title, .cta h2").forEach(fitOne);
  }
  fitHeadline();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeadline);
  window.addEventListener("resize", fitHeadline);
  document.title = (data.pageTitle || facet.label) + " | " + P.name;

  Site.reveal();
})();
