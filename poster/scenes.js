// scenes.js — one drawn scene per illustrated story (heroes 1–3, cards 4–15), built from ART motifs.
// Each scene fills the box (x, y, w, h) it is given; poster.js clips it to that box.
'use strict';

window.SCENES = (() => {
  const A = ART;
  const label = (c, s, x, y, size, col, align = 'center', weight = 'bold') => {
    c.font = `${weight} ${size}px "Liberation Sans", sans-serif`; c.fillStyle = col; c.textAlign = align; c.fillText(s, x, y); c.textAlign = 'left';
  };

  return {
    // 1 — close-to-close Nasdaq line (two real points from data.js, no invented intraday path), cracked chip, ticker
    aiSelloff(c, x, y, w, h, s) {
      const f = s.fig;
      A.rect(c, x, y, w, h, '#0e1a2b');
      for (let i = 0; i < 6; i++) A.line(c, x, y + 12 + i * 16, x + w, y + 12 + i * 16, '#1c2c44', 1);
      const x0 = x + 34, x1 = x + w * 0.62, y0 = y + 36, y1 = y + h - 24;
      A.poly(c, [[x0, y0], [x1, y1], [x1, y + h - 14], [x0, y + h - 14]], 'rgba(255,77,77,0.16)');
      A.line(c, x0, y0, x1, y1, '#ff4d4d', 2.6);
      A.circle(c, x0, y0, 3, '#cfd9e6'); A.circle(c, x1, y1, 3.5, '#ff4d4d');
      label(c, 'NASDAQ', x + 32, y + 14, 9, '#9fb3cc', 'left');
      label(c, f.fromLabel, x + 32, y + 27, 9, '#cfd9e6', 'left', 'normal');
      label(c, f.toLabel, x1 - 4, y1 - 20, 9.5, '#ff8080', 'right');
      const cx = x + w * 0.82, cy = y + h * 0.36;
      A.chip(c, cx, cy, 17, '#3a4655');
      A.line(c, cx - 8, cy - 18, cx + 3, cy + 2, '#ff4d4d', 2.5);
      A.line(c, cx + 3, cy + 2, cx - 2, cy + 19, '#ff4d4d', 2.5);
      label(c, f.chip, cx, cy + 34, 11, '#ff8080');
      // ticker strip, kept left of the tag
      A.rect(c, x, y + h - 14, w, 14, '#08111d');
      label(c, f.ticker, x + 6, y + h - 4, 8, '#ff9a9a', 'left');
    },

    // 2 — fenced research compound under a smoke column, radiation sign marked "no release"
    sarov(c, x, y, w, h) {
      A.sky(c, x, y, w, h, '#9fb0c2', '#dfe2e2');
      A.smoke(c, x + w * 0.46, y + h * 0.62, h * 0.9, 7, 'rgba(70,70,74,0.55)');
      A.smoke(c, x + w * 0.5, y + h * 0.62, h * 0.7, 9, 'rgba(40,40,44,0.45)');
      A.rect(c, x, y + h * 0.78, w, h * 0.22, '#c9c3b0');
      A.rect(c, x + w * 0.28, y + h * 0.5, w * 0.34, h * 0.3, '#8a8f96');
      A.rect(c, x + w * 0.33, y + h * 0.36, w * 0.1, h * 0.16, '#7c8188');
      for (let i = 0; i < 6; i++) A.rect(c, x + w * 0.3 + i * w * 0.05, y + h * 0.58, w * 0.03, h * 0.08, '#2b2f35');
      A.fire(c, x + w * 0.48, y + h * 0.52, 9);
      // fence
      for (let fx = x; fx < x + w; fx += 7) A.line(c, fx, y + h * 0.76, fx, y + h * 0.9, '#55595f', 1);
      A.line(c, x, y + h * 0.78, x + w, y + h * 0.78, '#55595f', 1.2);
      A.line(c, x, y + h * 0.86, x + w, y + h * 0.86, '#55595f', 1.2);
      // radiation trefoil with a "no release" note
      const rx = x + w * 0.84, ry = y + h * 0.36;
      A.circle(c, rx, ry, 18, '#f6d13a', '#222', 1.4);
      for (let k = 0; k < 3; k++) {
        c.beginPath(); c.moveTo(rx, ry); c.arc(rx, ry, 14, -Math.PI / 2 + k * 2.094 - 0.5, -Math.PI / 2 + k * 2.094 + 0.5); c.closePath(); c.fillStyle = '#222'; c.fill();
      }
      A.circle(c, rx, ry, 4, '#f6d13a'); A.circle(c, rx, ry, 2.5, '#222');
      label(c, 'NO RADIATION', rx, ry + 30, 8.5, '#1f2a37');
      label(c, 'RELEASED', rx, ry + 40, 8.5, '#1f2a37');
      label(c, 'SAROV · VNIIEF', x + w * 0.12, y + h * 0.96, 9, '#3b3f45', 'left');
    },

    // 3 — jet falling toward the strait, a drone boat beside the pilot's parachute
    f16(c, x, y, w, h) {
      A.sky(c, x, y, w, h, '#f0b77a', '#f7e3c4');
      A.circle(c, x + w * 0.86, y + h * 0.3, 13, '#fff3d6');
      // coastline (Musandam) on the right
      A.poly(c, [[x + w * 0.62, y + h * 0.7], [x + w * 0.72, y + h * 0.55], [x + w * 0.84, y + h * 0.6], [x + w, y + h * 0.5], [x + w, y + h * 0.72]], '#b98b5e');
      A.waves(c, x, y + h * 0.7, w, '#2f6f8f', 2.5);
      A.waves(c, x, y + h * 0.8, w, '#285f7b', 2);
      // jet trailing smoke
      for (let i = 0; i < 9; i++) A.circle(c, x + w * 0.1 + i * 9, y + h * 0.14 + i * 4.2, 3 + i * 0.7, 'rgba(80,80,80,0.45)');
      A.plane(c, x + w * 0.42, y + h * 0.36, 7, '#5d6670', 0.55);
      A.fire(c, x + w * 0.36, y + h * 0.3, 4);
      // parachute and pilot
      c.beginPath(); c.arc(x + w * 0.58, y + h * 0.3, 13, Math.PI, Math.PI * 2); c.fillStyle = '#f4f4f4'; c.fill();
      c.strokeStyle = '#d0491f'; c.lineWidth = 1; c.stroke();
      A.line(c, x + w * 0.58 - 13, y + h * 0.3, x + w * 0.58, y + h * 0.5, '#666', 0.7);
      A.line(c, x + w * 0.58 + 13, y + h * 0.3, x + w * 0.58, y + h * 0.5, '#666', 0.7);
      A.person(c, x + w * 0.58, y + h * 0.6, 3.6, '#3d4a2f');
      // unmanned rescue boat
      A.poly(c, [[x + w * 0.5, y + h * 0.74], [x + w * 0.64, y + h * 0.74], [x + w * 0.62, y + h * 0.8], [x + w * 0.51, y + h * 0.8]], '#d5d9dd');
      A.rect(c, x + w * 0.54, y + h * 0.69, 10, 5, '#9aa3ab');
      label(c, 'US DRONE BOAT', x + w * 0.57, y + h * 0.92, 8.5, '#ffffff');
      label(c, 'STRAIT OF HORMUZ', x + 8, y + h * 0.96, 9, '#ffffff', 'left');
    },

    // 4 — payroll bars, the last one just below zero
    jobs(c, x, y, w, h, s) {
      A.rect(c, x, y, w, h, '#f4f1ea');
      // payroll change in thousands from data.js; bars kept left of the tag
      const v = s.fig.bars.map((b) => b[1]), names = s.fig.bars.map((b) => b[0]);
      const base = y + h * 0.72, sc = (h * 0.42) / 150, x0 = x + 30, span = w * 0.62 - 30;
      A.line(c, x + 24, base, x0 + span, base, '#444', 1);
      v.forEach((val, i) => {
        const bx = x0 + (i * span) / 3, bw = span / 3 - 8;
        const bh = Math.max(2, Math.abs(val) * sc);
        A.rect(c, bx, val >= 0 ? base - bh : base, bw, val < 0 ? 6 : bh, val < 0 ? '#c8102e' : '#6a7f99');
        label(c, names[i], bx + bw / 2, y + h - 4, 8.5, '#444');
        label(c, (val > 0 ? '+' : '') + val + 'k', bx + bw / 2, base - bh - 3, 9, val < 0 ? '#c8102e' : '#333');
      });
      label(c, 'PAYROLLS', x + w - 8, y + 16, 9, '#444', 'right');
      label(c, s.fig.note, x + w - 8, y + 28, 9, '#444', 'right', 'normal');
    },

    // 5 — Kyiv at night: missile streaks, a hit block
    kyiv(c, x, y, w, h) {
      A.sky(c, x, y, w, h, '#0b1530', '#24345a');
      A.skyline(c, x, y + 10, w, y + h, 31, '#141c2e', '#f2c14e');
      A.missile(c, x + w * 0.32, y + h * 0.22, 5, 0.6, '#c6ccd4');
      A.missile(c, x + w * 0.62, y + h * 0.16, 4.5, 0.75, '#c6ccd4');
      A.drone(c, x + w * 0.82, y + h * 0.18, 5, '#8a929c');
      A.fire(c, x + w * 0.5, y + h * 0.86, 10);
      A.smoke(c, x + w * 0.5, y + h * 0.7, h * 0.5, 5, 'rgba(120,120,130,0.5)');
    },

    // 6 — highland valley, smoke over homes, families walking out
    papua(c, x, y, w, h) {
      A.sky(c, x, y, w, h, '#bcd4c6', '#e9efe0');
      A.mountain(c, x - 20, y + h * 0.7, w * 0.6, h * 0.55, '#5f8a6a');
      A.mountain(c, x + w * 0.4, y + h * 0.7, w * 0.7, h * 0.65, '#4f7a5c');
      A.rect(c, x, y + h * 0.68, w, h * 0.32, '#9bb07b');
      for (let i = 0; i < 3; i++) {
        const hx = x + w * 0.16 + i * w * 0.16;
        A.poly(c, [[hx - 9, y + h * 0.72], [hx, y + h * 0.58], [hx + 9, y + h * 0.72]], '#6b4b2e');
        A.rect(c, hx - 7, y + h * 0.72, 14, 7, '#8b6a45');
      }
      A.smoke(c, x + w * 0.3, y + h * 0.6, h * 0.5, 3, 'rgba(60,60,60,0.45)');
      A.fire(c, x + w * 0.32, y + h * 0.72, 6);
      ['#3a3a3a', '#7a3b2e', '#2f4f6f', '#6a4c93'].forEach((col, i) => A.person(c, x + w * 0.66 + i * 11, y + h * 0.95, 4 - (i % 2) * 0.8, col));
      A.arrow(c, x + w * 0.62, y + h * 0.82, x + w * 0.95, y + h * 0.82, '#fff', 2, 7);
    },

    // 7 — capsized boat and floating life jackets
    boat(c, x, y, w, h) {
      A.sky(c, x, y, w, h, '#b9cfe0', '#e6eef3');
      A.waves(c, x, y + h * 0.45, w, '#3c79a3', 3);
      A.waves(c, x, y + h * 0.62, w, '#2f6890', 2.5);
      // overturned wooden boat, keel up, with a rescue boat and life jackets
      c.save(); c.translate(x + w * 0.4, y + h * 0.5); c.rotate(0.12);
      A.poly(c, [[-36, 4], [36, 4], [28, -9], [-28, -9]], '#7a4b2a');
      A.rect(c, -30, -10, 60, 3, '#5a3418');
      c.restore();
      A.ship(c, x + w * 0.8, y + h * 0.46, 6, '#e8e8e8', '#c8102e');
      label(c, 'RESCUE', x + w * 0.8, y + h * 0.22, 8, '#1f3a52');
      [[0.12, 0.66], [0.6, 0.7], [0.66, 0.58], [0.24, 0.8], [0.44, 0.74]].forEach(([fx, fy]) => A.rrect(c, x + w * fx, y + h * fy, 9, 7, 2, '#ff7a1a'));
      label(c, 'OFF MAHDIA', x + 30, y + 14, 8.5, '#1f3a52', 'left');
    },

    // 8 — a cracked coin with a falling price line
    bitcoin(c, x, y, w, h) {
      A.rect(c, x, y, w, h, '#1c1a14');
      A.lineChart(c, x + 8, y + 10, w - 16, h - 20, [62, 60, 58, 59, 55, 53, 54, 50, 49, 47.5], '#ff6b3d', 2, 'rgba(255,107,61,0.14)');
      const cx = x + w * 0.3, cy = y + h * 0.5;
      A.circle(c, cx, cy, 22, '#f2a900', '#b57b00', 2);
      label(c, '₿', cx, cy + 9, 26, '#fff7e0');
      A.crack(c, cx - 22, cy - 6, 44, 4, '#3a2a00');
      label(c, '$50,000', x + w - 8, y + 18, 10, '#cfcfcf', 'right', 'normal');
      A.line(c, x + w * 0.55, y + 24, x + w - 8, y + 24, '#cfcfcf', 0.8);
    },

    // 9 — rupee coins climbing to 6%
    rbi(c, x, y, w, h) {
      A.rect(c, x, y, w, h, '#eaf1ec');
      // three steps of coins on the left, the new rate on the right, nothing under the tag
      for (let i = 0; i < 3; i++) A.rect(c, x + 12 + i * 22, y + h - 12 - i * 12, 22, 12 + i * 12, '#c7d9cc');
      for (let i = 0; i < 3; i++) A.coins(c, x + 23 + i * 22, y + h - 16 - i * 12, 2, 7, '#d4a62a');
      label(c, '₹', x + 67, y + h - 50, 14, '#5b3a00');
      A.arrow(c, x + 30, y + 30, x + 78, y + 10, '#1d7a46', 3, 9);
      label(c, '6.0%', x + w - 10, y + 32, 26, '#1d7a46', 'right');
      label(c, 'was 5.5%', x + w - 10, y + 46, 9, '#555', 'right', 'normal');
    },

    // 10 — gavel, drone and the reduced sentence
    yoon(c, x, y, w, h) {
      A.rect(c, x, y, w, h, '#efe9f3');
      // court, gavel and drone in the left half; the sentence change alone on the right
      A.columns(c, x + 24, y + 8, 40, h - 14, '#d8cfe0', '#a998b8');
      A.gavel(c, x + 70, y + h * 0.42, 6, '#7b4a2a');
      A.drone(c, x + 62, y + h * 0.78, 5, '#5e6772');
      label(c, '30', x + w - 50, y + 34, 22, '#888');
      A.line(c, x + w - 64, y + 30, x + w - 36, y + 20, '#c8102e', 3);
      label(c, '23', x + w - 17, y + 34, 24, '#c8102e');
      label(c, 'YEARS', x + w - 33, y + 47, 8.5, '#555');
    },

    // 11 — "classified" folder, gavel and cell bars
    bolton(c, x, y, w, h) {
      A.rect(c, x, y, w, h, '#ece8df');
      A.bars(c, x + w - 52, y + 8, 42, h - 16, '#59606a');
      A.rrect(c, x + 16, y + 16, 62, 44, 3, '#d9b46a');
      A.rect(c, x + 16, y + 12, 26, 6, '#d9b46a');
      c.save(); c.translate(x + 47, y + 40); c.rotate(-0.18);
      c.strokeStyle = '#c8102e'; c.lineWidth = 1.6; c.strokeRect(-30, -8, 60, 15);
      label(c, 'CLASSIFIED', 0, 4, 9, '#c8102e');
      c.restore();
      A.gavel(c, x + w * 0.56, y + h * 0.55, 9, '#6b3f22');
    },

    // 12 — shadow-fleet tanker with a boarding boat and a ring of flags
    shadowFleet(c, x, y, w, h) {
      A.sky(c, x, y, w, h, '#a9bfd0', '#dbe5ec');
      A.waves(c, x, y + h * 0.68, w, '#3d6e8f', 2);
      A.ship(c, x + w * 0.45, y + h * 0.66, 13, '#5b3a2e', '#8c7a6b');
      A.poly(c, [[x + w * 0.78, y + h * 0.8], [x + w * 0.95, y + h * 0.8], [x + w * 0.92, y + h * 0.88], [x + w * 0.8, y + h * 0.88]], '#2c3e50');
      A.person(c, x + w * 0.85, y + h * 0.8, 2.6, '#1d2b3a');
      const flags = [{ v: ['#002395', '#fff', '#ed2939'] }, { h: ['#c8102e', '#fff', '#012169'] }, { h: ['#fff', '#d4213d'] },
        { h: ['#0057b7', '#ffd700'] }, { h: ['#000', '#dd0000', '#ffce00'] }, { v: ['#009246', '#fff', '#ce2b37'] }];
      flags.forEach((f, i) => A.flag(c, x + 28 + i * 22, y + 6, 17, 11, f, false));
    },

    // 13 — round table with ten small flags
    eco(c, x, y, w, h) {
      A.rect(c, x, y, w, h, '#f1ebe0');
      c.beginPath(); c.ellipse(x + w / 2, y + h * 0.62, w * 0.36, h * 0.2, 0, 0, Math.PI * 2); c.fillStyle = '#8a6a4a'; c.fill();
      const cols = ['#239f40', '#01411c', '#c8102e', '#0099b5', '#00a3dd', '#ffd100', '#e30a17', '#0033a0', '#ce1126', '#00843d'];
      for (let i = 0; i < 10; i++) {
        const a = Math.PI + (i * Math.PI) / 9;
        const fx = x + w / 2 + Math.cos(a) * w * 0.4, fy = y + h * 0.62 + Math.sin(a) * h * 0.35;
        A.person(c, fx, fy + 4, 3.4, '#4a4f57');
        A.rect(c, fx - 4, fy - 18, 8, 5, cols[i]);
      }
      label(c, 'TEHRAN', x + w / 2, y + h * 0.66, 10, '#fff');
    },

    // 14 — wanted notice beside a wide-body jet
    madagascar(c, x, y, w, h) {
      A.sky(c, x, y, w, h, '#cfe3ef', '#eef4f6');
      A.rect(c, x, y + h * 0.8, w, h * 0.2, '#9a9a8e');
      for (let i = 0; i < 4; i++) A.rect(c, x + 10 + i * 40, y + h * 0.89, 22, 2, '#e7e3c8');
      A.plane(c, x + w * 0.7, y + h * 0.46, 9, '#e9edf1', -0.08);
      label(c, '777 → MAHAN AIR', x + w * 0.7, y + h * 0.18, 8, '#33506b');
      const px = x + 30;
      A.rect(c, px, y + 8, 44, 54, '#f6eccf');
      c.strokeStyle = '#b9a77c'; c.lineWidth = 1; c.strokeRect(px + 0.5, y + 8.5, 43, 53);
      label(c, 'WANTED', px + 22, y + 20, 9, '#7a1f12');
      A.circle(c, px + 22, y + 32, 7, '#a5927a');
      A.rect(c, px + 13, y + 40, 18, 10, '#a5927a');
      label(c, 'INTERPOL', px + 22, y + 58, 6.5, '#7a1f12');
    },

    // 15 — crown over a robot head and a scroll of principles
    aiPrinciples(c, x, y, w, h) {
      A.rect(c, x, y, w, h, '#ece6f5');
      const cx = x + w * 0.32;
      A.poly(c, [[cx - 16, y + 24], [cx - 16, y + 10], [cx - 8, y + 17], [cx, y + 6], [cx + 8, y + 17], [cx + 16, y + 10], [cx + 16, y + 24]], '#d4a62a');
      A.rrect(c, cx - 15, y + 30, 30, 26, 5, '#7d8aa0');
      A.circle(c, cx - 6, y + 41, 3.5, '#9be7ff'); A.circle(c, cx + 6, y + 41, 3.5, '#9be7ff');
      A.rect(c, cx - 7, y + 49, 14, 2, '#30394a');
      A.rect(c, cx - 2, y + 56, 4, 8, '#7d8aa0');
      A.rect(c, x + w * 0.56, y + 10, w * 0.36, h - 18, '#fbf6e6');
      for (let i = 0; i < 10; i++) {
        label(c, String(i + 1), x + w * 0.6, y + 17 + i * 5.2, 4.5, '#5a3f8a', 'left');
        A.line(c, x + w * 0.66, y + 15.5 + i * 5.2, x + w * 0.88, y + 15.5 + i * 5.2, '#8d86a8', 1);
      }
    },
  };
})();
