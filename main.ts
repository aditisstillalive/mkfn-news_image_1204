// main.ts — entry program for make.fun news-image-20261204: "Friday 4 December 2026, the world's news in one image".
// The picture is drawn ahead of time by poster/ (own Canvas 2D code, rendered by tools/build.sh) into entry.png.
// This program checks that file against the gate's limits — a whole PNG (signature, every chunk's CRC, IHDR..IEND),
// at most 1 MiB and 1024×1024 — and writes it to /output/entry.png (or $MAKEFUN_OUTPUT_DIR). Node 22, standard library.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const png = readFileSync(new URL('./entry.png', import.meta.url));
const problems = checkPng(png);
for (const p of problems) console.error(`entry.png: ${p}`);

writeFileSync(join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png'), png);
console.log(`wrote entry.png (${png.length} bytes)${problems.length ? `, ${problems.length} problem(s)` : ', gate checks pass'}`);

/** Every way `b` breaks the gate's PNG rules; empty when it is a whole PNG within the limits. */
function checkPng(b: Buffer): string[] {
  const out: string[] = [];
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length > MAX_BYTES) out.push(`${b.length} bytes, over ${MAX_BYTES}`);
  if (!sig.every((v, i) => b[i] === v)) return [...out, 'no PNG signature'];
  let at = 8;
  let sawEnd = false;
  let first = true;
  while (at + 12 <= b.length) {
    const len = b.readUInt32BE(at);
    const type = b.toString('latin1', at + 4, at + 8);
    if (at + 12 + len > b.length) { out.push(`chunk ${type} runs past the end of the file`); break; }
    if (first && type !== 'IHDR') out.push('first chunk is not IHDR');
    if (type === 'IHDR') {
      const w = b.readUInt32BE(at + 8), h = b.readUInt32BE(at + 12);
      if (w < 1 || h < 1 || w > MAX_SIDE || h > MAX_SIDE) out.push(`${w}x${h} pixels, limit ${MAX_SIDE}x${MAX_SIDE}`);
    }
    if (crc32(b.subarray(at + 4, at + 8 + len)) !== b.readUInt32BE(at + 8 + len)) out.push(`bad CRC on chunk ${type}`);
    first = false;
    at += 12 + len;
    if (type === 'IEND') { sawEnd = true; break; }
  }
  if (!sawEnd) out.push('no IEND chunk');
  return out;
}

/** CRC-32 (ISO-HDLC), the checksum PNG puts after every chunk. */
function crc32(data: Uint8Array): number {
  let crc = ~0;
  for (const byte of data) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}
