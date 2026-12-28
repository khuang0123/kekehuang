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

  var ENVELOPE_ICON = Site.icons.envelope, LINKEDIN_ICON = Site.icons.linkedin;

  function emailIcon() {
    return '<a class="icon-link" href="mailto:' + esc(P.email) + '" aria-label="Email Keke" title="Email">' + ENVELOPE_ICON + "</a>";
  }

  function contactButtons() {
    var html =
      emailIcon() +
      '<a class="icon-link" href="' + esc(P.linkedin) + '" target="_blank" rel="noopener" aria-label="Keke on LinkedIn (opens in a new tab)" title="LinkedIn">' + LINKEDIN_ICON + "</a>";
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
      '<svg class="case-border" aria-hidden="true" focusable="false"><path filter="url(#crayon)"/></svg>' +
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

  // Hand-drawn look for the strip: a pencil line that wobbles a little, and dots drawn as loose circles.
  // A seeded random keeps each drawing the same on every visit.
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function smooth(pts, closed) { // a curve through the points (Catmull-Rom as Bézier)
    var n = pts.length, d = "M" + pts[0][0].toFixed(2) + " " + pts[0][1].toFixed(2);
    for (var i = 0; i < (closed ? n : n - 1); i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (!closed) { if (i === 0) p0 = p1; if (i + 2 >= n) p3 = p2; }
      d += " C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(2) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(2) +
        " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(2) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(2) +
        " " + p2[0].toFixed(2) + " " + p2[1].toFixed(2);
    }
    return d;
  }
  function looseCircle(r, seed) { // a circle drawn in one stroke: slightly uneven, ends overlap a touch
    var rand = rng(seed), pts = [], start = rand() * Math.PI * 2, steps = 9;
    for (var i = 0; i <= steps; i++) {
      var a = start + (i / steps) * Math.PI * 2.18, k = 1 + (rand() - 0.5) * 0.3;
      pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k]);
    }
    return smooth(pts, false);
  }
  function handDot(seed) {
    return '<svg class="stop-dot" viewBox="-11 -11 22 22" width="22" height="22" aria-hidden="true">' +
      // three short strokes above the dot: it lights up when you reach that stop
      '<g class="rays">' + [-48, 0, 48].map(function (deg, k) {
        var r = rng(seed + 11 + k), a = (deg - 90 + (r() - 0.5) * 8) * Math.PI / 180, r0 = 10, r1 = 19 + r() * 3;
        return '<path d="M' + (Math.cos(a) * r0).toFixed(2) + " " + (Math.sin(a) * r0).toFixed(2) +
          " L" + (Math.cos(a) * r1).toFixed(2) + " " + (Math.sin(a) * r1).toFixed(2) + '"/>';
      }).join("") + "</g>" +
      '<path class="fill" d="' + looseCircle(5.4, seed) + '"/>' +
      '<path class="trace" d="' + looseCircle(5.6, seed + 3) + '"/></svg>'; // a second, lighter pass of the pencil
  }
  function pencil(x0, x1, y, seed) { // a wobbly line from x0 to x1
    var rand = rng(seed), pts = [], n = Math.max(2, Math.round((x1 - x0) / 38));
    for (var i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n + (i && i < n ? (rand() - 0.5) * 10 : 0), y + (rand() - 0.5) * 4.2]);
    return smooth(pts, false);
  }

  // The timeline strip: the same stops on every sector page, with this page's lit up
  function journey() {
    var stops = window.JOURNEY || [];
    if (!stops.length) return "";
    var onPage = {};
    (data.experience || []).forEach(function (j) { onPage[j.company] = true; });
    (data.education || []).forEach(function (e) { onPage[e.school] = true; });
    var lit = data.journey || null;
    return (
      '<nav class="journey" aria-label="My path so far">' +
      // crayon texture: roughen the stroke's edges, then let the paper's grain show through it
      '<svg class="crayon-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="crayon" filterUnits="userSpaceOnUse" x="-50" y="-50" width="5000" height="3000">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" result="rough"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="rough" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="edge"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="8" result="grain"/>' +
      '<feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -0.6" result="speckle"/>' +
      '<feComposite in="edge" in2="speckle" operator="in"/></filter></svg>' +
      '<ol>' +
      stops.map(function (s, i) {
        var on = lit ? lit.indexOf(s.match) !== -1 : !!onPage[s.match];
        var inner = handDot(31 + i * 17) +
          '<span class="stop-name">' + esc(s.label) + "</span>" +
          '<span class="stop-years">' + esc(s.years) + "</span>";
        // a lit stop that has its own entry on this page jumps to it (and grows while you read that entry)
        var target = on && onPage[s.match] ? anchorId(s.match) : "";
        var body = target ? '<a href="#' + target + '">' + inner + "</a>" : "<span>" + inner + "</span>";
        return '<li class="stop' + (on ? " is-on" : "") + '"' + (target ? ' data-anchor="' + target + '"' : "") + ">" + body + "</li>";
      }).join("") +
      // the last stop: what comes next (jumps to the closing call to action, or opens an email)
      '<li class="stop stop-next is-on"' + (data.cta ? ' data-anchor="next"' : "") + ">" +
      '<a href="' + (data.cta ? "#next" : "mailto:" + esc(P.email)) + '">' + handDot(977) +
      '<span class="stop-name">What’s<br>next?</span></a></li>' +
      '<svg class="journey-line" aria-hidden="true"></svg>' +
      "</ol>" +
      "</nav>"
    );
  }

  // draw the pencil line through the dots (again whenever the layout changes)
  function drawLine(strip) {
    var svg = strip && strip.querySelector(".journey-line");
    if (!svg) return;
    var stops = strip.querySelectorAll(".stop"), ol = strip.querySelector("ol");
    if (stops.length < 2) return;
    var cx = function (el) { return el.offsetLeft + el.offsetWidth / 2; };
    var w = ol.scrollWidth, y = 11, last = stops[stops.length - 1], prev = stops[stops.length - 2];
    svg.setAttribute("width", w);
    svg.setAttribute("height", 22);
    svg.setAttribute("viewBox", "0 0 " + w + " 22");
    svg.innerHTML =
      '<path d="' + pencil(cx(stops[0]), cx(prev), y, 5) + '"/>' +
      '<path class="second" d="' + pencil(cx(stops[0]) + 3, cx(prev) - 2, y + 0.7, 11) + '"/>' +
      '<path class="next" d="' + pencil(cx(prev) + 12, cx(last) - 12, y, 23) + '"/>';
  }

  // the curve from my name to the first dot; it follows the strip until the strip settles under the header
  var leadSvg = null;
  function drawLead(strip) {
    // a crayon stroke from my name in the header down to the first dot; it lives on <body>, since the
    // strip's blur would otherwise pin a fixed element to the strip instead of the window
    if (!leadSvg && strip) {
      leadSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      leadSvg.setAttribute("class", "journey-lead");
      leadSvg.setAttribute("aria-hidden", "true");
      leadSvg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
      document.body.appendChild(leadSvg);
    }
    var svg = leadSvg;
    var brand = document.querySelector(".site-header .brand");
    var first = strip && strip.querySelector(".stop .stop-dot");
    var tabs = document.querySelector(".facet-tabs");
    if (!svg || !brand || !first) return;
    var b = brand.getBoundingClientRect(), d = first.getBoundingClientRect(), sr = strip.getBoundingClientRect();
    // only when the header is one row (otherwise the tabs sit in the way) and the first dot is in view
    var oneRow = !tabs || tabs.getBoundingClientRect().top < b.bottom;
    var ex = d.left + 1, ey = d.top + d.height / 2;
    if (!oneRow || ex < sr.left + 4 || ex > sr.right - 4) { svg.style.display = "none"; return; }
    svg.style.display = "";
    var sx = b.left + b.width * 0.3, sy = b.bottom + 9; // starts just under my name, without touching it
    var rand = rng(41), pts = [];
    for (var i = 0; i <= 10; i++) { // a cubic curve: down from the name, then sweeping right into the dot
      var t = i / 10, u = 1 - t;
      var x = u * u * u * sx + 3 * u * u * t * sx + 3 * u * t * t * (sx + (ex - sx) * 0.25) + t * t * t * ex;
      var y = u * u * u * sy + 3 * u * u * t * (sy + (ey - sy) * 0.8) + 3 * u * t * t * ey + t * t * t * ey;
      var j = i && i < 10 ? (rand() - 0.5) * 1.6 : 0;
      pts.push([x + j, y + j]);
    }
    svg.firstChild.setAttribute("d", smooth(pts, false));
  }

  function hero(extra) {
    return (
      '<section class="hero hero-story">' +
      '<div class="hero-copy" data-reveal>' +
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
        '<h2 class="section-title" data-reveal>Toolkit</h2>' +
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
      '<h2 class="section-title" data-reveal>Education</h2>' +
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
        '<a class="btn btn-solid" href="' + ROOT + 'marketing/">See Product MKT &amp; Growth →</a>' +
        emailIcon() +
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
    drawLine(strip);
  }
  // The page reads one organisation at a time: everything from the place you're reading is clear and
  // the rest is very dim. A part stays current until the next one reaches the middle of the screen.
  // Parts, in page order, each tagged with the place it belongs to (a section heading goes with the
  // first entry under it; academic projects belong to the first school listed, UChicago).
  var school0 = data.education && data.education[0] ? anchorId(data.education[0].school) : null;
  var parts = []; // { el, key, stops: anchors lit on the strip }
  var own = 0;
  Array.prototype.forEach.call(root.children, function (sec) {
    if (sec === strip) return;
    var jobs = sec.querySelectorAll(".timeline > .job:not(.project)");
    var schools = sec.querySelectorAll(".edu[id]");
    if (jobs.length) {
      var heads = Array.prototype.filter.call(sec.children, function (c) { return !c.classList.contains("timeline"); });
      heads.forEach(function (h) { parts.push({ el: h, key: jobs[0].id, stops: [jobs[0].id] }); });
      Array.prototype.forEach.call(jobs, function (e) { parts.push({ el: e, key: e.id, stops: [e.id] }); });
    } else if (schools.length) {
      // education is one part, and every school on it lights up on the strip
      parts.push({ el: sec, key: "education", stops: Array.prototype.map.call(schools, function (e) { return e.id; }) });
    } else if (sec.querySelector(".job.project") && school0 && /academic/i.test(data.projectsLabel || "")) {
      parts.push({ el: sec, key: "projects", stops: [school0] });
    } else {
      parts.push({ el: sec, key: sec.id || "part-" + own++, stops: sec.id ? [sec.id] : [] });
    }
  });
  parts.forEach(function (p) { p.el.classList.add("focus-part"); });
  var currentKey = null;
  // A click on a stop jumps to its entry and keeps that entry current until you scroll yourself
  // (a short entry, like Polsky's, would otherwise hand over to the next one straight away).
  var locked = null;
  function unlock() { locked = null; }
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (t) {
    window.addEventListener(t, function (e) {
      if (t === "mousedown" && strip && strip.contains(e.target)) return;
      unlock();
    }, { passive: true });
  });
  if (strip) strip.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var target = document.getElementById(a.getAttribute("href").slice(1));
    if (!target) return;
    e.preventDefault();
    var part = null;
    parts.forEach(function (p) { if (!part && (p.el === target || p.el.contains(target))) part = p; });
    var gap = (header ? header.offsetHeight : 0) + strip.offsetHeight + 20;
    var to = target.classList.contains("edu") ? target.closest("section") || target : target; // schools: show the Education title too
    var y = to.getBoundingClientRect().top + window.scrollY - gap;
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
    locked = part;
    currentKey = null; // repaint now
    spy();
    window.scrollTo({ top: y, behavior: "smooth" });
    if (history.replaceState) history.replaceState(null, "", "#" + target.id);
  });
  function spy() {
    if (!strip) return;
    drawLead(strip);
    strip.classList.toggle("is-stuck", window.scrollY > 4);
    var top = strip.getBoundingClientRect().bottom;
    var line = top + (window.innerHeight - top) * 0.5; // the middle of what's visible under the strip
    var cur = parts[0];
    parts.forEach(function (p) { if (p.el.getBoundingClientRect().top <= line) cur = p; });
    // at the very bottom the last part counts even if it never reaches the middle
    if (parts.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = parts[parts.length - 1];
    if (locked) cur = locked;
    var key = cur ? cur.key : null;
    if (key === currentKey) return;
    currentKey = key;
    parts.forEach(function (p) { p.el.classList.toggle("is-dim", p.key !== key); });
    var lit = cur ? cur.stops : [];
    var first = null;
    Array.prototype.forEach.call(strip.querySelectorAll(".stop"), function (st) {
      var on = lit.indexOf(st.getAttribute("data-anchor")) !== -1;
      st.classList.toggle("is-current", on);
      if (on && !first) first = st;
    });
    // phones: the strip scrolls sideways, so bring the current stop into view
    if (first && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: first.offsetLeft - (strip.clientWidth - first.offsetWidth) / 2, behavior: "smooth" });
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

  // A box's border drawn by hand: a rounded rectangle traced in one wobbly stroke,
  // redrawn whenever the box changes size (it grows as a project opens)
  function handBox(w, h, seed) {
    var rand = rng(seed), r = Math.min(16, h / 2.5), m = 1.5, pts = [];
    function J() { return (rand() - 0.5) * 1.8; }
    function edge(x0, y0, x1, y1) {
      var len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / 60));
      for (var i = 0; i < n; i++) { var t = i / n; pts.push([x0 + (x1 - x0) * t + (i ? J() : 0), y0 + (y1 - y0) * t + (i ? J() : 0)]); }
    }
    function corner(cx, cy, a0) {
      for (var k = 1; k <= 2; k++) { var a = a0 + (k / 3) * Math.PI / 2; pts.push([cx + Math.cos(a) * r + J() * 0.4, cy + Math.sin(a) * r + J() * 0.4]); }
    }
    var L = m, T = m, R = w - m, B = h - m;
    edge(L + r, T, R - r, T); pts.push([R - r, T]); corner(R - r, T + r, -Math.PI / 2);
    edge(R, T + r, R, B - r); pts.push([R, B - r]); corner(R - r, B - r, 0);
    edge(R - r, B, L + r, B); pts.push([L + r, B]); corner(L + r, B - r, Math.PI / 2);
    edge(L, B - r, L, T + r); pts.push([L, T + r]); corner(L + r, T + r, Math.PI);
    return smooth(pts, true) + " Z";
  }
  var boxRO = window.ResizeObserver ? new ResizeObserver(function (entries) {
    entries.forEach(function (en) {
      var card = en.target, svg = card.querySelector(".case-border");
      var w = card.offsetWidth, h = card.offsetHeight;
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.querySelector("path").setAttribute("d", handBox(w, h, card._seed));
    });
  }) : null;

  root.querySelectorAll(".case").forEach(function (card, i) {
    card._seed = 4100 + i * 37;
    if (boxRO) boxRO.observe(card);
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
