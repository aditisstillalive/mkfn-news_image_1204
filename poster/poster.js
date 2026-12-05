// poster.js — lays out the front page of one UTC day from window.DAY (data.js) on a 1024×1024 canvas:
// masthead with the date, UTC timeline, day-in-numbers strip, region tabs, 3 illustrated heroes, 12 illustrated cards,
// a locator map with numbered pins, the also-list, the DATE CHECK box and the footer.
'use strict';

(() => {
  const D = window.DAY;
  const cv = document.getElementById('page');
  const c = cv.getContext('2d');
  const W = 1024, H = 1024, M = 8;
  const A = ART;

  const SERIF = '"C059", "Liberation Serif", serif';
  const SANS = '"Liberation Sans", "DejaVu Sans", sans-serif';
  const NARROW = '"Liberation Sans Narrow", "Liberation Sans", sans-serif';
  const INK = '#15171c', NAVY = '#10233f', PAPER = '#f3efe6', CARD = '#fffdf8', MUTED = '#5c5f66', RED = '#c8102e';
  const BADGE = { CONFIRMED: '#1d7a46', OFFICIAL: '#1f3f8a', REPORTED: '#b8740f' };
  const REG = Object.fromEntries(D.regions.map((r) => [r.key, r]));

  // ---------- text helpers ----------
  function font(size, weight = 'normal', family = SANS) { c.font = `${weight} ${size}px ${family}`; }
  function text(s, x, y, col, align = 'left') { c.fillStyle = col; c.textAlign = align; c.fillText(s, x, y); c.textAlign = 'left'; }
  // Split into lines no wider than w; the last allowed line gets an ellipsis only if text is left over.
  function wrap(s, w, maxLines) {
    const words = s.split(' '), lines = [];
    let cur = '';
    for (const word of words) {
      const t = cur ? cur + ' ' + word : word;
      if (c.measureText(t).width <= w || !cur) cur = t;
      else { lines.push(cur); cur = word; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      const keep = lines.slice(0, maxLines);
      let last = keep[maxLines - 1];
      while (c.measureText(last + '…').width > w && last.length) last = last.slice(0, -1);
      keep[maxLines - 1] = last.replace(/[ ,;:]+$/, '') + '…';
      window.OVERFLOW = (window.OVERFLOW || []).concat(s.slice(0, 40));
      return keep;
    }
    return lines;
  }
  // Largest size from `sizes` at which s fits w in maxLines lines; returns {size, lines}.
  function fit(s, w, maxLines, sizes, weight, family) {
    for (const size of sizes) {
      font(size, weight, family);
      const words = s.split(' ');
      let n = 1, cur = '';
      let ok = true;
      for (const word of words) {
        const t = cur ? cur + ' ' + word : word;
        if (c.measureText(t).width <= w) cur = t;
        else if (!cur || c.measureText(word).width > w) { ok = false; break; }
        else { n++; cur = word; }
      }
      if (ok && n <= maxLines) return { size, lines: wrap(s, w, maxLines) };
    }
    const size = sizes[sizes.length - 1];
    font(size, weight, family);
    return { size, lines: wrap(s, w, maxLines) };
  }
  function shrinkTo(s, w, size, weight, family, min = 7) {
    let k = size;
    font(k, weight, family);
    while (c.measureText(s).width > w && k > min) { k -= 0.5; font(k, weight, family); }
    if (c.measureText(s).width > w) window.OVERFLOW = (window.OVERFLOW || []).concat('shrink: ' + s.slice(0, 40));
    return k;
  }

  // ---------- small components ----------
  function badge(kind, x, y, right = true) {
    font(8.5, 'bold', SANS);
    const w = c.measureText(kind).width + 12, bx = right ? x - w : x;
    A.rrect(c, bx, y - 9, w, 13, 6.5, BADGE[kind]);
    text(kind, bx + 6, y + 0.5, '#fff');
    return w;
  }
  function numberDisc(n, x, y, r, col) {
    A.circle(c, x, y, r, col || RED, '#fff', 1.5);
    font(r * 1.15, 'bold', SANS);
    text(String(n), x, y + r * 0.4, '#fff', 'center');
  }
  function tagLabel(s, x, y, size, col) {
    font(size, 'bold', NARROW);
    const w = c.measureText(s).width + 12;
    A.rect(c, x - w, y - size - 4, w, size + 8, col || RED);
    text(s, x - w + 6, y, '#fff');
  }

  // ---------- masthead ----------
  function masthead() {
    A.rect(c, 0, 0, W, 104, NAVY);
    A.rect(c, 0, 102, W, 3, RED);
    font(12, 'bold', SANS); text('THE WORLD IN ONE DAY', 14, 18, '#f2c14e');
    font(11, 'bold', SANS); text(D.strapline, W - 14, 18, '#e8ecf3', 'right');
    const size = shrinkTo(D.dateTitle, 740, 66, 'bold', SERIF);
    text(D.dateTitle, 12, 74, '#ffffff');
    // UTC window box
    A.rrect(c, 776, 28, 236, 48, 6, 'rgba(255,255,255,0.06)', '#f2c14e', 1.4);
    font(10.5, 'bold', SANS); text('DAY COVERED (UTC)', 788, 44, '#f2c14e');
    font(13.5, 'bold', SANS); text(D.window, 788, 64, '#ffffff');
    // top-line strip: the day's four biggest stories in a phrase each
    const parts = D.topline;
    font(14, 'bold', SANS);
    let total = parts.reduce((a, p) => a + c.measureText(p).width, 0) + (parts.length - 1) * 22;
    let k = 14;
    while (total > W - 28 && k > 10) { k -= 0.5; font(k, 'bold', SANS); total = parts.reduce((a, p) => a + c.measureText(p).width, 0) + (parts.length - 1) * 22; }
    let x = 14;
    parts.forEach((p, i) => {
      text(p, x, 94, '#dfe6f1');
      x += c.measureText(p).width;
      if (i < parts.length - 1) { A.circle(c, x + 11, 90, 2.2, '#f2c14e'); x += 22; }
    });
    return size;
  }

  // ---------- UTC timeline ----------
  function timeline(y0) {
    const h = 48;
    A.rect(c, 0, y0, W, h, '#ebe3d2');
    font(11, 'bold', SANS); text(D.weekday.toUpperCase(), 12, y0 + 20, NAVY); text('IN UTC', 12, y0 + 34, RED);
    const x0 = 100, x1 = W - 18, ay = y0 + 24;
    A.line(c, x0, ay, x1, ay, NAVY, 2);
    font(7.5, 'normal', SANS);
    for (let hh = 0; hh <= 24; hh += 3) {
      const x = x0 + ((x1 - x0) * hh) / 24;
      A.line(c, x, ay - 3, x, ay + 3, NAVY, 1);
      text(String(hh).padStart(2, '0'), x, ay + 12, MUTED, 'center');
    }
    // events: alternate above / below; nudge labels apart on each side
    const lastEnd = { up: -1e9, down: -1e9 };
    D.timeline.forEach((ev, i) => {
      const [hh, mm] = ev.t.split(':').map(Number);
      const x = x0 + ((x1 - x0) * (hh + mm / 60)) / 24;
      const side = i % 2 ? 'down' : 'up';
      A.circle(c, x, ay, 4, RED, '#fff', 1.2);
      font(9.5, 'bold', SANS);
      const label = `${ev.t} ${ev.label}`;
      const w = c.measureText(label).width;
      let lx = Math.min(Math.max(x - w / 2, Math.max(x0 - 10, lastEnd[side] + 8)), x1 + 14 - w);
      lastEnd[side] = lx + w;
      const ly = side === 'up' ? ay - 9 : ay + 22;
      A.line(c, x, ay + (side === 'up' ? -4 : 4), Math.min(Math.max(x, lx + 4), lx + w - 4), side === 'up' ? ly + 2 : ly - 9, '#a99f8a', 0.8);
      font(9.5, 'bold', SANS); text(ev.t, lx, ly, RED);
      const tw = c.measureText(ev.t + ' ').width;
      font(9.5, 'normal', SANS); text(ev.label, lx + tw, ly, INK);
    });
    return y0 + h;
  }

  // ---------- day in numbers ----------
  function numbers(y0) {
    const h = 44;
    A.rect(c, 0, y0, W, h, NAVY);
    font(11, 'bold', SANS); text('THE DAY IN', 12, y0 + 19, '#f2c14e'); text('NUMBERS', 12, y0 + 33, '#f2c14e');
    const x0 = 92, cw = (W - x0 - 8) / D.numbers.length;
    D.numbers.forEach((n, i) => {
      const x = x0 + i * cw;
      A.line(c, x, y0 + 7, x, y0 + h - 7, '#3a5378', 1);
      const vs = shrinkTo(n.v, cw - 14, 23, 'bold', SERIF);
      text(n.v, x + 8, y0 + 24, '#ffffff');
      const ls = shrinkTo(n.l, cw - 14, 8.5, 'normal', SANS, 6.5);
      text(n.l, x + 8, y0 + 37, '#c9d3e3');
    });
    return y0 + h;
  }

  // ---------- region tabs with counts ----------
  function regionTabs(y0) {
    const counts = Object.fromEntries(D.regions.map((r) => [r.key, 0]));
    [...D.stories, ...D.also].forEach((s) => counts[s.reg]++);
    const total = D.stories.length + D.also.length;
    font(10.5, 'bold', SANS); text(`${total} STORIES BY REGION`, 12, y0 + 14, INK);
    const x0 = 150, gap = 3, tw = (W - x0 - 8 - gap * (D.regions.length - 1)) / D.regions.length;
    D.regions.forEach((r, i) => {
      const x = x0 + i * (tw + gap);
      A.rrect(c, x, y0 + 2, tw, 16, 3, r.col);
      font(10.5, 'bold', SANS); text(`${r.name}  ${counts[r.key]}`, x + tw / 2, y0 + 14, '#fff', 'center');
    });
    return y0 + 22;
  }

  // ---------- story pieces ----------
  function kicker(s, x, y, w) {
    const r = REG[s.reg];
    font(9.5, 'bold', SANS);
    const k = `${s.place} · ${s.field}`;
    shrinkTo(k, w, 9.5, 'bold', SANS, 7);
    text(k, x, y, r.col);
  }
  function sourceRow(s, x, y, w, size = 7.8) {
    const bw = badge(s.conf, x + w, y);
    const src = s.src.join(' · ');
    shrinkTo(src, w - bw - 6, size, 'bold', SANS, 6);
    text(src, x, y, MUTED);
  }
  function frame(x, y, w, h, s) {
    A.rect(c, x + 1.5, y + 2, w, h, 'rgba(0,0,0,0.10)');
    A.rect(c, x, y, w, h, CARD);
    A.rect(c, x, y, w, 3, REG[s.reg].col);
    c.strokeStyle = '#d8d1c2'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  function scene(s, x, y, w, h) {
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    const fn = window.SCENES[s.scene];
    if (fn) fn(c, x, y, w, h, s);
    else { A.rect(c, x, y, w, h, '#dde3ea'); }
    c.restore();
  }

  function hero(s, x, y, w, h) {
    frame(x, y, w, h, s);
    const sh = 104;
    scene(s, x + 1, y + 3, w - 2, sh);
    numberDisc(s.n, x + 14, y + 17, 11);
    tagLabel(s.tag, x + w - 1, y + sh + 1, 13, RED);
    let ty = y + sh + 18;
    kicker(s, x + 9, ty, w * 0.5);
    const bw = 0;
    font(7.8, 'bold', SANS);
    sourceRow(s, x + w * 0.5, ty, w * 0.5 - 9);
    const hd = fit(s.head, w - 18, 2, [22, 21, 20, 19, 18], 'bold', SERIF);
    ty += hd.size + 4;
    hd.lines.forEach((l) => { font(hd.size, 'bold', SERIF); text(l, x + 9, ty, INK); ty += hd.size + 1; });
    // why it matters, pinned to the bottom; the summary gets whatever lines fit above it
    font(9.5, 'normal', SANS);
    const why = wrap('WHY IT MATTERS ' + s.why, w - 18, 2);
    let wy = y + h - 8 - (why.length - 1) * 12;
    ty += 3;
    font(10.5, 'normal', SANS);
    const room = Math.max(1, Math.floor((wy - 14 - ty) / 13) + 1);
    wrap(s.sub, w - 18, room).forEach((l) => { text(l, x + 9, ty, '#33363d'); ty += 13; });
    A.line(c, x + 9, wy - 12, x + w - 9, wy - 12, '#e2d9c6', 1);
    why.forEach((l, i) => {
      if (i === 0) {
        font(9.5, 'bold', SANS); text('WHY IT MATTERS', x + 9, wy, RED);
        const tw = c.measureText('WHY IT MATTERS ').width;
        font(9.5, 'normal', SANS); text(l.slice('WHY IT MATTERS '.length), x + 9 + tw, wy, '#33363d');
      } else { font(9.5, 'normal', SANS); text(l, x + 9, wy, '#33363d'); }
      wy += 12;
    });
  }

  function card(s, x, y, w, h) {
    frame(x, y, w, h, s);
    const sh = 70;
    scene(s, x + 1, y + 3, w - 2, sh);
    numberDisc(s.n, x + 12, y + 15, 9.5);
    tagLabel(s.tag, x + w - 1, y + sh + 1, 11, RED);
    let ty = y + sh + 15;
    kicker(s, x + 7, ty, w - 14);
    const hd = fit(s.head, w - 14, 2, [14.5, 14, 13.5, 13, 12.5, 12], 'bold', SERIF);
    ty += hd.size + 3;
    hd.lines.forEach((l) => { font(hd.size, 'bold', SERIF); text(l, x + 7, ty, INK); ty += hd.size + 0.5; });
    ty += 1;
    font(9, 'normal', SANS);
    const room = Math.max(1, Math.floor((y + h - 20 - ty) / 11) + 1);
    wrap(s.sub, w - 14, room).forEach((l) => { text(l, x + 7, ty, '#33363d'); ty += 11; });
    sourceRow(s, x + 7, y + h - 7, w - 14, 7.2);
  }

  // ---------- locator map ----------
  function map(x, y, w, h, stories) {
    A.rrect(c, x, y, w, h, 4, '#dfe9f0');
    const lon0 = -170, lon1 = 190, lat0 = 78, lat1 = -50;
    const px = (lon) => x + ((lon - lon0) / (lon1 - lon0)) * w;
    const py = (lat) => y + ((lat0 - lat) / (lat0 - lat1)) * h;
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 4); c.clip();
    const ring = (pts, col) => A.poly(c, pts.map(([lo, la]) => [px(lo), py(la)]), col, '#b9ae97', 0.5);
    window.LAND.forEach((p) => ring(p, '#efe7d6'));
    window.WATER.forEach((p) => ring(p, '#dfe9f0'));
    // pins: draw leaders then discs so the numbers stay on top; spread pins that share a spot
    const placed = [];
    stories.forEach((s) => {
      let qx = px(s.lon), qy = py(s.lat);
      for (let k = 0; k < 12 && placed.some(([ox, oy]) => Math.hypot(ox - qx, oy - qy) < 13); k++) {
        qx += Math.cos(k * 2.1) * 8; qy += Math.sin(k * 2.1) * 8;
      }
      placed.push([qx, qy, s, px(s.lon), py(s.lat)]);
    });
    placed.forEach(([qx, qy, s, ox, oy]) => { A.line(c, ox, oy, qx, qy, '#6b6455', 0.8); A.circle(c, ox, oy, 1.6, '#333'); });
    placed.forEach(([qx, qy, s]) => numberDisc(s.n, qx, qy, 6.4, REG[s.reg].col));
    c.restore();
    c.strokeStyle = '#b9ae97'; c.lineWidth = 1; c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 4); c.stroke();
  }

  // ---------- also-list ----------
  function alsoList(x, y, w, h) {
    font(12, 'bold', SERIF); text(`ALSO ON ${D.weekday.toUpperCase()} ${D.dayMonth.toUpperCase()}`, x, y + 11, RED);
    const first = D.also[0].n, last = D.also[D.also.length - 1].n;
    font(9, 'normal', SANS); text(`${D.also.length} more, numbered ${first}–${last}`, x + w, y + 11, MUTED, 'right');
    A.line(c, x, y + 15, x + w, y + 15, RED, 1.2);
    const cols = 3, per = Math.ceil(D.also.length / cols), cw = (w - (cols - 1) * 10) / cols, lh = (h - 22) / per;
    D.also.forEach((s, i) => {
      const col = Math.floor(i / per), row = i % per;
      const ix = x + col * (cw + 10), iy = y + 28 + row * lh;
      font(8.6, 'bold', SANS); text(String(s.n), ix, iy, MUTED);
      let tx = ix + 14;
      font(8.6, 'bold', SANS); text(s.place, tx, iy, REG[s.reg].col);
      tx += c.measureText(s.place + ' ').width;
      font(8.2, 'bold', SANS);
      const sw = c.measureText(s.src).width;
      const room = ix + cw - tx - sw - 5;
      shrinkTo(s.text, room, 8.6, 'normal', SANS, 6.8);
      if (c.measureText(s.text).width > room) window.OVERFLOW = (window.OVERFLOW || []).concat('also ' + s.n);
      text(s.text, tx, iy, INK);
      font(7.4, 'bold', SANS); text(s.src, ix + cw, iy, MUTED, 'right');
    });
  }

  // ---------- date check and footer ----------
  function dateCheck(y0) {
    const h = 32;
    A.rect(c, M, y0, W - 2 * M, h, '#fbe9e7');
    c.strokeStyle = RED; c.lineWidth = 1.4; c.strokeRect(M + 0.5, y0 + 0.5, W - 2 * M - 1, h - 1);
    font(11, 'bold', SANS); text('DATE CHECK', M + 8, y0 + 14, RED);
    font(8.5, 'bold', SANS); text(D.dateCheckNote, M + 8, y0 + 26, RED);
    font(9, 'normal', SANS);
    const lines = wrap(D.dateCheck.join(' · '), W - 2 * M - 140, 2);
    lines.forEach((l, i) => text(l, M + 128, y0 + 13 + i * 12, INK));
    return y0 + h;
  }
  function footer(y0) {
    font(8.5, 'normal', SANS); text(D.footer, 12, y0 + 10, MUTED);
    let x = W - 12;
    [['REPORTED', '1 outlet'], ['OFFICIAL', 'official statement'], ['CONFIRMED', '2+ outlets']].forEach(([k, d]) => {
      font(8.5, 'normal', SANS); text(d, x, y0 + 10, MUTED, 'right'); x -= c.measureText(d).width + 4;
      font(8.5, 'bold', SANS); text(k, x, y0 + 10, BADGE[k], 'right'); x -= c.measureText(k).width + 12;
    });
  }

  // ---------- page ----------
  A.rect(c, 0, 0, W, H, PAPER);
  masthead();
  let y = timeline(105);
  y = numbers(y);
  y = regionTabs(y + 4);
  const heroes = D.stories.slice(0, 3), cards = D.stories.slice(3, 15);
  const hw = (W - 2 * M - 2 * 8) / 3, hh = 244;
  heroes.forEach((s, i) => hero(s, M + i * (hw + 8), y + 4, hw, hh));
  y += 4 + hh + 6;
  const cw = (W - 2 * M - 5 * 6) / 6, ch = 182;
  cards.forEach((s, i) => card(s, M + (i % 6) * (cw + 6), y + Math.floor(i / 6) * (ch + 6), cw, ch));
  y += 2 * ch + 6 + 6;
  const bh = H - y - 32 - 6 - 18;
  A.rect(c, M, y, W - 2 * M, bh, CARD);
  c.strokeStyle = '#d8d1c2'; c.lineWidth = 1; c.strokeRect(M + 0.5, y + 0.5, W - 2 * M - 1, bh - 1);
  font(12, 'bold', SERIF); text('WHERE IT HAPPENED', M + 7, y + 13, RED);
  // only stories with a place get a pin (a market-wide story such as bitcoin has none)
  const pinned = D.stories.filter((s) => s.lat != null && s.lon != null);
  font(8.5, 'normal', SANS);
  text(`${pinned.length} pins`, M + 212, y + 13, MUTED, 'right');
  map(M + 6, y + 18, 206, bh - 24, pinned);
  alsoList(M + 224, y + 2, W - 2 * M - 232, bh - 4);
  y += bh + 4;
  y = dateCheck(y);
  footer(y + 2);
  window.RENDERED = true;
})();
