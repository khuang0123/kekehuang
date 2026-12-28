/*
 * Opening screen: an oil-pastel drawing of a paper kaleidoscope lying on a
 * white table, with "click to play with Keke Huang's kaleidoscope" handwritten
 * underneath.
 *
 * The tube is a real 3D object (a cylinder with a pattern wrapped round it)
 * drawn onto a canvas in an oil-pastel style: waxy outlines and scribbled,
 * grainy colour, with paper showing through. Clicking it picks it up: it
 * lifts off the table, tilts in the hand, swings round until its eyepiece
 * points at you and comes up to your eye. The eyepiece hole is cut out of
 * the picture, so you look straight through it at the kaleidoscope page.
 *
 * When it has opened, it fires "cover:opened" on document (landing.js then
 * starts its intro). Scrolling up from the bare lens (the first stop) takes
 * it away from your eye as far as you scroll (it fires "cover:closing"); let
 * go past the middle of the page and it goes back down on the table, to the
 * start page, otherwise it comes back up to your eye ("cover:opened").
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var cover = document.getElementById("cover");
  if (!cover) return;
  // skipped on the way back from one of the site's pages: start already at the eye
  var startOpen = !root.classList.contains("cover-on");

  var canvas = document.getElementById("cover-canvas");
  var ctx = canvas.getContext("2d");
  var button = document.getElementById("cover-open");
  var caption = cover.querySelector(".cover-caption");
  var viewer = document.getElementById("viewer");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the drawing sits on the same white paper as the sector pages (a seamless tile)
  // Filling with a pattern every frame is slow, so the paper is laid down once on
  // a canvas the size of the screen and copied in each frame (a plain blit).
  var paperImg = new Image(), paperReady = false, sheet = null;
  paperImg.onload = function () {
    paperReady = true;
    if (typeof redraw === "function") redraw();
  };
  function paperSheet() {
    if (!paperReady) return null;
    if (sheet && sheet.width === canvas.width && sheet.height === canvas.height) return sheet;
    sheet = sheet || document.createElement("canvas");
    sheet.width = canvas.width; sheet.height = canvas.height;
    var g = sheet.getContext("2d");
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.fillStyle = g.createPattern(paperImg, "repeat");
    g.fillRect(0, 0, W, H);
    return sheet;
  }
  paperImg.src = "assets/img/paper.webp?v=221";

  if (!startOpen) {
    window.scrollTo(0, 0);
    if ("inert" in viewer) viewer.inert = true;
    if (themeMeta) themeMeta.content = "#ffffff";
  }

  /* ---------- the object ---------- */

  var L = 5;                 // tube length, in tube radii
  var EYE_HOLE = 0.5;        // eyepiece hole radius
  var INK = "#2a2933";
  var C = {
    gold: ["#f4c152", "#e39a2c"],
    kraft: ["#dcbc8e", "#c49a62"],
    // Keke's own colours (the four facets), for the colour blocks
    maroon: ["#8a2f2a", "#6e2420"], // a touch redder than the facet maroon
    slate: ["#7684a2", "#5f6c8a"],
    butter: ["#fdf5d0", "#efe0a6"],
    espresso: ["#36230c", "#24170a"],
    mirror2: ["#d3dbfc", "#b3bff5"],
    paper: ["#fffdf8", "#f1ece2"]
  };

  // small, fixed wobble so circles look drawn by hand (same every frame)
  function wob(phi, seed) {
    return 1 + 0.014 * Math.sin(3 * phi + seed) + 0.009 * Math.sin(7 * phi + seed * 2.3);
  }

  // The pattern wrapped round the tube, in (u along the tube, phi round it;
  // the tube's radius is 1, so both are lengths on its surface): colour
  // blocks, like a 1960s colour-block shift dress. White panels split by
  // thick black lines, a few of them filled in with Keke's four colours. The two bands at the ends
  // (outside BANDS) stay plain white.
  var TAU = Math.PI * 2;
  var GRID = {
    // black lines all the way round the tube
    rings: [-1.5, 0.5],
    // black lines along the tube, at phi, from u0 to u1
    segs: [
      [-2.14, -1.5, 0.6], [-2.14, -1.5, 3.4],
      [-1.5, 0.5, -0.95], [-1.5, 0.5, 0.78], [-1.5, 0.5, 2.3],
      [0.5, 2.2, -1.22], [0.5, 2.2, -0.28], [0.5, 2.2, 2.0], [0.5, 2.2, 3.5]
    ],
    // black lines part of the way round, at u, from phi p0 to p1
    arcs: [[1.42, -0.28, 2.0], [-0.55, 2.3, TAU - 0.95]],
    // filled blocks: u0, u1, p0, p1, colour
    cells: [
      [-2.14, -1.5, 0.6, 3.4, C.butter],
      [-1.5, 0.5, -0.95, 0.78, C.maroon],
      [-1.5, -0.55, 2.3, TAU - 0.95, C.espresso],
      [0.5, 2.2, -1.22, -0.28, C.slate],
      [1.42, 2.2, 0.78, 2.0, C.espresso],
      [0.5, 2.2, 2.0, 3.5, C.butter]
    ]
  };
  var BANDS = [-L / 2 + 0.36, L / 2 - 0.3];

  /* ---------- pastel textures ---------- */

  var pats = {};
  function pastel(col) {
    if (pats[col]) return pats[col];
    var c = document.createElement("canvas"), n = 180;
    c.width = c.height = n;
    var g = c.getContext("2d");
    g.fillStyle = col;
    g.fillRect(0, 0, n, n);
    // waxy drag marks, slightly lighter and darker
    for (var i = 0; i < 70; i++) {
      g.strokeStyle = i % 2 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.06)";
      g.lineWidth = 1 + Math.random() * 2.5;
      var x = Math.random() * n, y = Math.random() * n, len = 8 + Math.random() * 26;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y - len * 0.55); g.stroke();
    }
    // paper tooth showing through
    g.globalCompositeOperation = "destination-out";
    for (i = 0; i < 2300; i++) {
      g.fillStyle = "rgba(0,0,0," + (0.3 + Math.random() * 0.7).toFixed(2) + ")";
      g.beginPath();
      g.ellipse(Math.random() * n, Math.random() * n, 0.6 + Math.random() * 2.0, 0.4 + Math.random() * 0.9, -0.55, 0, Math.PI * 2);
      g.fill();
    }
    return (pats[col] = ctx.createPattern(c, "repeat"));
  }

  /* ---------- 3D ---------- */

  var W, H, DPR, F, Z0, REST, lensC;

  function rot(v, p) {
    var x = v[0], y = v[1], z = v[2], c, s, t;
    c = Math.cos(p.yaw); s = Math.sin(p.yaw);        // about the vertical
    t = x * c + z * s; z = -x * s + z * c; x = t;
    c = Math.cos(p.pitch); s = Math.sin(p.pitch);    // tip up / down
    t = y * c - z * s; z = y * s + z * c; y = t;
    c = Math.cos(p.roll); s = Math.sin(p.roll);      // tilt on screen
    t = x * c - y * s; y = x * s + y * c; x = t;
    return [x, y, z];
  }
  function unrot(v, p) {
    var x = v[0], y = v[1], z = v[2], c, s, t;
    c = Math.cos(-p.roll); s = Math.sin(-p.roll);
    t = x * c - y * s; y = x * s + y * c; x = t;
    c = Math.cos(-p.pitch); s = Math.sin(-p.pitch);
    t = y * c - z * s; z = y * s + z * c; y = t;
    c = Math.cos(-p.yaw); s = Math.sin(-p.yaw);
    t = x * c + z * s; z = -x * s + z * c; x = t;
    return [x, y, z];
  }
  function world(o, p) { var r = rot(o, p); return [r[0] + p.x, r[1] + p.y, r[2] + p.z]; }
  function proj(w) { var z = Math.max(w[2], 0.02); return [W / 2 + (F * w[0]) / z, H / 2 + (F * w[1]) / z, z]; }
  // a point on the tube's surface (u along it, phi round it; phi 0 faces us at rest)
  function surf(u, phi, r) { r = r || 1; return [u, r * Math.sin(phi), -r * Math.cos(phi)]; }

  function layout() {
    W = innerWidth; H = innerHeight;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    Z0 = 20;
    var yaw0 = 0.62;
    var narrow = W < 700;
    var want = Math.min(W * (narrow ? 0.62 : 0.82), 760);   // tube length on screen
    F = (want * Z0) / (L * Math.cos(yaw0) + 2 * Math.sin(yaw0));
    var cy = H * (W < 700 ? 0.42 : 0.43);
    REST = { yaw: yaw0, pitch: -0.1, roll: 0, x: narrow ? -0.25 : 0.2, y: ((cy - H / 2) * Z0) / F, z: Z0 };
    var lr = document.getElementById("lens").getBoundingClientRect();
    lensC = [lr.left + lr.width / 2, lr.top + lr.height / 2];
  }

  /* ---------- drawing ---------- */

  function path(pts, closed) {
    ctx.beginPath();
    if (pts.length < 2) return;
    if (pts.length < 3) { ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); return; }
    var n = pts.length, i, m;
    if (closed) {
      m = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2];
      ctx.moveTo(m[0], m[1]);
      for (i = 0; i < n; i++) {
        var a = pts[i], b = pts[(i + 1) % n];
        ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      }
      ctx.closePath();
    } else {
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (i = 1; i < n - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
    }
  }
  function polyPath(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  // oil-pastel line: a heavy waxy pass and a lighter one just off it
  function line(pts, closed, w, col, sharp) {
    if (pts.length < 2 || !(w > 0)) return;
    col = col || INK;
    var trace = function () { if (sharp) polyPath(pts); else path(pts, closed); };
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = pastel(col);
    // a broad soft pass, the main waxy line, and a thin pass just off it
    ctx.save();
    ctx.globalAlpha = 0.28; ctx.lineWidth = w * 1.7; trace(); ctx.stroke();
    ctx.restore();
    ctx.lineWidth = w; trace(); ctx.stroke();
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.translate(w * 0.35, -w * 0.25);
    ctx.lineWidth = w * 0.55; trace(); ctx.stroke();
    ctx.restore();
  }

  // oil-pastel fill: grainy colour, scribbled over with the darker tone
  function fill(pts, cols, w, sharp) {
    if (pts.length < 3) return;
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    var size = Math.max(x1 - x0, y1 - y0);
    if (size < 1.5) return;
    ctx.save();
    if (sharp) polyPath(pts); else path(pts, true);
    ctx.clip();
    ctx.fillStyle = pastel(cols[0]);
    ctx.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    // scribble: back-and-forth strokes across the shape
    ctx.strokeStyle = pastel(cols[1]);
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(1.2, size / 11);
    ctx.lineCap = "round";
    var step = Math.max(3, size / 6.5);
    ctx.beginPath();
    for (var k = -size, flip = 0; k < size * 2; k += step, flip ^= 1) {
      var ax = x0 + k, ay = y1 + 2, bx = x0 + k + size * 0.7, by = y0 - 2;
      if (flip) { ctx.moveTo(ax, ay); ctx.lineTo(bx, by); } else { ctx.moveTo(bx, by); ctx.lineTo(ax, ay); }
    }
    ctx.stroke();
    ctx.restore();
    if (w > 0) line(pts, true, w * 0.62, null, sharp);
  }

  function hull(points) {
    var p = points.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var cross = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
    var lo = [], up = [], i;
    for (i = 0; i < p.length; i++) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); }
    for (i = p.length - 1; i >= 0; i--) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); }
    up.pop(); lo.pop();
    return lo.concat(up);
  }

  var lastHull = null;

  function render(pose) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    var sh = paperSheet();
    if (sh) ctx.drawImage(sh, 0, 0);
    else { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    ctx.save();

    var depth = function (u) { return world([u, 0, 0], pose)[2]; };
    // line weight follows the drawing's size on screen, and thickens as it comes close
    var lw = function (u) { return Math.min(34, 5.2 * Math.min(1, F / 2900 + 0.12) * (Z0 / Math.max(0.15, depth(u)))); };

    // camera in the tube's own coordinates: which side, which end we can see
    var co = unrot([-pose.x, -pose.y, -pose.z], pose);
    var rho = Math.sqrt(co[1] * co[1] + co[2] * co[2]);
    var vis = function (phi) { return Math.sin(phi) * co[1] - Math.cos(phi) * co[2] > 1.0; };
    var seeRight = co[0] > L / 2, seeLeft = co[0] < -L / 2;

    // outline of the whole tube
    var outline = [], N = 72;
    [-L / 2, L / 2].forEach(function (u) {
      for (var k = 0; k < N; k++) { var ph = (k / N) * Math.PI * 2; outline.push(proj(world(surf(u, ph, wob(ph, u)), pose))); }
    });
    var hl = hull(outline);
    lastHull = hl;

    // body
    ctx.save();
    polyPath(hl);
    ctx.clip();
    ctx.fillStyle = pastel(C.paper[0]);
    ctx.fillRect(0, 0, W, H);
    if (rho > 1.01) {
      // the side we can see: phi within PC +- HALF
      var PC = Math.atan2(co[1], -co[2]), HALF = Math.acos(1 / rho) * 0.998;
      var on = function (u, ph) { return proj(world(surf(u, ph), pose)); };
      // colour blocks, cut to the visible side
      GRID.cells.forEach(function (c) {
        for (var k = -1; k <= 1; k++) {
          var a = Math.max(c[2] + k * TAU, PC - HALF), b = Math.min(c[3] + k * TAU, PC + HALF);
          if (b - a < 0.01) continue;
          var pts = [], n = Math.max(6, Math.ceil((b - a) * 14)), j;
          for (j = 0; j <= n; j++) pts.push(on(c[0], a + ((b - a) * j) / n));
          for (j = n; j >= 0; j--) pts.push(on(c[1], a + ((b - a) * j) / n));
          fill(pts, c[4], 0, true);
        }
      });
      // thick black lines
      var thick = function (u) { return lw(u) * 1.35; };
      var arc = function (u, p0, p1) {
        var run = [], n = Math.ceil((p1 - p0) * 14);
        for (var j = 0; j <= n; j++) {
          var ph = p0 + ((p1 - p0) * j) / n;
          if (vis(ph)) run.push(on(u, ph));
          else if (run.length) { line(run, false, thick(u)); run = []; }
        }
        line(run, false, thick(u));
      };
      GRID.rings.forEach(function (u) { arc(u, 0, TAU); });
      GRID.arcs.forEach(function (r) { arc(r[0], r[1], r[2]); });
      GRID.segs.forEach(function (g) {
        if (vis(g[2])) line([on(g[0], g[2]), on(g[1], g[2])], false, thick((g[0] + g[1]) / 2));
      });
      // bands round the tube
      BANDS.forEach(function (u) {
        var run = [];
        for (var k = 0; k <= 80; k++) {
          var ph = (k / 80) * Math.PI * 2;
          if (vis(ph)) run.push(proj(world(surf(u, ph, wob(ph, u + 1)), pose)));
          else if (run.length) { line(run, false, lw(u) * 0.75); run = []; }
        }
        line(run, false, lw(u) * 0.75);
      });
    }
    ctx.restore();

    // the open end: inside it, the real pattern you are about to see through
    // the lens (the landing page's kaleidoscope canvas, drawn onto the glass)
    if (seeRight) {
      var rim = [], inner = [];
      for (var k = 0; k < 48; k++) {
        var ph = (k / 48) * Math.PI * 2;
        rim.push(proj(world(surf(L / 2, ph, wob(ph, 9)), pose)));
        inner.push(proj(world(surf(L / 2, ph, 0.88 * wob(ph, 3)), pose)));
      }
      fill(rim, C.kraft, lw(L / 2));
      fill(inner, C.mirror2, 0);
      var kc = document.getElementById("kaleido");
      if (kc && kc.width > 1) {
        ctx.save();
        polyPath(inner);
        ctx.clip();
        // map the pattern's circle onto the end of the tube as it is seen
        var O = proj(world([L / 2, 0, 0], pose));
        var A = proj(world(surf(L / 2, Math.PI / 2, 0.88), pose));
        var B = proj(world(surf(L / 2, Math.PI, 0.88), pose));
        ctx.transform(A[0] - O[0], A[1] - O[1], B[0] - O[0], B[1] - O[1], O[0], O[1]);
        ctx.drawImage(kc, -1, -1, 2, 2);
        ctx.restore();
        // a little pastel grain over it, so it belongs to the drawing
        ctx.save();
        polyPath(inner);
        ctx.clip();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = pastel(C.paper[0]);
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      line(inner, true, lw(L / 2) * 0.8);
    }

    // the eyepiece end: a cap with a peephole you can see through
    var hole = null;
    if (seeLeft) {
      var cap = [], ring = [];
      hole = [];
      for (k = 0; k < 48; k++) {
        ph = (k / 48) * Math.PI * 2;
        cap.push(proj(world(surf(-L / 2, ph, wob(ph, 5)), pose)));
        ring.push(proj(world(surf(-L / 2, ph, 0.78 * wob(ph, 6)), pose)));
        hole.push(proj(world(surf(-L / 2, ph, EYE_HOLE * wob(ph, 8)), pose)));
      }
      fill(cap, C.gold, lw(-L / 2));
      line(ring, true, lw(-L / 2) * 0.6, C.gold[1]);
      line(ring, true, lw(-L / 2) * 0.45);
    }

    // outline last, over everything
    line(hl, true, lw(0) * 1.05);
    ctx.restore();

    if (hole) {
      line(hole, true, lw(-L / 2) * 1.1);
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      path(hole.map(function (p) { return p; }), true);
      ctx.fill();
      ctx.restore();
    }
    return hole;
  }

  /* ---------- poses ---------- */

  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(p, q, t) {
    return { yaw: lerp(p.yaw, q.yaw, t), pitch: lerp(p.pitch, q.pitch, t), roll: lerp(p.roll, q.roll, t), x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), z: lerp(p.z, q.z, t) };
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  // a pose whose eyepiece end sits on screen point (sx, sy) at depth ez
  function eyeAt(yaw, pitch, roll, sx, sy, ez) {
    var p = { yaw: yaw, pitch: pitch, roll: roll, x: 0, y: 0, z: 0 };
    var e = rot([-L / 2, 0, 0], p);
    var ex = ((sx - W / 2) * ez) / F, ey = ((sy - H / 2) * ez) / F;
    p.x = ex - e[0]; p.y = ey - e[1]; p.z = ez - e[2];
    return p;
  }

  function keyframes() {
    var m = Math.min(W, H), diag = Math.sqrt(W * W + H * H);
    var depthFor = function (r, px) { return (F * r) / px; };   // depth at which radius r looks px wide
    var lifted = { yaw: REST.yaw - 0.12, pitch: -0.22, roll: -0.2, x: REST.x - 0.3, y: REST.y - 1.3, z: REST.z * 0.86 };
    return [
      { t: 0, p: REST },
      { t: 0.22, p: lifted },
      // turning in the hand: the eyepiece swings round towards you
      { t: 0.5, p: eyeAt(-0.95, 0.14, -0.12, lerp(W / 2, lensC[0], 0.5) - (W < 700 ? W * 0.16 : 0), lerp(H * 0.42, lensC[1], 0.5), depthFor(1, Math.max(m * 0.2, 1.35 * F / REST.z))) },
      // eyepiece facing you, coming up: the kaleidoscope shows through it
      { t: 0.74, p: eyeAt(-Math.PI / 2 + 0.05, 0.03, -0.03, lensC[0], lensC[1], depthFor(EYE_HOLE, Math.max(m * 0.17, 0.95 * F / REST.z))) },
      // at the eye
      { t: 1, p: eyeAt(-Math.PI / 2, 0, 0, lensC[0], lensC[1], depthFor(EYE_HOLE, diag * 0.62)) }
    ];
  }
  // smooth path through the key poses (Catmull-Rom on every value)
  function poseAt(keys, t) {
    var i = 0;
    while (i < keys.length - 2 && t > keys[i + 1].t) i++;
    var k1 = keys[i], k2 = keys[i + 1], k0 = keys[Math.max(0, i - 1)], k3 = keys[Math.min(keys.length - 1, i + 2)];
    var s = (t - k1.t) / (k2.t - k1.t);
    s = s * s * (3 - 2 * s) * 0.35 + s * 0.65;                   // a little settle at each key
    var out = {};
    ["yaw", "pitch", "roll", "x", "y", "z"].forEach(function (key) {
      var p0 = k0.p[key], p1 = k1.p[key], p2 = k2.p[key], p3 = k3.p[key];
      var s2 = s * s, s3 = s2 * s;
      out[key] = 0.5 * (2 * p1 + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (-p0 + 3 * p1 - 3 * p2 + p3) * s3);
    });
    // depth must not overshoot towards the eye
    out.z = Math.max(out.z, Math.min(k1.p.z, k2.p.z) * 0.98);
    return out;
  }

  /* ---------- the page around it ---------- */

  function place() {
    // caption under the tube; the (invisible) button over it, for keyboards
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    (lastHull || []).forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    button.style.left = x0 + "px"; button.style.top = y0 + "px";
    button.style.width = (x1 - x0) + "px"; button.style.height = (y1 - y0) + "px";
    caption.style.top = (y1 + Math.max(40, H * 0.09)) + "px";
  }

  var hover = 0, hoverTo = 0, hoverRaf = 0, opening = false;

  function restPose() {
    var h = ease(hover);
    return mix(REST, { yaw: REST.yaw - 0.03, pitch: REST.pitch - 0.06, roll: -0.03, x: REST.x, y: REST.y - 0.22, z: REST.z - 0.15 }, h);
  }
  function drawRest() { render(restPose()); }

  function animateRest() {
    if (opening) { hoverRaf = 0; return; }
    var again = false;
    if (hover !== hoverTo) {
      hover += Math.sign(hoverTo - hover) * Math.min(Math.abs(hoverTo - hover), 1 / 14);
      again = true;
    }
    drawRest();
    hoverRaf = again ? requestAnimationFrame(animateRest) : 0;
  }
  function kick() { if (!hoverRaf) hoverRaf = requestAnimationFrame(animateRest); }

  function inside(x, y) {
    var hl = lastHull;
    if (!hl) return false;
    var c = false;
    for (var i = 0, j = hl.length - 1; i < hl.length; j = i++) {
      if ((hl[i][1] > y) !== (hl[j][1] > y) && x < ((hl[j][0] - hl[i][0]) * (y - hl[i][1])) / (hl[j][1] - hl[i][1]) + hl[i][0]) c = !c;
    }
    return c;
  }

  /* ---------- opening ---------- */

  // "rest" on the table, "moving", or "open" (held to the eye, cover hidden)
  var state = startOpen ? "open" : "rest", openedAt = 0;
  if (startOpen) opening = true;

  function finish() {
    var lensEl = document.getElementById("lens");
    if (lensEl) lensEl.style.transform = "";
    root.classList.remove("cover-on");
    if ("inert" in viewer) viewer.inert = false;
    cover.classList.remove("is-opening");
    cover.style.transition = ""; cover.style.opacity = "";
    state = "open"; openedAt = performance.now();
    document.dispatchEvent(new CustomEvent("cover:opened"));
  }

  // One frame of the pick-up at time t (0 on the table, 1 at the eye). What
  // you see through the eyepiece grows with it: the lens behind the cover
  // fills the hole and is scaled up with it until it reaches its real size;
  // it is in its real place at t = 1.
  function holeOf(h) {
    var x = 0, y = 0, a = 0;
    for (var i = 0, j = h.length - 1; i < h.length; j = i++) {
      var c = h[j][0] * h[i][1] - h[i][0] * h[j][1];
      a += c; x += (h[j][0] + h[i][0]) * c; y += (h[j][1] + h[i][1]) * c;
    }
    return a ? { x: x / (3 * a), y: y / (3 * a), r: Math.sqrt(Math.abs(a / 2) / Math.PI) } : null;
  }
  function frameAt(keys, lensR, t) {
    var lensEl = document.getElementById("lens");
    var h = render(poseAt(keys, t));
    var c = h && holeOf(h);
    if (lensEl && lensR && c) {
      lensEl.style.transform = t < 1
        ? "translate(" + (c.x - lensC[0]).toFixed(1) + "px," + (c.y - lensC[1]).toFixed(1) + "px) scale(" + Math.min(1, (c.r * 1.04) / lensR).toFixed(4) + ")"
        : "";
    }
  }
  function lensRadius() { var l = document.getElementById("lens"); return l ? l.offsetWidth / 2 : 0; }

  function open() {
    if (state !== "rest") return;
    state = "moving";
    opening = true;
    if (hoverRaf) cancelAnimationFrame(hoverRaf);
    hoverRaf = 0;   // so hovering works again once it is put back down
    cover.classList.add("is-opening");
    canvas.style.cursor = "";
    if (themeMeta) themeMeta.content = "#000000";
    if (reduce) {
      cover.style.transition = "opacity 0.4s ease";
      cover.style.opacity = "0";
      setTimeout(finish, 420);
      return;
    }
    var keys = keyframes(), lensR = lensRadius(), t0 = performance.now(), D = 3000;
    keys[0].p = restPose();
    var frame = function (now) {
      var t = Math.min(1, (now - t0) / D);
      frameAt(keys, lensR, t);
      if (t < 1) requestAnimationFrame(frame);
      else finish();
    };
    requestAnimationFrame(frame);
  }

  // back on the table: the start page again, its caption written afresh
  function rested() {
    var lensEl = document.getElementById("lens");
    if (lensEl) lensEl.style.transform = "";
    if (themeMeta) themeMeta.content = "#ffffff";
    cover.classList.remove("is-opening");
    state = "rest"; opening = false;
    hover = hoverTo = 0;
    drawRest(); place();
    void cover.offsetWidth;            // restart the caption's writing
    cover.classList.add("is-ready");
  }

  /* ---------- putting it down, under your hand ---------- */

  // Scrolling up from the bare lens takes the kaleidoscope away from your
  // eye as far as you scroll: q is how far it has gone (0 at the eye, 1 on
  // the table), one screen-height of scrolling for the whole way. Let go
  // before the middle and it comes back up to your eye; past the middle and
  // it goes on down to the table, back to the start page.
  var scrub = null;   // { keys, lensR, q, raf, anim, timer }

  function scrubStart() {
    state = "moving";
    opening = true;
    document.dispatchEvent(new CustomEvent("cover:closing"));
    window.scrollTo(0, 0);
    if ("inert" in viewer) viewer.inert = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    layout();
    cover.classList.remove("is-ready");
    cover.classList.add("is-opening");
    root.classList.add("cover-on");
    var keys = keyframes();
    keys[0].p = REST;
    scrub = { keys: keys, lensR: lensRadius(), q: 0, raf: 0, anim: 0, timer: 0 };
  }
  function scrubDraw() {
    if (!scrub) return;
    scrub.raf = 0;
    frameAt(scrub.keys, scrub.lensR, 1 - scrub.q);
  }
  function scrubTo(q) {
    scrub.q = Math.max(0, Math.min(1, q));
    if (!scrub.raf) scrub.raf = requestAnimationFrame(scrubDraw);
  }
  function scrubHold() {   // your hand is on it again: stop any running motion
    if (scrub.anim) { cancelAnimationFrame(scrub.anim); scrub.anim = 0; }
    clearTimeout(scrub.timer);
  }
  // glide on from where it is to q1, then done()
  function scrubGlide(q1, D, done) {
    var q0 = scrub.q, t0 = performance.now();
    var step = function (now) {
      var k = Math.min(1, (now - t0) / Math.max(1, D));
      var e = q1 > q0 ? k : 1 - Math.pow(1 - k, 3);   // down: the pick-up's own pace; back up: eases in
      scrub.q = q0 + (q1 - q0) * e;
      frameAt(scrub.keys, scrub.lensR, 1 - scrub.q);
      if (k < 1) scrub.anim = requestAnimationFrame(step);
      else { scrub.anim = 0; done(); }
    };
    scrub.anim = requestAnimationFrame(step);
  }
  function scrubRelease() {
    if (!scrub) return;
    scrubHold();
    if (scrub.q >= 0.5) {
      scrubGlide(1, (1 - scrub.q) * 2400, function () { scrub = null; rested(); });
    } else {
      scrubGlide(0, Math.max(220, scrub.q * 1400), function () { scrub = null; backToEye(); });
    }
  }
  // let go early: it is back at your eye, the lens page as it was
  function backToEye() {
    var lensEl = document.getElementById("lens");
    if (lensEl) lensEl.style.transform = "";
    root.classList.remove("cover-on");
    if ("inert" in viewer) viewer.inert = false;
    cover.classList.remove("is-opening");
    state = "open";
    document.dispatchEvent(new CustomEvent("cover:opened"));
  }

  // Only a fresh gesture counts, started a moment after arriving at the top,
  // so the tail of a scroll up through the story stops at the lens.
  var wasTop = true, topSince = 0, lastWheel = 0;
  var atTop = function () { return window.scrollY <= 1; };
  // note the moment the page arrives at the top
  var checkTop = function (now) {
    if (!atTop()) wasTop = false;
    else if (!wasTop) { wasTop = true; topSince = now; }
  };
  var settled = function (now) {
    checkTop(now);
    return state === "open" && atTop() && now - topSince > 450 && now - openedAt > 900 && !document.body.classList.contains("is-leaving");
  };
  window.addEventListener("scroll", function () { checkTop(performance.now()); }, { passive: true });

  window.addEventListener("wheel", function (e) {
    var now = performance.now();
    var dy = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? innerHeight : 1);
    var fresh = now - lastWheel > 260;
    lastWheel = now;
    if (scrub) {
      scrubHold();
      scrubTo(scrub.q - dy / innerHeight);
      scrub.timer = setTimeout(scrubRelease, 260);   // a pause in the wheel = letting go
      return;
    }
    if (!fresh || dy >= 0 || !settled(now)) return;
    scrubStart();
    scrubTo(-dy / innerHeight);
    scrub.timer = setTimeout(scrubRelease, 260);
  }, { passive: true });

  var touch = null;   // { y0, on }
  window.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { touch = null; return; }
    var y = e.touches[0].clientY;
    if (scrub) { scrubHold(); touch = { y0: y - scrub.q * innerHeight, on: true }; }
    else touch = settled(performance.now()) ? { y0: y, on: false } : null;
  }, { passive: true });
  window.addEventListener("touchmove", function (e) {
    if (!touch) return;
    var d = e.touches[0].clientY - touch.y0;
    if (!touch.on) {
      if (d < 10) { if (d < -10) touch = null; return; }   // a swipe up scrolls the story as usual
      touch.on = true; touch.y0 += 10; d -= 10;
      scrubStart();
    }
    scrubTo(d / innerHeight);
  }, { passive: true });
  var touchEnd = function () { if (touch && touch.on) scrubRelease(); touch = null; };
  window.addEventListener("touchend", touchEnd, { passive: true });
  window.addEventListener("touchcancel", touchEnd, { passive: true });

  // keys put it all the way down
  window.addEventListener("keydown", function (e) {
    if ((e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home") && settled(performance.now())) {
      scrubStart();
      scrubGlide(1, 2400, function () { scrub = null; rested(); });
    }
  });

  /* ---------- wiring ---------- */

  layout();
  drawRest();
  // the pattern in the open end comes from the lens's kaleidoscope, which is
  // first drawn a frame or two later: draw again once it is there
  var redraw = function () { if (!opening) drawRest(); };
  requestAnimationFrame(function () { requestAnimationFrame(function () { requestAnimationFrame(redraw); }); });
  window.addEventListener("load", function () { setTimeout(redraw, 80); });
  place();
  if (!startOpen) {
    cover.classList.add("is-ready");
    if (!reduce) kick();
  }

  canvas.addEventListener("pointermove", function (e) {
    if (opening) return;
    var on = inside(e.clientX, e.clientY);
    canvas.style.cursor = on ? "var(--cur-hand)" : "";
    if ((on ? 1 : 0) !== hoverTo) { hoverTo = on ? 1 : 0; kick(); }
  });
  canvas.addEventListener("pointerleave", function () { if (!opening && hoverTo) { hoverTo = 0; kick(); } });
  canvas.addEventListener("click", function (e) { if (inside(e.clientX, e.clientY)) open(); });
  button.addEventListener("click", open);
  button.addEventListener("focus", function () { hoverTo = 1; kick(); });
  button.addEventListener("blur", function () { hoverTo = 0; kick(); });
  window.addEventListener("resize", function () {
    if (opening) return;
    layout(); drawRest(); place();
  });
})();
