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
        light: false // white light behind the glass instead of a dark field
      },
      options || {}
    );
    if (this.o.segments % 2) this.o.segments += 1;
    this.theta = TAU / this.o.segments;

    this.src = document.createElement("canvas");
    this.sctx = this.src.getContext("2d");
    // glints: white light off the glass, drawn on top (white can't show through a multiply)
    this.hl = document.createElement("canvas");
    this.hctx = this.hl.getContext("2d");
    this.rims = this.o.palette.map(function (c) { return mixHex(c, "#2a1d16", 0.42); });
    this.thin = this.o.palette.map(function (c) { return mixHex(c, "#ffffff", 0.45); });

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
    var type = color < 0 ? "circle" : TYPES[Math.floor(Math.random() * TYPES.length)];
    var base = type === "tri" ? [[1, 0], [-0.5, 0.87], [-0.5, -0.87]] :
      type === "diamond" ? [[1, 0], [0, 0.55], [-1, 0], [0, -0.55]] :
      type === "shard" ? [[1.7, 0], [-0.6, 0.26], [-0.6, -0.26]] : null;
    return {
      pts: base ? chip(base) : null,
      glint: rand(0, TAU),
      type: type,
      color: color,
      r0: rand(0.04, 0.98),
      rAmp: rand(0.03, 0.2),
      rSpd: rand(0.12, 0.45),
      a0: rand(-0.2, 1.2),
      aSpd: rand(-0.05, 0.05),
      size: color < 0 ? rand(0.006, 0.014) : rand(0.03, 0.12) * (type === "ring" ? 1.3 : 1) * this.o.sizeScale,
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
    var o = this.o, ctx = this.ctx, sctx = this.sctx;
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
    sctx.globalCompositeOperation = o.light ? "multiply" : "lighter";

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
      var a = af * theta;
      var x = r * Math.cos(a), y = r * Math.sin(a);
      var size = s.size * R * (1 + 0.5 * boost) * (0.88 + 0.12 * Math.sin(t * 0.7 + s.phase));

      if (s.color < 0 && o.light) continue; // no sparkles against white light
      var color = s.color < 0 ? "#ffffff" : o.palette[s.color];
      var rot = t * s.spin + s.phase;
      var alpha = (s.color < 0 ? 0.7 : o.alpha) * (1 - 0.78 * dim) * (0.75 + 0.35 * boost);
      sctx.globalAlpha = alpha;
      if (o.light && s.color >= 0) {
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
    if (o.light) {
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
      if (o.light) ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(this.src, 0, 0, sw, sh);
      if (o.light) {
        ctx.globalCompositeOperation = "screen";
        ctx.drawImage(this.hl, 0, 0, sw, sh);
      }
      ctx.restore();
    }
    if (o.light) {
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
