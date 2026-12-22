/*
 * Opening screen: an oil-pastel drawing of a paper kaleidoscope lying on a
 * white table, with "click to use Keke Huang's kaleidoscope" handwritten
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
 * starts its intro).
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var cover = document.getElementById("cover");
  if (!cover || !root.classList.contains("cover-on")) return;

  var canvas = document.getElementById("cover-canvas");
  var ctx = canvas.getContext("2d");
  var button = document.getElementById("cover-open");
  var caption = cover.querySelector(".cover-caption");
  var viewer = document.getElementById("viewer");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.scrollTo(0, 0);
  if ("inert" in viewer) viewer.inert = true;
  if (themeMeta) themeMeta.content = "#ffffff";

  /* ---------- the object ---------- */

  var L = 5;                 // tube length, in tube radii
  var EYE_HOLE = 0.5;        // eyepiece hole radius
  // the site's four colours: maroon, espresso, slate blue, butter
  var INK = "#36230c";
  var C = {
    maroon: ["#5e2f2d", "#4a2120"],
    espresso: ["#36230c", "#271806"],
    slate: ["#7684a2", "#5e6b89"],
    slateLight: ["#a9b3ca", "#8e99b4"],
    slateDark: ["#56617e", "#454f69"],
    butter: ["#fdf5d0", "#efe1ad"]
  };

  // small, fixed wobble so circles look drawn by hand (same every frame)
  function wob(phi, seed) {
    return 1 + 0.014 * Math.sin(3 * phi + seed) + 0.009 * Math.sin(7 * phi + seed * 2.3);
  }

  // The pattern round the tube: seal stamps, pressed on by hand at slightly
  // uneven angles. Square seals carved in white (lines cut out of the red),
  // seals printed in red outline within a frame, and small round seals. The
  // marks inside are seal-style carving, not real characters.
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // rectilinear carving on a 5 x 5 grid, in -0.5..0.5
  function carving(seed, rect) {
    var r = rng(seed), g = function (i) { return -0.34 + (i / 4) * 0.68; }, out = [], k;
    var rows = r() < 0.5 ? [0, 4] : [1];
    rows.forEach(function (row) { out.push([[g(0), g(row)], [g(4), g(row)]]); });
    for (k = 0; k < 3; k++) {
      var x = Math.floor(r() * 5), y = Math.floor(r() * 5), pts = [[g(x), g(y)]], horiz = r() < 0.5;
      for (var st = 0; st < 4; st++) {
        var d = (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 2));
        if (horiz) x = Math.max(0, Math.min(4, x + d)); else y = Math.max(0, Math.min(4, y + d));
        var last = pts[pts.length - 1];
        if (last[0] !== g(x) || last[1] !== g(y)) pts.push([g(x), g(y)]);
        horiz = !horiz;
      }
      if (pts.length > 1) out.push(pts);
    }
    out.push([[g(2), g(0)], [g(2), g(4)]]);
    return out.map(function (pl) { return pl.map(function (q) { return [q[0], q[1] * (rect || 1)]; }); });
  }
  var seals = [];
  function seal(kind, u, phi, w, h, rotA, seed) {
    seals.push({ kind: kind, u: u, phi: phi, w: w, h: h, rot: rotA, marks: carving(seed, 1) });
  }
  [0, Math.PI].forEach(function (back, b) {
    var s0 = b * 50;
    seal("white", 0, back + 0.02, 1.0, 1.0, -0.04, 11 + s0);
    seal("red", -1.38, back - 0.12, 0.72, 0.72, 0.07, 23 + s0);
    seal("red", 1.4, back + 0.1, 0.58, 0.86, -0.06, 37 + s0);
    seal("round", -0.72, back + 0.98, 0.42, 0.42, 0.2, 41 + s0);
    seal("white", 0.8, back - 0.97, 0.36, 0.36, 0.09, 53 + s0);
    seal("round", 0.78, back + 1.0, 0.3, 0.3, -0.3, 61 + s0);
    seal("white", -0.8, back - 0.98, 0.3, 0.3, -0.08, 67 + s0);
  });
  var BANDS = [-L / 2 + 0.36, L / 2 - 0.3];
  var BANDS2 = [-L / 2 + 0.52, L / 2 - 0.46];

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
  function polyPath(pts, closed) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (closed !== false) ctx.closePath();
  }

  // oil-pastel line: a heavy waxy pass and a lighter one just off it
  function line(pts, closed, w, col, sharp) {
    if (pts.length < 2 || !(w > 0)) return;
    col = col || INK;
    var trace = function () { if (sharp) polyPath(pts, closed); else path(pts, closed); };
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
  function fill(pts, cols, w, sharp, edge) {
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
    if (w > 0) line(pts, true, w * 0.62, edge, sharp);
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

  function render(pose, opts) {
    opts = opts || {};
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);

    var reveal = opts.reveal == null ? 1 : opts.reveal;      // colouring-in, left to right
    ctx.save();
    if (reveal < 1) { ctx.beginPath(); ctx.rect(0, 0, W * reveal, H); ctx.clip(); }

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
    ctx.fillStyle = pastel(C.butter[0]);
    ctx.fillRect(0, 0, W, H);
    if (rho > 1.01) {
      var onTube = function (q) { return proj(world(surf(q[0], q[1]), pose)); };
      seals.forEach(function (sl) {
        var c = Math.cos(sl.rot), sn = Math.sin(sl.rot);
        var at = function (x, y) { x *= sl.w; y *= sl.h; return [sl.u + x * c - y * sn, sl.phi + x * sn + y * c]; };
        // follow the tube's curve: split every edge into short steps
        var trace = function (pl, closed) {
          var out = [], n = pl.length, last = closed ? n : n - 1;
          for (var i = 0; i < last; i++) {
            var a = pl[i], b2 = pl[(i + 1) % n];
            for (var t = 0; t < 4; t++) out.push(at(a[0] + (b2[0] - a[0]) * t / 4, a[1] + (b2[1] - a[1]) * t / 4));
          }
          if (!closed) out.push(at(pl[n - 1][0], pl[n - 1][1]));
          return out;
        };
        var edge;
        if (sl.kind === "round") {
          edge = [];
          for (var k = 0; k < 28; k++) { var a2 = (k / 28) * Math.PI * 2; edge.push(at(0.5 * Math.cos(a2) * wob(a2, sl.u), 0.5 * Math.sin(a2) * wob(a2, sl.phi))); }
        } else {
          edge = trace([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], true);
        }
        // only where the paper faces you; seals bent round the edge read as slivers
        for (k = 0; k < edge.length; k++) if (Math.sin(edge[k][1]) * co[1] - Math.cos(edge[k][1]) * co[2] < 1 + 0.45 * (rho - 1)) return;
        var w = lw(sl.u), E = edge.map(onTube);
        var marks = sl.marks.map(function (pl) {
          var scaled = pl.map(function (q) { return sl.kind === "round" ? [q[0] * 0.72, q[1] * 0.72] : q; });
          return trace(scaled, false).map(onTube);
        });
        if (sl.kind === "white") {
          // the red block, with the lines cut out of it in the paper's colour
          fill(E, C.maroon, w * 0.6, sl.kind !== "round", C.maroon[1]);
          marks.forEach(function (m) { line(m, false, w * 0.85, C.butter[0], true); });
        } else {
          // red lines inside a frame (round seals: a ring)
          line(E, true, w * 1.05, C.maroon[0], sl.kind !== "round");
          if (sl.kind !== "round") {
            var inner = trace([[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]], true).map(onTube);
            line(inner, true, w * 0.35, C.maroon[0], true);
          }
          marks.forEach(function (m) { line(m, false, w * 0.62, C.maroon[0], true); });
        }
      });
      // bands round each end, in slate blue
      BANDS.concat(BANDS2).forEach(function (u, j) {
        var run = [], col = j < 2 ? INK : C.slate[0], wd = j < 2 ? 0.7 : 0.55;
        for (var k = 0; k <= 80; k++) {
          var ph = (k / 80) * Math.PI * 2;
          if (vis(ph)) run.push(proj(world(surf(u, ph, wob(ph, u + 1)), pose)));
          else if (run.length) { line(run, false, lw(u) * wd, col); run = []; }
        }
        line(run, false, lw(u) * wd, col);
      });
    }
    ctx.restore();

    // the open end, with the triangle of mirrors
    if (seeRight) {
      var rim = [], inner = [];
      for (var k = 0; k < 48; k++) {
        var ph = (k / 48) * Math.PI * 2;
        rim.push(proj(world(surf(L / 2, ph, wob(ph, 9)), pose)));
        inner.push(proj(world(surf(L / 2, ph, 0.88 * wob(ph, 3)), pose)));
      }
      fill(rim, C.maroon, lw(L / 2));
      fill(inner, C.slateLight, lw(L / 2));
      var tri = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6].map(function (a) { return surf(L / 2 - 0.01, a + Math.PI, 0.86); });
      var mid = [L / 2 - 0.01, 0.06, 0.04];
      var T = tri.map(function (t) { return proj(world(t, pose)); }), M = proj(world(mid, pose));
      fill([T[0], M, T[1]], C.slate, lw(L / 2), true);
      fill([T[1], M, T[2]], C.slateLight, lw(L / 2), true);
      fill([T[2], M, T[0]], C.slateDark, lw(L / 2), true);
      line([T[0], T[1], T[2]], true, lw(L / 2) * 0.9, null, true);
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
      fill(cap, C.slate, lw(-L / 2));
      line(ring, true, lw(-L / 2) * 0.6, C.butter[0]);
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

  var hover = 0, hoverTo = 0, hoverRaf = 0, introT = reduce ? 1 : 0, opening = false;

  function restPose() {
    var h = ease(hover);
    return mix(REST, { yaw: REST.yaw - 0.03, pitch: REST.pitch - 0.06, roll: -0.03, x: REST.x, y: REST.y - 0.22, z: REST.z - 0.15 }, h);
  }
  function drawRest() { render(restPose(), { reveal: ease(introT) }); }

  function animateRest() {
    if (opening) return;
    var again = false;
    if (introT < 1) { introT = Math.min(1, introT + 1 / 70); again = true; }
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

  function finish() {
    root.classList.remove("cover-on");
    if ("inert" in viewer) viewer.inert = false;
    cover.remove();
    document.dispatchEvent(new CustomEvent("cover:opened"));
  }

  function open() {
    if (opening) return;
    opening = true;
    if (hoverRaf) cancelAnimationFrame(hoverRaf);
    cover.classList.add("is-opening");
    canvas.style.cursor = "";
    if (themeMeta) themeMeta.content = "#000000";
    if (reduce) {
      cover.style.transition = "opacity 0.4s ease";
      cover.style.opacity = "0";
      setTimeout(finish, 420);
      return;
    }
    var keys = keyframes();
    keys[0].p = restPose();
    var D = 3000, t0 = performance.now();
    var frame = function (now) {
      var t = Math.min(1, (now - t0) / D);
      render(poseAt(keys, t));
      if (t < 1) requestAnimationFrame(frame);
      else finish();
    };
    requestAnimationFrame(frame);
  }

  /* ---------- wiring ---------- */

  layout();
  drawRest();
  place();
  cover.classList.add("is-ready");
  if (!reduce) kick();

  canvas.addEventListener("pointermove", function (e) {
    if (opening) return;
    var on = inside(e.clientX, e.clientY);
    canvas.style.cursor = on ? "pointer" : "";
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
