/* Renders a facet page from window.SiteContent[facetId]. */
(function () {
  "use strict";

  var esc = Site.esc, rich = Site.rich, ROOT = Site.ROOT;
  var id = document.body.getAttribute("data-facet");
  var facet = Site.facetById(id);
  var data = (window.SiteContent || {})[id] || {};
  var root = document.getElementById("facet-root");
  // White page: dark text, and only her handwriting (plus the current tab) in the facet's signature colour
  Site.setAccent("#ffffff");
  document.body.classList.add("paper");
  document.body.style.setProperty("--sig", facet.sig || facet.color);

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

  var GITHUB_ICON =
    '<svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';

  // A project starts as a card with its title and skills; hovering (or tapping, or focusing) opens it to the details
  function projectCard(title, tools, bullets, tag, link) {
    var chips = (tools || []).map(function (t) { return '<li class="chip">' + esc(t) + "</li>"; }).join("");
    return (
      '<article class="case" tabindex="0" aria-expanded="false">' +
      '<div class="case-head">' +
      "<" + tag + ' class="case-title">' + esc(title) + "</" + tag + ">" +
      (chips ? '<ul class="chips case-skills" aria-label="Skills">' + chips + "</ul>" : "") +
      (link ? '<a class="case-link" href="' + esc(link) + '" target="_blank" rel="noopener" aria-label="View on GitHub" title="View on GitHub">' + GITHUB_ICON + "</a>" : "") +
      '<span class="case-toggle" aria-hidden="true"></span>' +
      "</div>" +
      '<div class="case-more"><div class="case-more-inner">' +
      '<ul class="job-bullets">' + bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" +
      "</div></div>" +
      "</article>"
    );
  }

  // anchor id for a job or school, so its stop in the timeline strip can jump to it
  function anchorId(name) { return "at-" + String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  // The timeline strip: the same stops on every sector page, with this page's lit up
  function journey() {
    var stops = window.JOURNEY || [];
    if (!stops.length) return "";
    var onPage = {};
    (data.experience || []).forEach(function (j) { onPage[j.company] = true; });
    (data.education || []).forEach(function (e) { onPage[e.school] = true; });
    var lit = data.journey || null;
    return (
      '<nav class="journey" aria-label="My path so far"><ol>' +
      stops.map(function (s) {
        var on = lit ? lit.indexOf(s.match) !== -1 : !!onPage[s.match];
        var inner = '<span class="stop-dot" aria-hidden="true"></span>' +
          '<span class="stop-name">' + esc(s.label) + "</span>" +
          '<span class="stop-years">' + esc(s.years) + "</span>";
        // a lit stop that has its own entry on this page jumps to it (and grows while you read that entry)
        var target = on && onPage[s.match] ? anchorId(s.match) : "";
        var body = target ? '<a href="#' + target + '">' + inner + "</a>" : "<span>" + inner + "</span>";
        return '<li class="stop' + (on ? " is-on" : "") + '"' + (target ? ' data-anchor="' + target + '"' : "") + ">" + body + "</li>";
      }).join("") +
      // the last stop: what comes next (jumps to the closing call to action, or opens an email)
      '<li class="stop stop-next is-on"' + (data.cta ? ' data-anchor="next"' : "") + ">" +
      '<a href="' + (data.cta ? "#next" : "mailto:" + esc(P.email)) + '"><span class="stop-dot" aria-hidden="true"></span>' +
      '<span class="stop-name">What’s next?</span></a></li>' +
      "</ol></nav>"
    );
  }

  function hero(extra) {
    return (
      '<section class="hero hero-story">' +
      '<div class="hero-copy" data-reveal>' +
      eyebrow(facet.label) +
      "<h1>" + rich(facet.note || data.headline || facet.label) + "</h1>" +
      extra +
      "</div>" +
      "</section>"
    );
  }

  function renderLive() {
    var html = hero(
      '<p class="hero-summary">' + esc(data.summary) + "</p>" +
      '<div class="hero-actions">' + contactButtons() + "</div>"
    );

    if (data.stats && data.stats.length && !data.hideStats) {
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
        // one point on the timeline per role: when, then what
        var roles = job.roles.map(function (r) {
          // a role that hasn't started yet can show other dates until a given day (local time)
          var dates = r.dates;
          if (r.before && new Date() < new Date(r.before.until + "T00:00:00")) dates = r.before.dates;
          return '<li><span class="role-dates">' + esc(dates).replace(" &amp; ", " &amp;<br>") + '</span><span class="role-title">' + esc(r.title) + "</span></li>";
        }).join("");
        var focus = (job.focus || []).map(function (f) { return '<li class="chip">' + esc(f) + "</li>"; }).join("");
        var bullets = job.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
        var cases = (job.projects || []).map(function (c) {
          return projectCard(c.title, c.tools ? c.tools.split(" · ") : [], c.bullets, "h4");
        }).join("");
        return (
          '<li class="job" id="' + anchorId(job.company) + '" data-reveal>' +
          '<ul class="job-roles">' + roles + "</ul>" +
          '<div class="job-body">' +
          '<h3 class="job-company">' +
          (job.url ? '<a href="' + esc(job.url) + '" target="_blank" rel="noopener">' + esc(job.company) + "</a>" : esc(job.company)) +
          (job.location ? '<span class="job-loc">' + esc(job.location) + "</span>" : "") + "</h3>" +
          (job.subtitle ? '<p class="job-sub">' + esc(job.subtitle) + "</p>" : "") +
          (job.descriptor ? '<p class="job-desc">' + esc(job.descriptor) + "</p>" : "") +
          (focus ? '<ul class="chips" aria-label="Focus areas">' + focus + "</ul>" : "") +
          (bullets ? '<ul class="job-bullets">' + bullets + "</ul>" : "") +
          (job.note ? '<p class="job-note">' + esc(job.note) + "</p>" : "") +
          (cases ? (bullets ? '<p class="case-label">Selected cases</p>' : "") + '<div class="cases">' + cases + "</div>" : "") +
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
          return (
            '<li class="job project" data-reveal>' +
            '<ul class="job-roles"><li><span class="role-dates">' + esc(pr.dates) + "</span>" +
            (pr.context ? '<span class="role-title">' + esc(pr.context) + "</span>" : "") + "</li></ul>" +
            '<div class="job-body">' + projectCard(pr.title, pr.tools, pr.bullets, "h3", pr.link) + "</div>" +
            "</li>"
          );
        }).join("") +
        "</ol></section>";
    }

    if (data.skills && data.skills.length) {
      html +=
        '<section class="section">' +
        sectionLabel("Toolkit") +
        '<div class="skills-grid" data-reveal>' +
        data.skills.map(function (sk) {
          return (
            '<div class="skill-group"><h3>' + esc(sk.group) + "</h3>" +
            '<ul class="chips">' + sk.items.map(function (it) { return '<li class="chip">' + esc(it) + "</li>"; }).join("") + "</ul></div>"
          );
        }).join("") +
        "</div></section>";
    }

    // Education comes last: school (with its logo), degree, and the coursework relevant to this facet
    html +=
      '<section class="section">' +
      sectionLabel("Education") +
      '<div class="edu-grid">' +
      (data.education || []).map(function (e) {
        var courses = (e.courses || []).map(function (c) { return '<li class="chip">' + esc(c) + "</li>"; }).join("");
        return (
          '<article class="edu" id="' + anchorId(e.school) + '" data-reveal>' +
          (e.logo ? '<img class="edu-logo" src="' + ROOT + esc(e.logo) + '" alt="' + esc(e.school) + ' logo" width="64" height="64" loading="lazy">' : "") +
          '<div class="edu-text">' +
          "<h3>" + esc(e.school) + "</h3>" +
          '<p class="edu-degree">' + esc(e.degree) + "</p>" +
          '<p class="edu-meta">' + esc(e.dates) + "</p>" +
          (courses ? '<p class="edu-courses-label">Relevant coursework</p><ul class="chips">' + courses + "</ul>" : "") +
          "</div>" +
          "</article>"
        );
      }).join("") +
      "</div></section>";

    if (data.cta) {
      html +=
        '<section class="cta" id="next" data-reveal>' +
        '<h2>' + rich(data.cta.title) + "</h2>" +
        "<p>" + esc(data.cta.text) + "</p>" +
        '<div class="hero-actions">' + contactButtons() + "</div>" +
        "</section>";
    }

    return html;
  }

  function renderSoon() {
    return (
      hero(
        '<p class="hero-summary">' + esc(data.teaser || "") + "</p>" +
        '<p class="soon-badge"><span class="pulse" aria-hidden="true"></span>This facet is still being cut and polished.</p>' +
        '<div class="hero-actions">' +
        '<a class="btn btn-solid" href="' + ROOT + 'marketing/">See Product Growth &amp; MKT →</a>' +
        '<a class="btn btn-ghost" href="mailto:' + esc(P.email) + '">Get in touch</a>' +
        "</div>"
      )
    );
  }

  root.innerHTML = journey() + (live ? renderLive() : renderSoon());

  // The timeline strip stays under the header while you scroll; the entry you're reading grows on it.
  var strip = root.querySelector(".journey");
  var header = document.getElementById("site-header");
  function measure() {
    var de = document.documentElement.style;
    de.setProperty("--header-h", (header ? header.offsetHeight : 0) + "px");
    de.setProperty("--journey-h", (strip ? strip.offsetHeight : 0) + "px");
  }
  var entries = Array.prototype.slice.call(root.querySelectorAll(".job[id], .edu[id], .cta[id]"));
  var currentStop = null;
  function spy() {
    if (!strip) return;
    strip.classList.toggle("is-stuck", window.scrollY > 4);
    var top = strip.getBoundingClientRect().bottom;
    var line = top + (window.innerHeight - top) * 0.35; // a reading line a third of the way down what's visible
    var hit = null;
    entries.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (!hit && r.top <= line && r.bottom >= line) hit = el;
    });
    // at the very bottom the closing section counts even if it never reaches the line
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && root.querySelector(".cta[id]")) hit = root.querySelector(".cta[id]");
    var stop = hit ? strip.querySelector('[data-anchor="' + hit.id + '"]') : null;
    if (stop === currentStop) return;
    if (currentStop) currentStop.classList.remove("is-current");
    currentStop = stop;
    if (stop) {
      stop.classList.add("is-current");
      // phones: the strip scrolls sideways, so bring the current stop into view
      if (strip.scrollWidth > strip.clientWidth) {
        strip.scrollTo({ left: stop.offsetLeft - (strip.clientWidth - stop.offsetWidth) / 2, behavior: "smooth" });
      }
    }
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; spy(); });
  }
  measure();
  spy();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { measure(); spy(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); spy(); });

  root.querySelectorAll(".case").forEach(function (card) {
    function toggle() {
      var open = !card.classList.contains("is-open");
      card.classList.toggle("is-open", open);
      card.setAttribute("aria-expanded", open ? "true" : "false");
    }
    card.addEventListener("click", function (e) { if (!e.target.closest("a")) toggle(); });
    card.addEventListener("keydown", function (e) {
      if (e.target !== card) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
    // on hover screens the card opens while the pointer is over it and closes when it leaves
    // (only for a real mouse: a tap on a phone also reports the pointer leaving)
    card.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "mouse") return;
      card.classList.remove("is-open");
      card.setAttribute("aria-expanded", "false");
    });
    card.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "mouse") card.setAttribute("aria-expanded", "true");
    });
  });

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
