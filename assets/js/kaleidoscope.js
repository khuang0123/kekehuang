/*
 * Kaleidoscope — a small canvas renderer.
 *
 * Floating "glass" shapes are drawn into a single wedge, then that wedge is
 * rotated and mirrored around the centre to build the full pattern.
 * Each shape belongs to one palette colour; setFocus(i) makes the shapes of
 * colour i swell while the others dim (used to preview a facet on hover).
 * `light: true` backlights the glass with white light (coloured pieces filter
 * the light, like a kaleidoscope pointed at a lamp); setTurn(v) turns the tube.
 * Backlit pieces are drawn like real glass: irregular shards and beads, each a
 * little lighter where the glass is thin, with a darker rim where light bends at
 * the edge and a soft white glint; faint seams show where the mirrors meet.
 * `jewel: true` is a tube held up to a warm lamp: glowing cut gems, hearts,
 * flowers, leaves, drops and beads, hot where the light comes through and
 * deep at the cut edge, each with a soft shine, on a dark field lit in the middle.
 */
(function (global) {
  "use strict";

  var TAU = Math.PI * 2;
  var reduceMotion =
    global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var TYPES = ["bead", "circle", "tri", "diamond", "ring", "petal", "shard", "shard"];

  // an irregular glass piece: the base outline with every corner nudged, plus extra corners on long edges
  function chip(base) {
    var out = [];
    for (var i = 0; i < base.length; i++) {
      var a = base[i], b = base[(i + 1) % base.length];
      out.push([a[0] * rand(0.82, 1.12) + rand(-0.08, 0.08), a[1] * rand(0.82, 1.12) + rand(-0.08, 0.08)]);
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1.1 && Math.random() < 0.7) {
        var t = rand(0.35, 0.65);
        out.push([a[0] + (b[0] - a[0]) * t + rand(-0.12, 0.12), a[1] + (b[1] - a[1]) * t + rand(-0.12, 0.12)]);
      }
    }
    return out;
  }
  // jewel mode: cut gems, hearts, flowers, leaves, drops, beads and broken shards
  var JTYPES = ["gem", "gem", "heart", "flower", "leaf", "leaf", "bead", "drop", "shard", "gem"];
  // pastel-glass mode: soft circles, pills, petals, striped bands and the odd rounded square
  var TTYPES = ["circle", "circle", "pill", "pill", "petal", "bands", "squircle"];
  function rrect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  // a fixed random number for each glass block, so the wall stays put
  function hash(i, j, k) {
    var n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function polyN(n, jitter) {
    var out = [], off = rand(0, TAU);
    for (var i = 0; i < n; i++) {
      var a = off + (i / n) * TAU, r = 1 + rand(-jitter, jitter);
      out.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return out;
  }

  // the same glass, thicker: darker and richer, yellows turning amber (not olive)
  function darker(hex, k) {
    var h = hex.replace("#", "");
    var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min, hue = 0, sat = 0;
    if (d) {
      sat = d / (1 - Math.abs(2 * l - 1));
      hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      hue *= 60; if (hue < 0) hue += 360;
    }
    if (hue > 35 && hue < 75) hue -= 18 * (1 - k);
    l *= k; sat = Math.min(1, sat * 1.15);
    var C = (1 - Math.abs(2 * l - 1)) * sat, X = C * (1 - Math.abs(((hue / 60) % 2) - 1)), m = l - C / 2;
    var rgb = hue < 60 ? [C, X, 0] : hue < 120 ? [X, C, 0] : hue < 180 ? [0, C, X] : hue < 240 ? [0, X, C] : hue < 300 ? [X, 0, C] : [C, 0, X];
    return "#" + rgb.map(function (v) { return ("0" + Math.round((v + m) * 255).toString(16)).slice(-2); }).join("");
  }

  function mixHex(hexA, hexB, amt) {
    function p(h) { h = h.replace("#", ""); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    var A = p(hexA), B = p(hexB);
    return "#" + A.map(function (v, i) { return ("0" + Math.round(v + (B[i] - v) * amt).toString(16)).slice(-2); }).join("");
  }

  function Kaleidoscope(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.o = Object.assign(
      {
        segments: 12,
        palette: ["#eb94b2", "#69c9ab", "#98a4eb", "#e5bf6c"],
        count: 44,
        sparkles: 8,
        background: "#0b0a10",
        alpha: 0.55,
        speed: 1,
        maxDpr: 1.75,
        sizeScale: 1,
        pointer: true,
        static: false, // freeze the pattern; only hover colour changes animate
        light: false, // white light behind the glass instead of a dark field
        jewel: false, // glowing glass jewels lit from behind, in a dark tube
        tiles: false // soft pastel glass, each mirror wedge its own pane with amber seams
      },
      options || {}
    );
    if (this.o.segments % 2) this.o.segments += 1;
    this.theta = TAU / this.o.segments;

    this.src = document.createElement("canvas");
    this.sctx = this.src.getContext("2d");
    // glints: white light off the glass, drawn on top (white can't show through a multiply)
    this.hl = document.createElement("canvas");
    // glass blocks: the pattern is drawn here first, softened, then seen through the blocks
    this.base = document.createElement("canvas");
    this.bctx = this.base.getContext("2d");
    this.chain = [];
    this.pastel = this.o.palette.map(function (c) { return mixHex(c, "#ffffff", 0.3); });
    this.hctx = this.hl.getContext("2d");
    this.rims = this.o.palette.map(function (c) { return mixHex(c, "#2a1d16", 0.42); });
    this.thin = this.o.palette.map(function (c) { return mixHex(c, "#ffffff", 0.45); });
    // jewels: hot centre where the light comes through, deep colour toward the cut edges
    this.hot = this.o.palette.map(function (c) { return mixHex(mixHex(c, "#ffe2a8", 0.35), "#ffffff", 0.35); });
    this.deep = this.o.palette.map(function (c) { return darker(c, 0.5); });
    this.edge = this.o.palette.map(function (c) { return darker(c, 0.2); });

    this.focus = -1;
    this.t = rand(0, 500);
    this.rot = rand(0, TAU);
    this.rotVel = 1;
    this.zoom = 1;
    this.px = 0; this.py = 0; this.tpx = 0; this.tpy = 0;
    this.visible = true;
    this.t0 = this.t;
    this.rot0 = this.rot;

    this.shapes = [];
    for (var i = 0; i < this.o.count; i++) this.shapes.push(this._makeShape(i % this.o.palette.length));
    for (var j = 0; j < this.o.sparkles; j++) this.shapes.push(this._makeShape(-1));

    var self = this;
    this.resize();
    if (global.ResizeObserver) {
      new ResizeObserver(function () { self.resize(); if (reduceMotion) self.render(0); }).observe(canvas);
    } else {
      global.addEventListener("resize", function () { self.resize(); });
    }
    if (global.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        self.visible = entries[0].isIntersecting;
      }).observe(canvas);
    }
    if (this.o.pointer && !reduceMotion) {
      global.addEventListener("pointermove", function (e) {
        self.tpx = clamp((e.clientX / global.innerWidth - 0.5) * 2, -1, 1);
        self.tpy = clamp((e.clientY / global.innerHeight - 0.5) * 2, -1, 1);
      }, { passive: true });
    }

    this._last = performance.now();
    this._loop = this._loop.bind(this);
    if (reduceMotion) this.render(0);
    else requestAnimationFrame(this._loop);
  }

  Kaleidoscope.prototype._makeShape = function (color) {
    var J = this.o.jewel;
    var LIST = this.o.tiles ? TTYPES : J ? JTYPES : TYPES;
    var type = color < 0 ? "circle" : LIST[Math.floor(Math.random() * LIST.length)];
    var base = type === "gem" ? polyN(Math.random() < 0.5 ? 6 : 8, 0.06) :
      J && type === "shard" ? chip([[1.3, 0], [-0.4, 0.75], [-0.75, -0.45]]) :
      type === "tri" ? [[1, 0], [-0.5, 0.87], [-0.5, -0.87]] :
      type === "diamond" ? [[1, 0], [0, 0.55], [-1, 0], [0, -0.55]] :
      type === "shard" ? [[1.7, 0], [-0.6, 0.26], [-0.6, -0.26]] : null;
    return {
      pts: base ? chip(base) : null,
      glint: rand(0, TAU),
      type: type,
      color: color,
      r0: this.o.tiles ? rand(0.02, 0.74) : rand(0.04, 0.98),
      rAmp: rand(0.03, 0.2),
      rSpd: rand(0.12, 0.45),
      a0: rand(-0.2, 1.2),
      aSpd: rand(-0.05, 0.05),
      size: color < 0 ? rand(0.006, 0.014) : rand(0.03, 0.12) * (type === "ring" ? 1.3 : 1) * this.o.sizeScale,
      petals: Math.random() < 0.5 ? 4 : 5,
      aspect: rand(0.75, 1.3),
      spin: rand(-0.5, 0.5),
      phase: rand(0, TAU),
      w: 0
    };
  };

  Kaleidoscope.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    this.w = Math.max(1, rect.width);
    this.h = Math.max(1, rect.height);
    this.dpr = Math.min(global.devicePixelRatio || 1, this.o.maxDpr);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this._dirty = true;
    this.R = Math.hypot(this.w, this.h) / 2 + 2;
    this.ds = Math.min(this.dpr, 1.5);
    var span = Math.min(this.theta + 0.02, Math.PI / 2);
    if (this.o.tiles) {
      this.base.width = this.canvas.width;
      this.base.height = this.canvas.height;
      // on sharp screens, one halving: a touch of softness without looking out of focus
      this.chain = [];
      var cw = this.canvas.width, chh = this.canvas.height, stop = this.w * 0.9;
      while (cw / 2 >= stop) {
        cw = Math.max(1, Math.round(cw / 2)); chh = Math.max(1, Math.round(chh / 2));
        var cv = document.createElement("canvas");
        cv.width = cw; cv.height = chh;
        this.chain.push(cv);
      }
    }
    this.src.width = this.hl.width = Math.ceil(this.R * this.ds);
    this.src.height = this.hl.height = Math.ceil(this.R * Math.sin(span) * this.ds) + 2;
  };

  Kaleidoscope.prototype.setFocus = function (i) {
    this.focus = i;
    this._settled = false;
    if (reduceMotion) {
      for (var k = 0; k < this.shapes.length; k++) {
        var s = this.shapes[k];
        s.w = i < 0 ? 0 : s.color === i ? 1 : -1;
      }
      this.render(0);
    }
  };

  /** Turn the tube: v is any number (e.g. scroll progress); the pattern follows it. */
  Kaleidoscope.prototype.setTurn = function (v) {
    this.rot = this.rot0 + v * 1.1;
    this.t = this.t0 + v * 9;
    this._dirty = true;
    if (reduceMotion) this.render(0);
  };

  /** Spin up and zoom in; resolves when the flourish is done. */
  Kaleidoscope.prototype.burst = function (duration) {
    var self = this;
    duration = duration || 650;
    if (reduceMotion) return Promise.resolve();
    return new Promise(function (resolve) {
      self._burst = { start: performance.now(), dur: duration, done: resolve };
    });
  };

  Kaleidoscope.prototype._loop = function (now) {
    var dt = Math.min(0.05, (now - this._last) / 1000);
    this._last = now;
    if (this._burst) {
      var p = clamp((now - this._burst.start) / this._burst.dur, 0, 1);
      this.rotVel = 1 + 14 * p * p;
      this.zoom = 1 + 1.1 * p * p;
      if (p >= 1) { var done = this._burst.done; this._burst = null; done(); }
    }
    if (this.visible && (!this.o.static || this._burst || this._dirty || !this._settled)) this.render(dt);
    requestAnimationFrame(this._loop);
  };

  Kaleidoscope.prototype._drawShape = function (c, s, x, y, size, rot) {
    c.beginPath();
    switch (s.type) {
      case "circle":
      case "bead":
        c.arc(x, y, size * (s.type === "bead" ? 0.62 : 1), 0, TAU);
        c.fill();
        break;
      case "squircle":
      case "pill":
      case "bands":
        var bw = size * 2 * (s.type === "pill" ? 1.25 : s.aspect), bh = size * 2 * (s.type === "pill" ? 0.6 : 1 / s.aspect);
        c.save();
        c.translate(x, y);
        c.rotate(rot);
        c.beginPath();
        rrect(c, -bw / 2, -bh / 2, bw, bh, s.type === "pill" ? bh / 2 : Math.min(bw, bh) * 0.32);
        if (s.type === "bands") {
          // stripes of every colour, softly running into each other
          var lg = c.createLinearGradient(0, -bh / 2, 0, bh / 2), P = this.pastel;
          for (var b = 0; b < 4; b++) lg.addColorStop(b / 3, P[(s.color + b) % P.length]);
          c.fillStyle = lg;
        }
        c.fill();
        c.restore();
        break;
      case "ring":
        c.lineWidth = size * 0.2;
        c.arc(x, y, size, 0, TAU);
        c.stroke();
        break;
      case "petal":
        c.ellipse(x, y, size, size * 0.38, rot, 0, TAU);
        c.fill();
        break;
      case "tri":
      case "diamond":
      case "shard":
        var pts = s.pts;
        var cs = Math.cos(rot), sn = Math.sin(rot);
        for (var i = 0; i < pts.length; i++) {
          var px = pts[i][0] * size, py = pts[i][1] * size;
          var X = x + px * cs - py * sn, Y = y + px * sn + py * cs;
          if (i === 0) c.moveTo(X, Y); else c.lineTo(X, Y);
        }
        c.closePath();
        c.fill();
        break;
    }
  };

  // a jewel's outline as a path (no fill)
  Kaleidoscope.prototype._jpath = function (c, s, x, y, size, rot) {
    var cs = Math.cos(rot), sn = Math.sin(rot);
    function P(px, py) { return [x + (px * cs - py * sn) * size, y + (px * sn + py * cs) * size]; }
    c.beginPath();
    var i, p;
    switch (s.type) {
      case "bead":
        c.arc(x, y, size * 0.7, 0, TAU);
        break;
      case "leaf":
        c.ellipse(x, y, size * 1.15, size * 0.5, rot, 0, TAU);
        break;
      case "drop":
        p = P(1.2, 0); c.moveTo(p[0], p[1]);
        var q1 = P(0.1, 0.75), q2 = P(-0.7, 0.62), e = P(-0.7, 0);
        c.bezierCurveTo(q1[0], q1[1], q2[0], q2[1], e[0], e[1]);
        q1 = P(-0.7, -0.62); q2 = P(0.1, -0.75); p = P(1.2, 0);
        c.bezierCurveTo(q1[0], q1[1], q2[0], q2[1], p[0], p[1]);
        break;
      case "heart":
        p = P(0.95, 0); c.moveTo(p[0], p[1]);
        var a1 = P(0.1, 1.05), a2 = P(-1.05, 0.9), m = P(-0.45, 0);
        var b1 = P(-1.05, -0.9), b2 = P(0.1, -1.05);
        var mm = P(-0.95, 0.45), mm2 = P(-0.95, -0.45);
        c.bezierCurveTo(a1[0], a1[1], a2[0], a2[1], mm[0], mm[1]);
        c.quadraticCurveTo(m[0], m[1], mm2[0], mm2[1]);
        c.bezierCurveTo(b1[0], b1[1], b2[0], b2[1], p[0], p[1]);
        break;
      case "flower":
        for (i = 0; i < s.petals; i++) {
          var a = rot + (i / s.petals) * TAU;
          var px = x + Math.cos(a) * size * 0.5, py = y + Math.sin(a) * size * 0.5;
          c.moveTo(px + size * 0.52, py);
          c.arc(px, py, size * 0.52, 0, TAU);
        }
        break;
      default:
        for (i = 0; i < s.pts.length; i++) {
          p = P(s.pts[i][0], s.pts[i][1]);
          if (i === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]);
        }
        c.closePath();
    }
  };

  // one glass jewel, lit from behind: glowing, hot in the middle, dark at the cut edge, with a shine
  Kaleidoscope.prototype._jewel = function (c, s, x, y, size, rot, alpha, dim, boost) {
    var ci = s.color, ds = this.ds;
    var lx = x + Math.cos(s.glint) * size * 0.28, ly = y + Math.sin(s.glint) * size * 0.28;
    var reach = size * (s.type === "leaf" || s.type === "drop" || s.type === "flower" ? 1.15 : 0.95);
    var g = c.createRadialGradient(lx, ly, 0, x, y, reach);
    g.addColorStop(0, this.hot[ci]);
    g.addColorStop(0.38, this.o.palette[ci]);
    g.addColorStop(0.82, this.deep[ci]);
    g.addColorStop(1, this.edge[ci]);
    // the dark cut edge: stroked first, twice as wide, so the fill covers its inner half
    // (a flower then shows only its outside edge, not every petal's circle)
    this._jpath(c, s, x, y, size, rot);
    c.globalAlpha = alpha * 0.8;
    c.strokeStyle = this.edge[ci];
    c.lineWidth = Math.max(1.2, size * 0.1);
    c.lineJoin = "round";
    c.stroke();
    c.globalAlpha = alpha;
    c.fillStyle = g;
    c.shadowColor = this.o.palette[ci];
    c.shadowBlur = size * ds * (0.5 + 0.6 * boost) * (1 - dim);
    c.fill();
    c.shadowBlur = 0;
    // cut facets: alternate light and dark triangles from the table to each corner
    if (s.pts && s.type === "gem") {
      var cs = Math.cos(rot), sn = Math.sin(rot), n = s.pts.length;
      c.save();
      c.clip();
      for (var i = 0; i < n; i++) {
        var A = s.pts[i], B = s.pts[(i + 1) % n];
        c.beginPath();
        c.moveTo(x + (A[0] * cs - A[1] * sn) * size, y + (A[0] * sn + A[1] * cs) * size);
        c.lineTo(x + (B[0] * cs - B[1] * sn) * size, y + (B[0] * sn + B[1] * cs) * size);
        c.lineTo(x + (B[0] * cs - B[1] * sn) * size * 0.42, y + (B[0] * sn + B[1] * cs) * size * 0.42);
        c.lineTo(x + (A[0] * cs - A[1] * sn) * size * 0.42, y + (A[0] * sn + A[1] * cs) * size * 0.42);
        c.closePath();
        c.globalAlpha = alpha * (i % 2 ? 0.22 : 0.16);
        c.fillStyle = i % 2 ? "#000000" : "#ffffff";
        c.fill();
      }
      c.restore();
    } else if (s.type === "flower") {
      // the heart of the flower
      c.globalAlpha = alpha * 0.9;
      c.fillStyle = this.hot[ci];
      c.beginPath();
      c.arc(x, y, size * 0.22, 0, TAU);
      c.fill();
    }
    // shine: a soft spot of white light on the near side
    var sa = s.glint + Math.PI, hr = size * (s.type === "bead" ? 0.7 : 0.6);
    var sx = x + Math.cos(sa) * hr * 0.42, sy = y + Math.sin(sa) * hr * 0.42;
    var sg = c.createRadialGradient(sx, sy, 0, sx, sy, size * 0.42);
    sg.addColorStop(0, "rgba(255,255,255,0.75)");
    sg.addColorStop(0.4, "rgba(255,255,255,0.22)");
    sg.addColorStop(1, "rgba(255,255,255,0)");
    c.globalAlpha = 1 - 0.85 * dim;
    c.fillStyle = sg;
    this._jpath(c, s, x, y, size, rot);
    c.fill();
  };

  // the edge of a piece, as a path to stroke
  Kaleidoscope.prototype._outline = function (c, s, x, y, size, rot) {
    c.beginPath();
    if (s.type === "circle" || s.type === "bead") c.arc(x, y, size * (s.type === "bead" ? 0.62 : 1), 0, TAU);
    else if (s.type === "petal") c.ellipse(x, y, size, size * 0.38, rot, 0, TAU);
    else if (s.pts) {
      var cs = Math.cos(rot), sn = Math.sin(rot);
      for (var i = 0; i < s.pts.length; i++) {
        var px = s.pts[i][0] * size, py = s.pts[i][1] * size;
        var X = x + px * cs - py * sn, Y = y + px * sn + py * cs;
        if (i === 0) c.moveTo(X, Y); else c.lineTo(X, Y);
      }
      c.closePath();
    }
    c.stroke();
  };

  Kaleidoscope.prototype.render = function (dt) {
    var o = this.o, ctx = o.tiles ? this.bctx : this.ctx, sctx = this.sctx;
    var R = this.R, theta = this.theta;

    this._dirty = false;
    if (o.static) {
      // Pattern stays put; only the exit flourish spins it.
      if (this._burst) this.rot += dt * 0.045 * (this.rotVel - 1);
    } else {
      this.t += dt * o.speed * this.rotVel;
      this.rot += dt * 0.045 * this.rotVel;
      this.px += (this.tpx - this.px) * 0.035;
      this.py += (this.tpy - this.py) * 0.035;
    }
    var settled = true;
    var t = this.t;

    // 1. Paint the source wedge.
    sctx.setTransform(this.ds, 0, 0, this.ds, 0, 0);
    sctx.globalCompositeOperation = "source-over";
    sctx.clearRect(0, 0, this.src.width, this.src.height);
    this.hctx.setTransform(this.ds, 0, 0, this.ds, 0, 0);
    this.hctx.clearRect(0, 0, this.hl.width, this.hl.height);
    // Dark field: colours add up like light. Backlit: they filter it like tinted glass.
    sctx.globalCompositeOperation = o.jewel || o.tiles ? "source-over" : o.light ? "multiply" : "lighter";

    var k = Math.min(1, dt * 4);
    for (var i = 0; i < this.shapes.length; i++) {
      var s = this.shapes[i];
      var target = this.focus < 0 ? 0 : s.color === this.focus ? 1 : -1;
      if (dt > 0) s.w += (target - s.w) * k;
      if (Math.abs(target - s.w) > 0.004) settled = false;
      else s.w = target;
      var boost = Math.max(0, s.w), dim = Math.max(0, -s.w);

      var r = (s.r0 + Math.sin(t * s.rSpd + s.phase) * s.rAmp + this.py * 0.04) * R;
      var af = s.a0 + t * s.aSpd;
      af = (((af + 0.2) % 1.4) + 1.4) % 1.4 - 0.2;
      var sq = 1;
      if (o.tiles) {
        // Near a mirror the glass sinks into it: a piece speeds up as it nears the seam
        // and is pressed flat against it, meeting its own reflection there.
        var u = (af - 0.5) * 2, au = Math.abs(u), K = 0.36;
        if (au <= 1) { af = 0.5 + 0.5 * (u * (1 + K) - K * u * u * u); sq = 1 + K - 3 * K * u * u; }
        else { af = 0.5 + 0.5 * (u < 0 ? -1 : 1) * (1 + (au - 1) * (1 - 2 * K)); sq = 1 - 2 * K; }
        sq = Math.max(0.22, sq);
      }
      var a = af * theta;
      var x = r * Math.cos(a), y = r * Math.sin(a);
      var size = s.size * R * (1 + 0.5 * boost) * (0.88 + 0.12 * Math.sin(t * 0.7 + s.phase));

      if (s.color < 0 && (o.light || o.jewel)) continue; // no sparkles against white light
      if (o.jewel) {
        this._jewel(sctx, s, x, y, size, t * s.spin + s.phase, o.alpha * (1 - 0.8 * dim) * (0.85 + 0.15 * boost), dim, boost);
        continue;
      }
      var color = s.color < 0 ? "#ffffff" : o.palette[s.color];
      var rot = t * s.spin + s.phase;
      var alpha = (s.color < 0 ? 0.7 : o.alpha) * (1 - 0.78 * dim) * (0.75 + 0.35 * boost);
      sctx.globalAlpha = alpha;
      if (o.tiles) {
        sctx.fillStyle = this.pastel[s.color];
        // squash across the seam direction (along the circle), not along the radius
        sctx.save();
        sctx.translate(x, y);
        sctx.rotate(a);
        sctx.scale(1, sq);
        sctx.rotate(-a);
        this._drawShape(sctx, s, 0, 0, size, rot);
        sctx.restore();
      } else if (o.light && s.color >= 0) {
        // the glass: thinner (lighter) toward one side, full colour at the far edge
        var gx = x - Math.cos(s.glint) * size * 0.35, gy = y - Math.sin(s.glint) * size * 0.35;
        var fill = sctx.createRadialGradient(gx, gy, size * 0.05, x, y, size * (s.type === "shard" ? 1.7 : 1.05));
        fill.addColorStop(0, this.thin[s.color]);
        fill.addColorStop(1, color);
        sctx.fillStyle = fill;
        sctx.strokeStyle = color;
        this._drawShape(sctx, s, x, y, size, rot);
        // the rim, where light bends at the edge of the glass
        if (s.type !== "ring") {
          sctx.globalAlpha = alpha * 0.38;
          sctx.strokeStyle = this.rims[s.color];
          sctx.lineWidth = Math.max(0.7, size * (s.type === "bead" ? 0.08 : 0.045));
          sctx.lineJoin = "round";
          this._outline(sctx, s, x, y, size, rot);
        }
        // a glint of white on the near side: a curved streak on round glass, a short one on flat glass
        var hctx = this.hctx, hr = s.type === "bead" ? size * 0.62 : size;
        var ga = s.glint + Math.PI;
        hctx.globalAlpha = (1 - 0.8 * dim) * (s.type === "bead" || s.type === "circle" ? 0.6 : 0.3);
        hctx.strokeStyle = "#ffffff";
        hctx.lineCap = "round";
        hctx.lineWidth = Math.max(0.8, hr * (s.type === "bead" ? 0.13 : 0.07));
        hctx.beginPath();
        if (s.type === "bead" || s.type === "circle" || s.type === "ring") hctx.arc(x, y, hr * 0.7, ga - 0.55, ga + 0.45);
        else {
          var gx2 = x + Math.cos(ga) * hr * 0.3, gy2 = y + Math.sin(ga) * hr * 0.3, ta = ga + Math.PI / 2;
          hctx.moveTo(gx2 - Math.cos(ta) * hr * 0.18, gy2 - Math.sin(ta) * hr * 0.18);
          hctx.lineTo(gx2 + Math.cos(ta) * hr * 0.18, gy2 + Math.sin(ta) * hr * 0.18);
        }
        hctx.stroke();
      } else {
        sctx.fillStyle = color;
        sctx.strokeStyle = color;
        this._drawShape(sctx, s, x, y, size, rot);
      }
    }

    this._settled = settled;

    // 2. Rotate + mirror the wedge around the centre.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (o.jewel) {
      // the far end of the tube, lit from behind: a warm glow in the middle fading into the dark
      var jx = this.canvas.width / 2, jy = this.canvas.height / 2, jr = Math.hypot(jx, jy);
      var jg = ctx.createRadialGradient(jx, jy, 0, jx, jy, jr);
      jg.addColorStop(0, "#fff4dc");
      jg.addColorStop(0.05, "#ffd27a");
      jg.addColorStop(0.2, "#b0601f");
      jg.addColorStop(0.45, "#3a1a0c");
      jg.addColorStop(1, "#0b0605");
      ctx.fillStyle = jg;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    } else if (o.light) {
      // A bright lamp behind the glass: white hot in the middle, softly warmer outward.
      var cx = this.canvas.width / 2, cy = this.canvas.height / 2;
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(cx, cy));
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.55, "#fffdf8");
      g.addColorStop(1, "#f1ebdf");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    } else if (o.background) {
      ctx.fillStyle = o.background;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    } else {
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    ctx.setTransform(this.dpr, 0, 0, this.dpr, (this.w / 2) * this.dpr, (this.h / 2) * this.dpr);
    ctx.scale(this.zoom, this.zoom);
    ctx.rotate(this.rot + this.px * 0.3);

    var sw = this.src.width / this.ds, sh = this.src.height / this.ds, eps = 0.004;
    for (var n = 0; n < o.segments; n++) {
      ctx.save();
      if (n % 2 === 0) {
        ctx.rotate(n * theta);
      } else {
        ctx.rotate((n + 1) * theta);
        ctx.scale(1, -1);
      }
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R, -eps, theta + eps);
      ctx.closePath();
      ctx.clip();
      if (o.light && !o.tiles) ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(this.src, 0, 0, sw, sh);
      if (o.light && !o.tiles) {
        ctx.globalCompositeOperation = "screen";
        ctx.drawImage(this.hl, 0, 0, sw, sh);
      }
      ctx.restore();
    }
    if (o.jewel) {
      // the mirrors' edges catch the light
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = "rgba(255, 214, 160, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var mj = 0; mj < o.segments; mj += 2) {
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(mj * theta) * R, Math.sin(mj * theta) * R);
      }
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
    }
    if (o.light && !o.tiles) {
      // faint seams where the mirrors meet
      ctx.globalCompositeOperation = "multiply";
      ctx.strokeStyle = "rgba(120, 100, 90, 0.07)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (var m = 0; m < o.segments; m += 2) {
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(m * theta) * R, Math.sin(m * theta) * R);
      }
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
    }
    if (o.tiles) this._blocks();
  };

  // glass panels along the mirrors: each wedge of the kaleidoscope is its own pane,
  // with a soft groove and an amber seam where the mirrors meet
  Kaleidoscope.prototype._blocks = function () {
    var c = this.ctx, W = this.canvas.width, H = this.canvas.height, d = this.dpr, o = this.o;
    var src = this.base, sw = W, sh = H;
    for (var k = 0; k < this.chain.length; k++) {
      var cv = this.chain[k], cc = cv.getContext("2d");
      cc.imageSmoothingQuality = "high";
      cc.clearRect(0, 0, cv.width, cv.height);
      cc.drawImage(src, 0, 0, sw, sh, 0, 0, cv.width, cv.height);
      src = cv; sw = cv.width; sh = cv.height;
    }
    var cx = W / 2, cy = H / 2, R = Math.hypot(cx, cy), th = this.theta;
    var a0 = this.rot + this.px * 0.3, n, a, m;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.fillStyle = "#fbf6ee";
    c.fillRect(0, 0, W, H);
    for (n = 0; n < o.segments; n++) {
      a = a0 + n * th;
      c.save();
      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, R, a - 0.002, a + th + 0.002);
      c.closePath();
      c.clip();
      c.drawImage(src, 0, 0, sw, sh, 0, 0, W, H);
      c.setTransform(1, 0, 0, 1, 0, 0);
      // a sheen across the pane: brighter on one side, a touch warmer on the other
      var g = c.createLinearGradient(cx + Math.cos(a) * R * 0.3, cy + Math.sin(a) * R * 0.3,
        cx + Math.cos(a + th) * R * 0.3, cy + Math.sin(a + th) * R * 0.3);
      g.addColorStop(0, "rgba(255,255,255,0.26)");
      g.addColorStop(0.4, "rgba(255,255,255,0)");
      g.addColorStop(1, "rgba(140,90,40,0.06)");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.restore();
    }
    // a soft groove along each seam, where the pattern sinks out of sight
    // (`seams` 0..1 fades the seams, e.g. when other dividers are drawn on top)
    var sv = this.seams == null ? 1 : this.seams;
    if (sv <= 0.001) return;
    c.globalAlpha = sv;
    var gw = Math.min(W, H) * 0.022;
    for (n = 0; n < o.segments; n++) {
      a = a0 + n * th;
      c.save();
      c.translate(cx, cy);
      c.rotate(a);
      var gg = c.createLinearGradient(0, -gw, 0, gw);
      gg.addColorStop(0, "rgba(120,70,30,0)");
      gg.addColorStop(0.5, "rgba(120,70,30,0.26)");
      gg.addColorStop(1, "rgba(120,70,30,0)");
      c.fillStyle = gg;
      c.fillRect(0, -gw, R, gw * 2);
      c.restore();
    }
    // the seams: amber, with a thin line of light just beside each
    c.lineCap = "round";
    for (var pass = 0; pass < 2; pass++) {
      c.beginPath();
      for (n = 0; n < o.segments; n++) {
        a = a0 + n * th + (pass ? 0.012 : 0);
        c.moveTo(cx + Math.cos(a) * 3 * d, cy + Math.sin(a) * 3 * d);
        c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      }
      c.strokeStyle = pass ? "rgba(255,255,255,0.6)" : "rgba(226,150,50,0.85)";
      c.lineWidth = (pass ? 1 : 2) * d;
      c.stroke();
    }
    // where the mirrors meet, a small bright point
    var hg = c.createRadialGradient(cx, cy, 0, cx, cy, 10 * d);
    hg.addColorStop(0, "rgba(255,255,255,0.9)");
    hg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = hg;
    c.fillRect(cx - 10 * d, cy - 10 * d, 20 * d, 20 * d);
  };

  /** Mix a hex colour toward another hex colour (amt 0..1). */
  Kaleidoscope.mix = function (hexA, hexB, amt) {
    function p(h) { h = h.replace("#", ""); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    var A = p(hexA), B = p(hexB);
    return "#" + A.map(function (v, i) {
      var m = Math.round(v + (B[i] - v) * amt);
      return ("0" + m.toString(16)).slice(-2);
    }).join("");
  };

  Kaleidoscope.reduceMotion = reduceMotion;
  global.Kaleidoscope = Kaleidoscope;
})(window);
