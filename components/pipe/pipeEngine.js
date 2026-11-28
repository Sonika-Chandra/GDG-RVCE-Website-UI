// Glass pipe navigation engine.
// Draws the pipe, the floating icon bubbles, the small coloured bubbles, the
// liquid and the hover labels on one <canvas>. React (PipeNav.tsx) owns the
// real, accessible links; this file only draws and reports where the bubbles are.
//
// Key ideas (see the design note):
// - Everything lives in "pipe coordinates": s = distance along the pipe,
//   t = distance across it. map(s, t) turns them into screen x, y.
// - Scrolling the first FLOW pixels slides the bubbles from the top pipe
//   round the bend into the side pipe, which stays fixed on screen.
// - Clicking an icon "flushes" the pipe: its colour floods the whole pipe, the
//   small bubbles rush downstream and the other icons are swept away, then
//   they pop back in once the new page is showing.

export class PipeEngine {
  constructor(canvas, opts) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = opts; // { current, pipeWidth, segs, onHits, logoSrc }
    this.SEGS = opts.segs;
    this.GREY = { rgb: [154, 160, 166], dark: '#3C4043' };
    this.CURRENT = opts.current;
    this.FLOW = 140; // px of scrolling for the bubbles to flow into the side pipe
    this.hover = -1;
    this.scrollY = 0; this.lastScrollY = 0; this.slosh = 0;
    this.p = 0; this.frame = 0;
    this.lastHits = '';
    this.parts = []; this.trans = null; this.liq = null;
    this.flush = null; // the flush animation after a click (see pop)
    this.tint = false; this.tintRGB = [66, 133, 244]; this.tintMix = 0;
    this.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.logoImg = new Image(); this.logoImg.src = opts.logoSrc;
    this.needsBuild = true;
    this.lite = false; // Simple mode: fewer bubbles, half the frame rate, lower resolution
    this.tick = 0;
  }

  // Simple mode on/off (set by PipeNav from the "lite" class on <html>)
  setLite(v) { if (v !== this.lite) { this.lite = v; this.needsBuild = true; } }

  font(fs) { return '700 ' + fs + 'px Fredoka, "Arial Rounded MT Bold", sans-serif'; }

  setCurrent(i) { this.CURRENT = i; }
  // Tint the liquid and small bubbles with one colour: PipeNav sets this to the
  // current page's colour. The colour fades smoothly when it changes.
  // Pass null to go back to the four colours along the pipe.
  setTint(rgb) { if (rgb) this.tintRGB = rgb; this.tint = !!rgb; }
  setScroll(y) { this.scrollY = y; }
  resize() { this.needsBuild = true; }

  start() {
    const loop = () => {
      if (this.needsBuild) this.build();
      // Simple mode draws every other frame (30 per second instead of 60)
      this.tick++;
      if (!document.hidden && (!this.lite || this.tick % 2 === 0)) { this.update(); this.draw(); }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() { cancelAnimationFrame(this.raf); clearTimeout(this.navT); }

  // Pop the bubble, flush the pipe with its colour, then call go().
  pop(i, go) {
    const k = this.icons && this.icons[i];
    if (!k || this.reduce) { go(); return; }
    const sg = this.SEGS[k.si];
    const m = this.map(k.s + k.ps, k.pt);
    for (let j = 0; j < 22; j++) {
      const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 4;
      this.parts.push({ x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 7, life: 40 + Math.random() * 30, rgb: sg.rgb });
    }
    this.trans = { si: k.si, s: k.s + k.ps, age: 0 };
    this.flush = { keep: i, age: 0 };
    clearTimeout(this.navT); this.navT = setTimeout(go, 600);
  }

  // THREE LAYOUTS, picked from the window size:
  //  'full' (laptops, tablets): pipe across the top that flows into the side pipe as you scroll
  //  'top'  (phone held upright): a fixed horizontal pipe across the top, always visible,
  //          with the names under the icons, like a tab bar; nothing flows
  //  'side' (phone held sideways, short screens): only the side pipe, like a laptop
  //          after scrolling, along the short edge of the screen
  static mode(width, height) {
    if (width < 640 && height >= width) return 'top';
    if (width < 600 || (height < 520 && width > height)) return 'side';
    return 'full';
  }

  // How much room the page must leave for the pipe:
  // spacer = space at the top, pad = space on the right, bar = height of the top bar (top mode)
  static layout(width, height, pipeWidth) {
    const mode = PipeEngine.mode(width, height);
    if (mode === 'top') { const W = 50; return { mode, W, bar: 96, spacer: 104, pad: 20 }; }
    if (mode === 'side') { const W = 64; return { mode, W, bar: 0, spacer: 24, pad: W + 32 }; }
    const W = Math.min(pipeWidth ?? 108, Math.max(72, width * 0.088));
    return { mode, W, bar: 0, spacer: Math.round(16 + W + 44 + Math.max(20, Math.round(W * 0.31))), pad: W + 56 };
  }

  geom(width, height) {
    const L = PipeEngine.layout(width, height, this.opts.pipeWidth);
    const W = L.W, top = L.mode === 'top', narrow = L.mode === 'side';
    const TY = (top ? 8 : 16) + W / 2, R = Math.max(W * 0.95, 50);
    // In top mode the bend is pushed far off-screen, so the pipe just runs straight across
    const LX0 = -60, legX = top ? width + 600 : width - 20 - W / 2;
    const hLen = Math.max(60, legX - R - LX0), arc = R * Math.PI / 2;
    return { mode: L.mode, top, narrow, W, TY, R, LX0, legX, hLen, arc };
  }

  build() {
    this.needsBuild = false;
    const vw = this.cv.clientWidth || window.innerWidth, vh = this.cv.clientHeight || window.innerHeight;
    // Simple mode draws at normal resolution; phones otherwise draw at up to 1.5x (looks the same, much less work)
    const dpr = this.lite ? 1 : Math.min(window.innerWidth < 640 ? 1.5 : 2, window.devicePixelRatio || 1);
    this.cv.width = Math.round(vw * dpr); this.cv.height = Math.round(vh * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.vw = vw; this.vh = vh;
    const g = this.g = this.geom(vw, vh);
    this.iconR = g.W * 0.4; this.logoR = g.W * 0.41;
    this.minGap = this.iconR * 2 + (g.top ? 8 : 16); this.sc = 1;
    this.lf = g.top ? 13 : Math.max(20, Math.round(g.W * 0.31));
    const mk = (kind, si, idx, group) => ({ kind, si, idx, group, ph: [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28], fr: [0.6 + Math.random() * 0.5, 0.5 + Math.random() * 0.5, 0.4 + Math.random() * 0.4], ios: 0, iot: 0, ivs: 0, ivt: 0, ps: 0, pt: 0, la: 0, s: 0 });
    this.icons = [mk('logo', -1, 0, 'A'), mk('icon', 0, 1, 'A'), mk('icon', 1, 2, 'A'), mk('icon', 2, 3, 'A'), mk('icon', 3, 4, 'B')];
    // Ltot = length of pipe the small bubbles live in (top mode: just the visible width)
    const lim = g.W / 2 - 9, Ltot = this.Ltot = g.top ? vw + 140 : g.hLen + g.arc + vh + 200;
    this.Bub = [];
    const n = Math.round(Ltot / (this.lite ? 34 : 17)); // Simple mode: half the bubbles
    for (let i = 0; i < n; i++) {
      const r = 4.5 + Math.random() * Math.random() * 10;
      this.Bub.push({ s: Math.random() * Ltot, t: (Math.random() * 2 - 1) * Math.max(0, lim - r), r, vs: 0, vt: 0, tgt: null, wait: Math.floor(Math.random() * 120) });
    }
  }

  pos(s) {
    const g = this.g, y0 = this.y0;
    if (s <= g.hLen) return { x: g.LX0 + s, y: y0, tx: 1, ty: 0, a: 0 };
    if (s <= g.hLen + g.arc) {
      const th = (s - g.hLen) / g.R, cx = g.LX0 + g.hLen, cy = y0 + g.R;
      return { x: cx + g.R * Math.sin(th), y: cy - g.R * Math.cos(th), tx: Math.cos(th), ty: Math.sin(th), a: th };
    }
    return { x: g.LX0 + g.hLen + g.R, y: y0 + g.R + (s - g.hLen - g.arc), tx: 0, ty: 1, a: Math.PI / 2 };
  }
  map(s, t) { const p = this.pos(s); return { x: p.x - p.ty * t, y: p.y + p.tx * t, a: p.a, tx: p.tx }; }

  segRGB(si) { return si >= 0 && si < 4 ? this.SEGS[si].rgb : this.GREY.rgb; }
  colAt(s) {
    const base = this.colAtBase(s);
    if (this.tintMix < 0.01) return base;
    return base.map((v, j) => Math.round(v + (this.tintCol[j] - v) * this.tintMix));
  }

  colAtBase(s) {
    const b = this.bounds, F = 40;
    let i = 0; while (i < 3 && s >= b[i + 1]) i++;
    const c = this.SEGS[i].rgb;
    if (i < 3 && s > b[i + 1] - F) { const n = this.SEGS[i + 1].rgb, f = (s - (b[i + 1] - F)) / (2 * F); return c.map((v, j) => Math.round(v + (n[j] - v) * f)); }
    if (i > 0 && s < b[i] + F) { const p = this.SEGS[i - 1].rgb, f = 0.5 + (s - b[i]) / (2 * F); return p.map((v, j) => Math.round(v + (c[j] - v) * f)); }
    return c;
  }

  update() {
    this.tintMix += ((this.tint ? 1 : 0) - this.tintMix) * (this.reduce ? 1 : 0.06);
    const tc = this.tintCol || this.tintRGB;
    this.tintCol = tc.map((v, j) => v + (this.tintRGB[j] - v) * (this.reduce ? 1 : 0.05));
    const g = this.g, vh = this.vh;
    const target = g.top ? 0 : (g.narrow || this.reduce) ? 1 : Math.min(1, this.scrollY / this.FLOW);
    this.p += (target - this.p) * (this.reduce ? 1 : 0.16);
    const e = this.e = this.p * this.p * (3 - 2 * this.p);
    // The top pipe scrolls away a bit faster than the page, so it never sits over the text
    this.y0 = g.TY - this.scrollY * 1.4;
    if (g.narrow) this.y0 = g.TY - 10000;
    if (g.top) this.y0 = g.TY; // top mode: the pipe stays put while the page scrolls under it
    const vTop = Math.max(14, this.y0 + g.R + 14);
    const vAnchor = g.hLen + g.arc + (vTop - (this.y0 + g.R));
    const fit = Math.max(0.55, Math.min(1, (vh - Math.max(14, g.TY + g.R + 14) - 20) / (5 * this.minGap)));
    this.sc = 1 + (fit - 1) * e;
    const spacing = Math.max(this.minGap * fit, Math.min(g.W * 1.1, (vh - vTop - 30) / 5));
    const pad = 82;
    const a0 = pad + this.logoR * 2 + 50, a1 = g.hLen - 50;
    this.icons.forEach((k) => {
      let sH;
      if (g.top) {
        // top mode: logo at the left, the four icons spread evenly across the screen
        const xL = 12 + this.logoR, xR = this.vw - 14 - this.iconR;
        sH = (xL + (xR - xL) * k.idx / 4) - g.LX0;
      } else if (k.kind === 'logo') sH = pad + this.logoR;
      else sH = a0 + (a1 - a0) * (k.idx - 0.5) / 4;
      const sV = vAnchor + this.logoR * fit + k.idx * spacing;
      k.s = sH + (sV - sH) * e;
    });
    this.shift = g.top ? 0 : this.icons[0].s - (pad + this.logoR);
    const ic = this.icons;
    this.bounds = [-1e9, (ic[1].s + ic[2].s) / 2, (ic[2].s + ic[3].s) / 2, (ic[3].s + ic[4].s) / 2, 1e9];
    const v = this.scrollY - this.lastScrollY; this.lastScrollY = this.scrollY;
    this.slosh += (Math.max(-22, Math.min(22, v * 0.9)) - this.slosh) * 0.08;
    if (!this.reduce) this.step();
    this.stepFX();
    const intro = this.frame < 330 && e < 0.3;
    this.icons.forEach((k, i) => {
      // top mode keeps the names showing under the icons, like a tab bar
      const want = (this.hover === i || intro || this.g.top) && !this.flush ? 1 : 0;
      k.la += (want - k.la) * (this.reduce ? 1 : 0.15);
    });
    this.updateHits();
  }

  step() {
    this.frame++;
    const f = this.frame, g = this.g, lim = g.W / 2 - 8;
    const hotSeg = this.hover >= 1 && this.hover <= 4 ? this.hover - 1 : -1;
    this.icons.forEach((k, i) => {
      const hot = this.hover === i, amp = hot ? 1.4 : 1;
      k.ivs *= 0.88; k.ivt *= 0.88;
      k.ios = (k.ios + k.ivs) * 0.97; k.iot = (k.iot + k.ivt) * 0.97;
      const rad = (k.kind === 'logo' ? this.logoR : this.iconR) * this.sc, roomT = Math.max(4, lim - rad + rad * 0.12);
      if (!k.wp || f >= k.wp.end) {
        const cur = k.wp ? k.wp.now : { s: 0, t: 0 };
        const dur = Math.round((hot ? 110 : 180) + Math.random() * (hot ? 90 : 180));
        k.wp = { from: cur, to: { s: (Math.random() * 2 - 1) * 16 * amp, t: (Math.random() * 2 - 1) * roomT }, start: f, end: f + dur, now: cur };
      }
      const u = (f - k.wp.start) / (k.wp.end - k.wp.start), ez = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, u));
      k.wp.now = { s: k.wp.from.s + (k.wp.to.s - k.wp.from.s) * ez, t: k.wp.from.t + (k.wp.to.t - k.wp.from.t) * ez };
      k.ps = k.wp.now.s + k.ios; k.pt = Math.max(-roomT, Math.min(roomT, k.wp.now.t + k.iot));
      k.breath = 1 + 0.035 * Math.sin(f * 0.021 * k.fr[0] + k.ph[2]);
      k.tilt = 0.08 * Math.sin(f * 0.009 * k.fr[1] + k.ph[3]);
    });
    const ic = this.icons;
    for (let i = 1; i < ic.length; i++) {
      const prev = ic[i - 1].s + ic[i - 1].ps, need = (i === 1 ? this.logoR + this.iconR + 16 : this.minGap) * this.sc;
      if (ic[i].s + ic[i].ps < prev + need) ic[i].ps = prev + need - ic[i].s;
    }
    const shift = this.shift;
    this.Bub.forEach((b) => {
      const sr0 = b.s + shift;
      let si = 0; while (si < 3 && sr0 >= this.bounds[si + 1]) si++;
      const sp = hotSeg === si ? 2.2 : 1;
      const l = Math.max(0, lim - b.r);
      if (!b.tgt || (Math.hypot(b.tgt.s - b.s, b.tgt.t - b.t) < 3 && --b.wait <= 0)) {
        b.tgt = { s: b.s + (Math.random() * 2 - 1) * 70, t: (Math.random() * 2 - 1) * l };
        b.wait = 20 + Math.floor(Math.random() * 90);
      }
      const dS = b.tgt.s - b.s, dT = b.tgt.t - b.t, dist = Math.hypot(dS, dT) || 1;
      const want = Math.min(0.55, dist * 0.02) * sp;
      b.vs += (dS / dist * want - b.vs) * 0.035;
      b.vt += (dT / dist * want - b.vt) * 0.035;
      let ns = b.s + b.vs + shift, nt = Math.max(-l, Math.min(l, b.t + b.vt));
      for (let i = 0; i < ic.length; i++) {
        const k = ic[i], rr = (k.kind === 'logo' ? this.logoR : this.iconR) * (k.breath || 1) * this.sc;
        const cs = k.s + k.ps, ct = k.pt;
        if (Math.abs(ns - cs) > rr + b.r + 2) continue;
        const dd = Math.hypot(ns - cs, nt - ct), mn = rr + b.r + 1;
        if (dd < mn) { const ux = (ns - cs) / (dd || 1), uy = (nt - ct) / (dd || 1); ns = cs + ux * mn; nt = ct + uy * mn; k.ivs -= ux * 0.02; k.ivt -= uy * 0.02; }
      }
      b.s = Math.max(b.r + 2, ns - shift); b.t = Math.max(-l, Math.min(l, nt));
      if (g.top && b.s > this.Ltot) b.s = this.Ltot;
    });
  }

  stepFX() {
    this.parts = this.parts.filter((q) => q.life > 0);
    this.parts.forEach((q) => { q.x += q.vx; q.y += q.vy; q.vx *= 0.97; q.vy = q.vy * 0.97 - 0.04; q.life -= 1; });
    if (this.trans) { this.trans.age += 1; if (this.trans.age > 80) this.trans = null; }
    if (this.flush) {
      const fl = this.flush; fl.age += 1;
      // While the flush is on, the small bubbles rush downstream (and wrap round)
      const rush = this.flushRush();
      if (rush > 0) this.Bub.forEach((b) => { b.s += rush * 9; if (b.s > this.Ltot) b.s -= this.Ltot; });
      if (fl.age > 92) this.flush = null;
    }
  }

  updateHits() {
    const box = (k) => {
      const r = (k.kind === 'logo' ? this.logoR : this.iconR) * this.sc + 10, m = this.map(k.s, 0);
      return [Math.round(m.x - r), Math.round(m.y - r), Math.round(r * 2), Math.round(r * 2)];
    };
    const ic = this.icons;
    const hits = { logo: box(ic[0]), boxes: [box(ic[1]), box(ic[2]), box(ic[3]), box(ic[4])] };
    const key = JSON.stringify(hits);
    if (key !== this.lastHits) { this.lastHits = key; this.opts.onHits(hits); }
  }

  band(t, width, style, s0, s1) {
    const c = this.ctx;
    c.beginPath();
    for (let s = s0; s <= s1; s += 3) { const m = this.map(s, t); s === s0 ? c.moveTo(m.x, m.y) : c.lineTo(m.x, m.y); }
    c.lineWidth = width; c.strokeStyle = style; c.lineCap = 'butt'; c.lineJoin = 'round'; c.stroke();
  }

  liquid(a, b, rgb, alpha, move) {
    const c = this.ctx, h = this.g.W / 2 - 4, f = this.frame, sl = Math.max(-26, Math.min(26, this.slosh + (move || 0) * 1.6));
    const off = (t, side) => sl * (t / h) * side + Math.sin(f * 0.06 + t * 0.09 + side) * 2.5;
    const pts = [];
    for (let t = -h; t <= h; t += 4) pts.push(this.map(a + off(t, 1), t));
    for (let s = a + off(h, 1); s <= b + off(h, -1); s += 6) pts.push(this.map(s, h));
    for (let t = h; t >= -h; t -= 4) pts.push(this.map(b + off(t, -1), t));
    for (let s = b + off(-h, -1); s >= a + off(-h, 1); s -= 6) pts.push(this.map(s, -h));
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath();
    c.fillStyle = 'rgba(' + rgb + ',' + alpha + ')'; c.fill();
    [[a, 1], [b, -1]].forEach((q) => {
      c.beginPath();
      for (let t = -h; t <= h; t += 4) { const m = this.map(q[0] + off(t, q[1]), t); t === -h ? c.moveTo(m.x, m.y) : c.lineTo(m.x, m.y); }
      c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke();
    });
  }

  // Flush timeline (frames, ~60 per second):
  //   0-22  other icons are swept down the pipe and shrink away
  //  22-58  the pipe is empty, full of the clicked colour (the page changes at ~36)
  //  58-92  the icons pop back in, with a little bounce
  // flushVis = how visible the other icons are (0..1), flushSweep = how far they've been carried.
  flushVis() {
    const a = this.flush ? this.flush.age : 999;
    if (a < 22) { const u = a / 22; return 1 - u * u; }
    if (a < 58) return 0;
    if (a < 92) { const u = (a - 58) / 34; return 1 + Math.sin(u * Math.PI) * 0.12 * (1 - u) - (1 - u) * (1 - u) * (1 - u); }
    return 1;
  }
  flushSweep() { const a = this.flush ? this.flush.age : 999; return a < 22 ? (a / 22) * (a / 22) * this.g.W * 1.4 : 0; }
  flushRush() { const a = this.flush ? this.flush.age : 999; return a < 58 ? Math.sin(Math.min(1, a / 58) * Math.PI) : 0; }

  drawIcon(si, x, y, r, base, tilt) {
    const c = this.ctx, u = r / 10;
    c.save(); c.translate(x, y); c.rotate(tilt || 0); c.fillStyle = '#FFFFFF'; c.strokeStyle = '#FFFFFF'; c.lineCap = 'round'; c.lineJoin = 'round';
    if (si === 0) {
      c.lineWidth = 1.3 * u; c.beginPath(); c.moveTo(-6.6 * u, -0.6 * u); c.lineTo(0, -6.8 * u); c.lineTo(6.6 * u, -0.6 * u); c.stroke();
      c.beginPath(); c.moveTo(0, -4.3 * u); c.lineTo(4.5 * u, 0); c.lineTo(4.5 * u, 5.6 * u); c.lineTo(-4.5 * u, 5.6 * u); c.lineTo(-4.5 * u, 0); c.closePath(); c.fill();
      c.fillStyle = base; c.beginPath(); c.moveTo(-1.5 * u, 5.7 * u); c.lineTo(-1.5 * u, 1.6 * u); c.quadraticCurveTo(-1.5 * u, 0.9 * u, -0.8 * u, 0.9 * u); c.lineTo(0.8 * u, 0.9 * u); c.quadraticCurveTo(1.5 * u, 0.9 * u, 1.5 * u, 1.6 * u); c.lineTo(1.5 * u, 5.7 * u); c.closePath(); c.fill();
    } else if (si === 1) {
      c.lineWidth = 0.9 * u;
      c.beginPath(); if (c.roundRect) c.roundRect(-5.6 * u, -4.2 * u, 11.2 * u, 10 * u, 1.4 * u); else c.rect(-5.6 * u, -4.2 * u, 11.2 * u, 10 * u); c.stroke();
      c.fillRect(-5.6 * u, -4.2 * u, 11.2 * u, 2.6 * u);
      [-3, 0, 3].forEach((xx) => { c.beginPath(); c.moveTo(xx * u, -5.8 * u); c.lineTo(xx * u, -3 * u); c.lineWidth = 1 * u; c.stroke(); });
      c.lineWidth = 0.7 * u; [[-4.3, -0.2], [-1.9, -0.2], [-4.3, 1.9], [-1.9, 1.9], [-4.3, 4], [-1.9, 4]].forEach((q) => { c.strokeRect(q[0] * u, q[1] * u, 1.7 * u, 1.2 * u); });
      c.beginPath(); for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? 1.2 : 2.6) * u; const px = 2.6 * u + Math.cos(ang) * rr, py = 2.1 * u + Math.sin(ang) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fill();
    } else if (si === 2) {
      const ink = '#3D2A00';
      c.fillStyle = ink; c.globalAlpha = 0.7;
      c.beginPath(); c.arc(-2.2 * u, -2.6 * u, 2.2 * u, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(-2.2 * u, 4.6 * u, 4.2 * u, 3.8 * u, 0, Math.PI, 0); c.fill();
      c.globalAlpha = 1; c.lineWidth = 0.7 * u; c.strokeStyle = base;
      c.beginPath(); c.arc(1.9 * u, -1.4 * u, 2.4 * u, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(1.9 * u, 6 * u, 4.6 * u, 4.2 * u, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    } else if (si === 3) {
      c.fillRect(-7.6 * u, -2.9 * u, 2 * u, 5.6 * u); c.fillRect(5.6 * u, -2.9 * u, 2 * u, 5.6 * u);
      c.beginPath();
      c.moveTo(-5.2 * u, -2.2 * u); c.lineTo(-2.4 * u, -2.9 * u); c.quadraticCurveTo(-0.6 * u, -3.4 * u, 0.8 * u, -2.6 * u);
      c.lineTo(2.6 * u, -2.9 * u); c.lineTo(5.2 * u, -2.1 * u); c.lineTo(5.2 * u, 1.9 * u);
      c.quadraticCurveTo(3.6 * u, 3.2 * u, 2.6 * u, 3.6 * u); c.quadraticCurveTo(1.6 * u, 4.2 * u, 0.6 * u, 3.8 * u);
      c.quadraticCurveTo(-0.6 * u, 3.9 * u, -1.4 * u, 3.1 * u); c.lineTo(-3.4 * u, 1.9 * u); c.lineTo(-5.2 * u, 1.7 * u); c.closePath(); c.fill();
      c.strokeStyle = base; c.lineWidth = 0.55 * u;
      c.beginPath(); c.moveTo(-2.6 * u, -1.0 * u); c.quadraticCurveTo(-0.6 * u, -0.2 * u, 0.6 * u, -1.6 * u); c.stroke();
      [[0.4, 3.6, 1.8, 2.2], [1.6, 3.4, 2.9, 1.7], [2.7, 2.9, 3.9, 1.2]].forEach((q) => { c.beginPath(); c.moveTo(q[0] * u, q[1] * u); c.lineTo(q[2] * u, q[3] * u); c.stroke(); });
      c.fillStyle = base; [[-6.6, -1.6], [6.6, -1.6]].forEach((q) => { c.beginPath(); c.arc(q[0] * u, q[1] * u, 0.4 * u, 0, Math.PI * 2); c.fill(); });
    }
    c.restore();
  }

  sphere(x, y, r, rgb, dark) {
    const c = this.ctx;
    c.beginPath(); c.arc(x + 2, y + 5, r, 0, Math.PI * 2); c.fillStyle = 'rgba(30,40,60,0.14)'; c.fill();
    const gr = c.createRadialGradient(x, y + r * 0.45, r * 0.1, x, y, r * 1.05);
    gr.addColorStop(0, 'rgb(' + rgb.map((v) => Math.min(255, v + 55)) + ')'); gr.addColorStop(0.6, 'rgb(' + rgb + ')'); gr.addColorStop(1, 'rgb(' + rgb.map((v) => Math.round(v * 0.68)) + ')');
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = gr; c.fill();
    c.lineWidth = 1.5; c.strokeStyle = dark; c.stroke();
  }

  gloss(x, y, r) {
    const c = this.ctx;
    const gl = c.createLinearGradient(0, y - r * 0.9, 0, y);
    gl.addColorStop(0, 'rgba(255,255,255,0.8)'); gl.addColorStop(1, 'rgba(255,255,255,0.04)');
    c.beginPath(); c.ellipse(x, y - r * 0.44, r * 0.74, r * 0.44, 0, 0, Math.PI * 2); c.fillStyle = gl; c.fill();
  }

  bubbleText(text, x, y, align, rgb, dark, alpha) {
    if (alpha < 0.02) return;
    const c = this.ctx, fs = this.lf * (0.85 + 0.15 * alpha);
    c.save(); c.globalAlpha = alpha; c.font = this.font(fs); if ('letterSpacing' in c) c.letterSpacing = Math.round(fs * 0.06) + 'px'; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const dy = (1 - alpha) * 6;
    c.translate(x, y + dy);
    c.lineWidth = fs * 0.4; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.strokeText(text, 0, 0);
    c.fillStyle = 'rgba(20,30,50,0.14)'; c.fillText(text, fs * 0.05, fs * 0.1);
    c.lineWidth = Math.max(2.5, fs * 0.11); c.strokeStyle = dark; c.strokeText(text, 0, fs * 0.03);
    c.fillStyle = dark; c.fillText(text, 0, fs * 0.03);
    const gr = c.createLinearGradient(0, -fs / 2, 0, fs / 2);
    gr.addColorStop(0, 'rgb(' + rgb.map((v) => Math.min(255, v + 70)) + ')'); gr.addColorStop(0.55, 'rgb(' + rgb + ')'); gr.addColorStop(1, 'rgb(' + rgb.map((v) => Math.round(v * 0.82)) + ')');
    c.fillStyle = gr; c.fillText(text, 0, 0);
    c.beginPath(); c.rect(-2000, -fs * 0.5, 4000, fs * 0.2); c.clip(); c.fillStyle = 'rgba(255,255,255,0.32)'; c.fillText(text, 0, 0);
    c.restore();
  }

  labelFor(k) {
    if (k.kind === 'logo') return { text: 'GDG RVCE', rgb: [95, 99, 104], dark: '#3C4043' };
    const sg = this.SEGS[k.si]; return { text: sg.name, rgb: sg.rgb, dark: sg.dark };
  }

  draw() {
    const c = this.ctx, g = this.g, W = g.W;
    c.clearRect(0, 0, this.vw, this.vh);
    const s0 = Math.max(0, -this.y0 - g.R - W > 0 ? g.hLen + g.arc + (-this.y0 - g.R - W) : 0);
    const s1 = g.top ? this.vw + 120 : g.hLen + g.arc + (this.vh + 40 - (this.y0 + g.R));
    this.band(0, W, 'rgba(255,255,255,0.24)', s0, s1);
    const ic = this.icons, hovering = this.hover >= 0, ti = hovering ? this.hover : this.CURRENT + 1;
    const tk = ic[ti], prv = ic[Math.max(0, ti - 1)], nxt = ic[Math.min(ic.length - 1, ti + 1)];
    const hw = Math.max(this.iconR + 8, Math.min(W * 1.3, ti > 0 ? (tk.s - prv.s) / 2 : W * 1.3, ti < ic.length - 1 ? (nxt.s - tk.s) / 2 : W * 1.3));
    const trgb = (!hovering && this.tint) ? this.tintCol : (ti === 0 ? [120, 135, 155] : this.segRGB(tk.si));
    if (!this.liq) this.liq = { c: tk.s, hw: hw, rgb: trgb.slice(), v: 0 };
    const LQ = this.liq, ease = this.reduce ? 1 : 0.13;
    const nc = LQ.c + (tk.s - LQ.c) * ease; LQ.v = nc - LQ.c; LQ.c = nc;
    LQ.hw += (hw - LQ.hw) * ease;
    LQ.rgb = LQ.rgb.map((x, j) => x + (trgb[j] - x) * (this.reduce ? 1 : 0.12));
    this.liquid(LQ.c - LQ.hw, LQ.c + LQ.hw, LQ.rgb.map((x) => Math.round(x)), hovering ? 0.34 : 0.26, LQ.v);
    if (this.trans) {
      const tr = this.trans, d = tr.age * 22, fade = tr.age < 50 ? 1 : Math.max(0, 1 - (tr.age - 50) / 30);
      this.liquid(Math.max(s0, tr.s - d), Math.min(s1, tr.s + d), this.SEGS[tr.si].rgb, 0.42 * fade, 18);
    }
    this.band(-W / 2 + 7, 12, 'rgba(120,135,155,0.10)', s0, s1);
    this.band(W / 2 - 7, 12, 'rgba(120,135,155,0.14)', s0, s1);
    this.band(-W / 2 + 2, 3, 'rgba(110,125,145,0.38)', s0, s1);
    this.band(W / 2 - 2, 3, 'rgba(110,125,145,0.45)', s0, s1);
    this.band(-W / 2 + 0.5, 1, 'rgba(80,95,115,0.55)', s0, s1);
    this.band(W / 2 - 0.5, 1, 'rgba(80,95,115,0.55)', s0, s1);
    const shift = this.shift;
    this.Bub.forEach((b) => {
      const sr = b.s + shift;
      if (sr < s0 - 10 || sr > s1) return;
      const m = this.map(sr, b.t);
      if (m.y < -20 || m.y > this.vh + 20) return;
      const k = this.colAt(sr);
      const rg = c.createRadialGradient(m.x - b.r * 0.3, m.y - b.r * 0.3, b.r * 0.1, m.x, m.y, b.r);
      rg.addColorStop(0, 'rgba(' + k + ',0.38)'); rg.addColorStop(0.7, 'rgba(' + k + ',0.78)'); rg.addColorStop(1, 'rgba(' + k + ',1)');
      c.beginPath(); c.arc(m.x, m.y, b.r, 0, Math.PI * 2); c.fillStyle = rg; c.fill();
      c.beginPath(); c.arc(m.x - b.r * 0.36, m.y - b.r * 0.38, Math.max(0.7, b.r * 0.26), 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.95)'; c.fill();
    });
    const vis = this.flushVis(), sweep = this.flushSweep();
    ic.forEach((k, i) => {
      const flushed = this.flush && i !== this.flush.keep;
      const kv = flushed ? vis : 1;
      if (kv < 0.02) return;
      const m = this.map(k.s + k.ps + (flushed ? sweep : 0), k.pt);
      if (m.y < -80 || m.y > this.vh + 80) return;
      const r = (k.kind === 'logo' ? this.logoR : this.iconR) * this.sc * kv, hot = this.hover === i;
      const rr = (hot ? r * 1.08 : r) * (k.breath || 1), tilt = k.tilt || 0;
      if (k.kind === 'logo') {
        const lg = c.createRadialGradient(m.x, m.y, rr * 0.55, m.x, m.y, rr);
        lg.addColorStop(0, 'rgba(255,255,255,0.10)'); lg.addColorStop(0.85, 'rgba(200,212,226,0.28)'); lg.addColorStop(1, 'rgba(150,165,185,0.5)');
        c.beginPath(); c.arc(m.x, m.y, rr, 0, Math.PI * 2); c.fillStyle = lg; c.fill();
        c.lineWidth = 1.5; c.strokeStyle = 'rgba(110,125,145,0.65)'; c.stroke();
        c.beginPath(); c.arc(m.x, m.y, rr * 0.78, 0.5, 1.9); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.stroke();
        const img = this.logoImg;
        if (img && img.complete && img.naturalWidth) { const w = rr * 1.3, h = w * img.naturalHeight / img.naturalWidth; c.save(); c.translate(m.x, m.y); c.rotate(tilt); c.drawImage(img, -w / 2, -h / 2, w, h); c.restore(); }
        this.gloss(m.x, m.y, rr);
      } else {
        const rgb = this.segRGB(k.si), dark = k.si < 4 ? this.SEGS[k.si].dark : this.GREY.dark;
        if (k.si === this.CURRENT) { c.beginPath(); c.arc(m.x, m.y, rr + 5, 0, Math.PI * 2); c.lineWidth = 2.5; c.strokeStyle = 'rgba(' + rgb + ',0.55)'; c.stroke(); }
        this.sphere(m.x, m.y, rr, rgb, dark);
        this.drawIcon(k.si, m.x, m.y + rr * 0.04, rr * 0.62, 'rgb(' + rgb + ')', tilt);
        this.gloss(m.x, m.y, rr);
      }
    });
    this.parts.forEach((q) => {
      const a = Math.min(1, q.life / 30);
      c.beginPath(); c.arc(q.x, q.y, q.r, 0, Math.PI * 2); c.fillStyle = 'rgba(' + q.rgb + ',' + (0.75 * a) + ')'; c.fill();
      c.beginPath(); c.arc(q.x - q.r * 0.35, q.y - q.r * 0.35, q.r * 0.28, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,' + (0.9 * a) + ')'; c.fill();
    });
    this.band(-W * 0.3, Math.max(5, W * 0.07), 'rgba(255,255,255,0.8)', s0, s1);
    this.band(-W * 0.18, 2, 'rgba(255,255,255,0.6)', s0, s1);
    this.band(W * 0.36, Math.max(3, W * 0.035), 'rgba(255,255,255,0.65)', s0, s1);
    ic.forEach((k) => {
      if (k.la < 0.02) return;
      if (g.top && k.kind === 'logo') return; // no room for the logo's name at the screen edge
      const m = this.map(k.s, 0), lab = this.labelFor(k);
      if (g.top) this.bubbleText(lab.text, m.x, m.y + W / 2 + 4 + this.lf * 0.6, 'center', lab.rgb, lab.dark, k.la);
      else if (Math.abs(m.tx) > 0.7) this.bubbleText(lab.text, m.x, m.y + W / 2 + 12 + this.lf * 0.6, 'center', lab.rgb, lab.dark, k.la);
      else this.bubbleText(lab.text, m.x - W / 2 - 16, m.y, 'right', lab.rgb, lab.dark, k.la);
    });
  }

}
