// art.js — flat, diagram-style motifs drawn with Canvas 2D: the vocabulary that every story scene is composed from.
// Each motif takes the context, an anchor point, a size and colours; none loads an image or a font file.
'use strict';

const ART = (() => {
  const TAU = Math.PI * 2;

  function poly(c, pts, fill, stroke, lw) {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  }
  function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
  function circle(c, x, y, r, fill, stroke, lw) {
    c.beginPath(); c.arc(x, y, r, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  }
  function line(c, x1, y1, x2, y2, stroke, lw) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke();
  }
  function rrect(c, x, y, w, h, r, fill, stroke, lw) {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  }
  // A seeded generator so every render of the page is identical.
  function rng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  function sky(c, x, y, w, h, top, bottom) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }

  // A row of city blocks with lit windows.
  function skyline(c, x, y, w, base, seed, body, lit) {
    const r = rng(seed);
    let cx = x;
    while (cx < x + w) {
      const bw = 10 + r() * 22, bh = 18 + r() * (base - y) * 0.75;
      const bx = cx, by = base - bh;
      rect(c, bx, by, Math.min(bw, x + w - bx), bh, body);
      c.fillStyle = lit;
      for (let wy = by + 4; wy < base - 5; wy += 7)
        for (let wx = bx + 3; wx < bx + bw - 4 && wx < x + w - 3; wx += 6)
          if (r() > 0.45) c.fillRect(wx, wy, 3, 3);
      cx += bw + 2;
    }
  }

  function smoke(c, x, y, h, seed, col) {
    const r = rng(seed);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      circle(c, x + Math.sin(t * 3) * 6 + t * 14 + r() * 4, y - t * h, 5 + t * 9 + r() * 3, col);
    }
  }
  function fire(c, x, y, s) {
    poly(c, [[x - s, y], [x - s * 0.6, y - s * 1.3], [x - s * 0.2, y - s * 0.8], [x, y - s * 1.9], [x + s * 0.3, y - s * 0.9],
      [x + s * 0.7, y - s * 1.4], [x + s, y]], '#f05a28');
    poly(c, [[x - s * 0.5, y], [x - s * 0.2, y - s * 0.8], [x + s * 0.1, y - s * 1.1], [x + s * 0.5, y]], '#ffc23a');
  }

  // Flag from a pattern: {h:[colours]} horizontal bands, {v:[colours]} vertical bands, plus optional emblem.
  function flag(c, x, y, w, h, spec, pole = true) {
    if (pole) line(c, x, y - 2, x, y + h * 2.4, '#5a5a5a', 1.6);
    const bands = spec.h || spec.v;
    bands.forEach((col, i) => {
      if (spec.h) rect(c, x, y + (h / bands.length) * i, w, h / bands.length + 0.5, col);
      else rect(c, x + (w / bands.length) * i, y, w / bands.length + 0.5, h, col);
    });
    if (spec.disc) circle(c, x + w * (spec.discX || 0.5), y + h / 2, h * 0.28, spec.disc);
    if (spec.canton) rect(c, x, y, w * 0.42, h * 0.54, spec.canton);
    if (spec.cross) { rect(c, x + w * 0.3, y, w * 0.13, h, spec.cross); rect(c, x, y + h * 0.43, w, h * 0.14, spec.cross); }
    if (spec.star) star(c, x + w * (spec.starX || 0.5), y + h / 2, h * 0.24, spec.star);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 0.6; c.strokeRect(x, y, w, h);
  }
  function star(c, x, y, r, fill) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r;
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    poly(c, pts, fill);
  }

  // A standing person: head and rounded body, scaled by s (height ≈ 3.2 s).
  function person(c, x, y, s, col, opts = {}) {
    circle(c, x, y - s * 2.75, s * 0.45, opts.head || col);
    c.beginPath();
    c.moveTo(x - s * 0.75, y); c.lineTo(x - s * 0.75, y - s * 1.6);
    c.quadraticCurveTo(x - s * 0.75, y - s * 2.2, x, y - s * 2.2);
    c.quadraticCurveTo(x + s * 0.75, y - s * 2.2, x + s * 0.75, y - s * 1.6);
    c.lineTo(x + s * 0.75, y); c.closePath(); c.fillStyle = col; c.fill();
    if (opts.tie) poly(c, [[x, y - s * 2.15], [x - s * 0.12, y - s * 1.4], [x, y - s * 1.2], [x + s * 0.12, y - s * 1.4]], opts.tie);
    if (opts.armUp) { c.lineCap = 'round'; line(c, x + s * 0.6, y - s * 1.9, x + s * 1.1, y - s * 3.0, col, s * 0.35); c.lineCap = 'butt'; }
  }
  function crowd(c, x, y, w, s, seed, cols) {
    const r = rng(seed);
    for (let px = x + s; px < x + w - s * 0.5; px += s * 1.25) {
      const k = Math.floor(r() * cols.length);
      person(c, px + r() * 2, y + r() * 3, s * (0.85 + r() * 0.3), cols[k], { armUp: r() > 0.8 });
    }
  }

  function podium(c, x, y, s, col, seal) {
    poly(c, [[x - s, y], [x - s * 0.8, y - s * 1.5], [x + s * 0.8, y - s * 1.5], [x + s, y]], col);
    rect(c, x - s * 1.05, y - s * 1.62, s * 2.1, s * 0.18, shade(col, -30));
    if (seal) circle(c, x, y - s * 0.8, s * 0.34, seal);
    line(c, x + s * 0.3, y - s * 1.6, x + s * 0.15, y - s * 2.3, '#333', 1.2);
    circle(c, x + s * 0.13, y - s * 2.35, s * 0.1, '#333');
  }

  // Classical building: pediment and columns (courts, parliaments, ministries).
  function columns(c, x, y, w, h, col, dark) {
    poly(c, [[x - 4, y + h * 0.22], [x + w / 2, y], [x + w + 4, y + h * 0.22]], col);
    rect(c, x - 2, y + h * 0.22, w + 4, h * 0.08, dark);
    const n = Math.max(4, Math.round(w / 14));
    for (let i = 0; i < n; i++) rect(c, x + 3 + (i * (w - 10)) / (n - 1), y + h * 0.32, 5, h * 0.58, col);
    rect(c, x - 5, y + h * 0.9, w + 10, h * 0.1, dark);
  }
  function dome(c, x, y, w, h, col, dark) {
    rect(c, x, y + h * 0.55, w, h * 0.45, col);
    for (let i = 0; i < 8; i++) rect(c, x + 4 + i * (w - 10) / 7, y + h * 0.6, 3, h * 0.32, dark);
    c.beginPath(); c.ellipse(x + w / 2, y + h * 0.55, w * 0.28, h * 0.4, 0, Math.PI, TAU); c.fillStyle = col; c.fill();
    rect(c, x + w / 2 - 2, y + h * 0.08, 4, h * 0.1, col);
  }

  function gavel(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.rotate(-0.6);
    rect(c, -s * 0.15, -s * 0.2, s * 1.9, s * 0.3, col);
    rrect(c, -s * 0.6, -s * 0.65, s * 0.7, s * 1.2, 3, shade(col, -25));
    c.restore();
    rrect(c, x - s * 0.9, y + s * 0.7, s * 1.4, s * 0.3, 2, shade(col, -25));
  }
  function ballotBox(c, x, y, s, col, slip) {
    rect(c, x - s, y - s * 1.2, s * 2, s * 1.2, col);
    rect(c, x - s * 0.5, y - s * 1.22, s, s * 0.12, '#222');
    rect(c, x - s * 0.35, y - s * 2, s * 0.7, s * 0.85, slip || '#fff');
    line(c, x - s * 0.2, y - s * 1.65, x, y - s * 1.45, '#c33', 2);
    line(c, x, y - s * 1.45, x + s * 0.25, y - s * 1.85, '#c33', 2);
  }
  // Parliament hemicycle: seats coloured by blocs [[count, colour], ...].
  function hemicycle(c, cx, cy, r, blocs) {
    const total = blocs.reduce((a, b) => a + b[0], 0);
    const rows = Math.max(4, Math.round(Math.sqrt(total / 4)));
    const seats = [];
    for (let row = 0; row < rows; row++) {
      const rr = r * (0.45 + (0.55 * row) / (rows - 1));
      const n = Math.round((total * rr) / (r * rows * 0.75));
      for (let i = 0; i < n; i++) seats.push({ a: Math.PI + (Math.PI * (i + 0.5)) / n, rr });
    }
    seats.sort((p, q) => p.a - q.a);
    const per = seats.length / total;
    let k = 0;
    blocs.forEach(([n, col]) => {
      for (let i = 0; i < Math.round(n * per) && k < seats.length; i++, k++) {
        const s = seats[k];
        circle(c, cx + Math.cos(s.a) * s.rr, cy + Math.sin(s.a) * s.rr, Math.max(1.4, r / (rows * 3.2)), col);
      }
    });
  }

  function barChart(c, x, y, w, h, values, cols, max) {
    const m = max || Math.max(...values);
    const bw = w / values.length;
    values.forEach((v, i) => rect(c, x + i * bw + bw * 0.15, y + h - (h * v) / m, bw * 0.7, (h * v) / m, cols[i % cols.length]));
    line(c, x, y + h, x + w, y + h, '#555', 1);
  }
  function lineChart(c, x, y, w, h, values, col, lw, fillCol) {
    const lo = Math.min(...values), hi = Math.max(...values);
    const pts = values.map((v, i) => [x + (w * i) / (values.length - 1), y + h - ((v - lo) / (hi - lo || 1)) * h]);
    if (fillCol) poly(c, [[x, y + h], ...pts, [x + w, y + h]], fillCol);
    c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.strokeStyle = col; c.lineWidth = lw || 2; c.lineJoin = 'round'; c.stroke();
    return pts;
  }
  function arrow(c, x1, y1, x2, y2, col, lw, head) {
    line(c, x1, y1, x2, y2, col, lw);
    const a = Math.atan2(y2 - y1, x2 - x1), hs = head || lw * 3;
    poly(c, [[x2, y2], [x2 - Math.cos(a - 0.45) * hs, y2 - Math.sin(a - 0.45) * hs], [x2 - Math.cos(a + 0.45) * hs, y2 - Math.sin(a + 0.45) * hs]], col);
  }
  function coins(c, x, y, n, r, col) {
    for (let i = 0; i < n; i++) {
      c.beginPath(); c.ellipse(x, y - i * r * 0.42, r, r * 0.38, 0, 0, TAU);
      c.fillStyle = i % 2 ? col : shade(col, -18); c.fill();
      c.strokeStyle = shade(col, -45); c.lineWidth = 0.7; c.stroke();
    }
  }
  function barrel(c, x, y, s, col) {
    rrect(c, x - s * 0.6, y - s * 1.6, s * 1.2, s * 1.6, s * 0.15, col);
    rect(c, x - s * 0.6, y - s * 1.2, s * 1.2, s * 0.1, shade(col, -40));
    rect(c, x - s * 0.6, y - s * 0.5, s * 1.2, s * 0.1, shade(col, -40));
  }
  function derrick(c, x, y, s, col) {
    poly(c, [[x - s * 0.7, y], [x, y - s * 3], [x + s * 0.7, y]], null, col, 1.6);
    for (let i = 1; i < 4; i++) line(c, x - s * 0.7 * (1 - i / 4), y - s * 0.75 * i, x + s * 0.7 * (1 - i / 4), y - s * 0.75 * i, col, 1);
  }

  function ship(c, x, y, s, hull, deck) {
    poly(c, [[x - s * 2, y - s * 0.5], [x + s * 2.2, y - s * 0.5], [x + s * 1.7, y + s * 0.3], [x - s * 1.7, y + s * 0.3]], hull);
    rect(c, x - s * 0.9, y - s * 1.2, s * 1.4, s * 0.7, deck);
    rect(c, x - s * 0.2, y - s * 1.7, s * 0.4, s * 0.5, deck);
  }
  function plane(c, x, y, s, col, ang = 0) {
    c.save(); c.translate(x, y); c.rotate(ang);
    rrect(c, -s * 2, -s * 0.22, s * 4, s * 0.44, s * 0.22, col);
    poly(c, [[-s * 0.3, 0], [s * 0.5, 0], [-s * 0.6, s * 1.6], [-s * 1.1, s * 1.6]], col);
    poly(c, [[-s * 0.3, 0], [s * 0.5, 0], [-s * 0.6, -s * 1.6], [-s * 1.1, -s * 1.6]], col);
    poly(c, [[-s * 1.6, 0], [-s * 1.95, -s * 0.8], [-s * 2.15, -s * 0.8], [-s * 2, 0]], col);
    c.restore();
  }
  function drone(c, x, y, s, col) {
    poly(c, [[x - s * 1.6, y], [x + s * 1.6, y], [x + s * 0.3, y - s * 0.35], [x - s * 0.3, y - s * 0.35]], col);
    poly(c, [[x - s * 0.3, y], [x + s * 0.3, y], [x + s * 1.2, y + s * 0.4], [x - s * 1.2, y + s * 0.4]], shade(col, -20));
    poly(c, [[x + s * 1.4, y - s * 0.1], [x + s * 2, y - s * 0.05], [x + s * 1.4, y + s * 0.1]], shade(col, 20));
  }
  function missile(c, x, y, s, ang, col) {
    c.save(); c.translate(x, y); c.rotate(ang);
    rrect(c, -s * 1.5, -s * 0.18, s * 2.6, s * 0.36, s * 0.18, col);
    poly(c, [[s * 1.1, -s * 0.18], [s * 1.6, 0], [s * 1.1, s * 0.18]], '#c0392b');
    poly(c, [[-s * 1.5, -s * 0.18], [-s * 1.8, -s * 0.5], [-s * 1.2, -s * 0.18]], col);
    poly(c, [[-s * 1.5, s * 0.18], [-s * 1.8, s * 0.5], [-s * 1.2, s * 0.18]], col);
    poly(c, [[-s * 1.55, -s * 0.12], [-s * 2.6, 0], [-s * 1.55, s * 0.12]], '#ffb347');
    c.restore();
  }
  function tank(c, x, y, s, col) {
    rrect(c, x - s * 2, y - s * 0.6, s * 4, s * 0.6, s * 0.3, shade(col, -30));
    for (let i = 0; i < 5; i++) circle(c, x - s * 1.6 + i * s * 0.8, y - s * 0.3, s * 0.22, shade(col, -55));
    poly(c, [[x - s * 1.8, y - s * 0.6], [x - s * 1.5, y - s * 1.1], [x + s * 1.6, y - s * 1.1], [x + s * 1.9, y - s * 0.6]], col);
    rrect(c, x - s * 0.8, y - s * 1.6, s * 1.5, s * 0.55, s * 0.2, col);
    rect(c, x + s * 0.6, y - s * 1.42, s * 1.9, s * 0.16, col);
  }
  function rocket(c, x, y, s, col) {
    rrect(c, x - s * 0.35, y - s * 3, s * 0.7, s * 2.6, s * 0.1, col);
    poly(c, [[x - s * 0.35, y - s * 3], [x, y - s * 3.8], [x + s * 0.35, y - s * 3]], col);
    poly(c, [[x - s * 0.35, y - s * 0.9], [x - s * 0.8, y - s * 0.3], [x - s * 0.35, y - s * 0.5]], shade(col, -40));
    poly(c, [[x + s * 0.35, y - s * 0.9], [x + s * 0.8, y - s * 0.3], [x + s * 0.35, y - s * 0.5]], shade(col, -40));
    poly(c, [[x - s * 0.3, y - s * 0.4], [x, y + s * 0.9], [x + s * 0.3, y - s * 0.4]], '#ffb347');
  }
  function satellite(c, x, y, s, col) {
    rect(c, x - s * 0.4, y - s * 0.4, s * 0.8, s * 0.8, col);
    rect(c, x - s * 1.9, y - s * 0.25, s * 1.3, s * 0.5, '#2c5ea8');
    rect(c, x + s * 0.6, y - s * 0.25, s * 1.3, s * 0.5, '#2c5ea8');
  }
  function thermometer(c, x, y, h, fillFrac, col) {
    rrect(c, x - 5, y, 10, h, 5, '#f4f4f4', '#999', 1);
    rect(c, x - 2.5, y + h * (1 - fillFrac), 5, h * fillFrac, col);
    circle(c, x, y + h + 5, 8, col);
  }
  function cloud(c, x, y, s, col) {
    circle(c, x - s * 0.7, y, s * 0.55, col); circle(c, x, y - s * 0.3, s * 0.75, col);
    circle(c, x + s * 0.75, y, s * 0.5, col); rect(c, x - s * 0.7, y, s * 1.45, s * 0.52, col);
  }
  function rain(c, x, y, w, h, seed, col) {
    const r = rng(seed);
    for (let i = 0; i < w / 3; i++) { const rx = x + r() * w, ry = y + r() * h; line(c, rx, ry, rx - 2, ry + 6, col, 1.2); }
  }
  function waves(c, x, y, w, col, amp = 3) {
    c.beginPath(); c.moveTo(x, y);
    for (let px = 0; px <= w; px += 2) c.lineTo(x + px, y + Math.sin(px / 6) * amp);
    c.lineTo(x + w, y + 40); c.lineTo(x, y + 40); c.closePath(); c.fillStyle = col; c.fill();
  }
  function mountain(c, x, y, w, h, col, snow) {
    poly(c, [[x, y], [x + w / 2, y - h], [x + w, y]], col);
    if (snow) poly(c, [[x + w * 0.38, y - h * 0.76], [x + w / 2, y - h], [x + w * 0.62, y - h * 0.76], [x + w * 0.5, y - h * 0.7]], snow);
  }
  function factory(c, x, y, s, col) {
    poly(c, [[x, y], [x, y - s], [x + s * 0.8, y - s * 1.5], [x + s * 0.8, y - s], [x + s * 1.6, y - s * 1.5],
      [x + s * 1.6, y - s], [x + s * 2.4, y - s * 1.5], [x + s * 2.4, y]], col);
    rect(c, x + s * 2.5, y - s * 2.3, s * 0.35, s * 2.3, col);
  }
  function chip(c, x, y, s, col) {
    for (let i = 0; i < 5; i++) {
      const o = -s * 0.8 + (i * s * 1.6) / 4;
      line(c, x + o, y - s * 1.3, x + o, y + s * 1.3, '#b0b6be', 2);
      line(c, x - s * 1.3, y + o, x + s * 1.3, y + o, '#b0b6be', 2);
    }
    rrect(c, x - s, y - s, s * 2, s * 2, 3, col);
    rrect(c, x - s * 0.6, y - s * 0.6, s * 1.2, s * 1.2, 2, shade(col, 25));
  }
  function ball(c, x, y, r) {
    circle(c, x, y, r, '#fff', '#222', 1);
    const pts = [];
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; pts.push([x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42]); }
    poly(c, pts, '#222');
  }
  function trophy(c, x, y, s, col) {
    c.beginPath(); c.moveTo(x - s, y - s * 2.4); c.lineTo(x + s, y - s * 2.4);
    c.quadraticCurveTo(x + s, y - s * 1.1, x, y - s * 1.0); c.quadraticCurveTo(x - s, y - s * 1.1, x - s, y - s * 2.4);
    c.fillStyle = col; c.fill();
    rect(c, x - s * 0.15, y - s * 1.05, s * 0.3, s * 0.6, col);
    rect(c, x - s * 0.6, y - s * 0.5, s * 1.2, s * 0.5, shade(col, -30));
    c.strokeStyle = col; c.lineWidth = s * 0.18;
    c.beginPath(); c.arc(x - s, y - s * 2.0, s * 0.35, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
    c.beginPath(); c.arc(x + s, y - s * 2.0, s * 0.35, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
  }
  function car(c, x, y, s, col) {
    rrect(c, x - s * 2, y - s * 0.9, s * 4, s * 0.7, s * 0.2, col);
    poly(c, [[x - s * 1.2, y - s * 0.9], [x - s * 0.7, y - s * 1.5], [x + s * 0.8, y - s * 1.5], [x + s * 1.3, y - s * 0.9]], col);
    poly(c, [[x - s * 0.95, y - s * 0.95], [x - s * 0.6, y - s * 1.35], [x + s * 0.7, y - s * 1.35], [x + s * 1.05, y - s * 0.95]], '#bfe0f4');
    circle(c, x - s * 1.2, y - s * 0.2, s * 0.38, '#222'); circle(c, x + s * 1.2, y - s * 0.2, s * 0.38, '#222');
  }
  function train(c, x, y, w, s, col) {
    for (let k = 0; k < w / (s * 5); k++) {
      const bx = x + k * s * 5;
      rrect(c, bx, y - s * 1.6, s * 4.7, s * 1.4, s * 0.3, col);
      for (let i = 0; i < 4; i++) rect(c, bx + s * 0.4 + i * s * 1.1, y - s * 1.35, s * 0.7, s * 0.5, '#d9eef9');
    }
    line(c, x - 5, y, x + w + 5, y, '#555', 2);
  }
  function hospital(c, x, y, s) {
    rect(c, x - s * 1.6, y - s * 2, s * 3.2, s * 2, '#f1f1f1');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) rect(c, x - s * 1.3 + i * s * 1.0, y - s * 1.7 + j * s * 0.7, s * 0.5, s * 0.4, '#8ab6d6');
    rect(c, x - s * 0.15, y - s * 2.9, s * 0.3, s * 0.9, '#d33'); rect(c, x - s * 0.45, y - s * 2.6, s * 0.9, s * 0.3, '#d33');
  }
  function virus(c, x, y, r, col) {
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10;
      line(c, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45, col, 2);
      circle(c, x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, r * 0.14, col);
    }
    circle(c, x, y, r, col); circle(c, x - r * 0.3, y - r * 0.2, r * 0.18, shade(col, 30));
  }
  function documentSheet(c, x, y, w, h, seal) {
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-0.06);
    rect(c, -w / 2, -h / 2, w, h, '#fbfaf5');
    c.strokeStyle = '#aaa'; c.lineWidth = 0.8; c.strokeRect(-w / 2, -h / 2, w, h);
    for (let i = 0; i < 6; i++) line(c, -w / 2 + 6, -h / 2 + 8 + i * (h - 20) / 6, w / 2 - 6, -h / 2 + 8 + i * (h - 20) / 6, '#9aa', 1);
    if (seal) circle(c, w / 2 - 10, h / 2 - 10, 6, seal);
    c.restore();
  }
  function handshake(c, x, y, s, a, b) {
    c.lineCap = 'round';
    line(c, x - s * 2.4, y + s * 0.4, x - s * 0.4, y, a, s * 0.7);
    line(c, x + s * 2.4, y + s * 0.4, x + s * 0.4, y, b, s * 0.7);
    c.lineCap = 'butt';
    rrect(c, x - s * 0.7, y - s * 0.45, s * 1.4, s * 0.9, s * 0.4, '#e9b98f', '#a86c44', 1);
  }
  function tent(c, x, y, s, col) {
    poly(c, [[x - s, y], [x, y - s * 1.1], [x + s, y]], col);
    poly(c, [[x - s * 0.18, y], [x, y - s * 0.55], [x + s * 0.18, y]], shade(col, -45));
  }
  function bars(c, x, y, w, h, col) {
    c.strokeStyle = col; c.lineWidth = 3; c.strokeRect(x, y, w, h);
    for (let i = 1; i < 6; i++) line(c, x + (w * i) / 6, y, x + (w * i) / 6, y + h, col, 2.5);
  }
  function crack(c, x, y, len, seed, col) {
    const r = rng(seed);
    c.beginPath(); c.moveTo(x, y);
    let px = x, py = y;
    for (let i = 0; i < 8; i++) { px += len / 8; py += (r() - 0.5) * 10; c.lineTo(px, py); }
    c.strokeStyle = col; c.lineWidth = 2.2; c.stroke();
  }
  function rubble(c, x, y, w, seed, col) {
    const r = rng(seed);
    for (let i = 0; i < w / 4; i++) {
      const rx = x + r() * w, rs = 2 + r() * 5;
      poly(c, [[rx, y], [rx + rs * 0.3, y - rs], [rx + rs, y - rs * 0.6], [rx + rs * 1.2, y]], shade(col, (r() - 0.5) * 40));
    }
  }
  function globe(c, x, y, r, sea, land) {
    circle(c, x, y, r, sea);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    c.fillStyle = land;
    c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.2, r * 0.35, r * 0.5, 0.4, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x + r * 0.35, y + r * 0.25, r * 0.3, r * 0.45, -0.3, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.8;
    c.beginPath(); c.ellipse(x, y, r * 0.45, r, 0, 0, TAU); c.stroke();
    line(c, x - r, y, x + r, y, 'rgba(255,255,255,0.35)', 0.8);
  }
  function shield(c, x, y, s, col) {
    c.beginPath(); c.moveTo(x - s, y - s * 1.1); c.lineTo(x + s, y - s * 1.1); c.lineTo(x + s, y - s * 0.2);
    c.quadraticCurveTo(x + s, y + s * 0.8, x, y + s * 1.2); c.quadraticCurveTo(x - s, y + s * 0.8, x - s, y - s * 0.2);
    c.closePath(); c.fillStyle = col; c.fill();
  }
  function lock(c, x, y, s, col) {
    c.strokeStyle = col; c.lineWidth = s * 0.28;
    c.beginPath(); c.arc(x, y - s * 0.5, s * 0.55, Math.PI, TAU); c.stroke();
    rrect(c, x - s * 0.85, y - s * 0.5, s * 1.7, s * 1.3, s * 0.2, col);
  }
  function phone(c, x, y, s, col, screen) {
    rrect(c, x - s * 0.6, y - s * 1.1, s * 1.2, s * 2.2, s * 0.18, col);
    rrect(c, x - s * 0.5, y - s * 0.95, s * 1.0, s * 1.8, s * 0.08, screen || '#9fd3f0');
  }

  // Lighten (positive) or darken (negative) a #rrggbb colour by an amount on each channel.
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.min(255, v + amt));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  return { TAU, poly, rect, circle, line, rrect, rng, sky, skyline, smoke, fire, flag, star, person, crowd, podium,
    columns, dome, gavel, ballotBox, hemicycle, barChart, lineChart, arrow, coins, barrel, derrick, ship, plane, drone,
    missile, tank, rocket, satellite, thermometer, cloud, rain, waves, mountain, factory, chip, ball, trophy, car, train,
    hospital, virus, documentSheet, handshake, tent, bars, crack, rubble, globe, shield, lock, phone, shade };
})();
