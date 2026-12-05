// main.ts — entry program for make.fun news-image-20261204: "Friday 4 December 2026, the world's news in one image".
// The picture is drawn ahead of time by poster/ (own Canvas 2D code, rendered by tools/build.sh) into entry.png.
// This program checks that file against the gate's limits — a whole PNG (signature, every chunk's CRC, IHDR..IEND),
// at most 1 MiB and 1024×1024 — and writes it to /output/entry.png (or $MAKEFUN_OUTPUT_DIR). Node 22, standard library.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const image = readFileSync(new URL('./entry.png', import.meta.url));
const report = checkImage(image);
for (const p of report.problems) console.error(`entry.png: ${p}`);

// Copied whatever the check says, so the gate still sees the bytes; a failed check then ends the run with exit code 1
// so a local run or CI stops on it.
writeFileSync(join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png'), image);
console.log(`wrote entry.png: ${report.kind} ${report.width}x${report.height}, ${image.length} bytes` +
  (report.problems.length ? `, ${report.problems.length} problem(s)` : ', gate checks pass'));
if (report.problems.length) process.exitCode = 1;

interface Report { kind: 'PNG' | 'JPEG' | 'unknown'; width: number; height: number; problems: string[] }

/** The gate's rules, told apart by the first bytes as the gate does: a whole PNG or a whole JPEG within the limits. */
function checkImage(b: Buffer): Report {
  const r: Report = b[0] === 0x89 ? checkPng(b) : b[0] === 0xff && b[1] === 0xd8 ? checkJpeg(b)
    : { kind: 'unknown', width: 0, height: 0, problems: ['neither a PNG nor a JPEG signature'] };
  if (b.length > MAX_BYTES) r.problems.push(`${b.length} bytes, over ${MAX_BYTES}`);
  if (r.kind !== 'unknown' && (r.width < 1 || r.height < 1 || r.width > MAX_SIDE || r.height > MAX_SIDE))
    r.problems.push(`${r.width}x${r.height} pixels, limit ${MAX_SIDE}x${MAX_SIDE}`);
  return r;
}

/** PNG: signature, IHDR first (13 bytes, valid depth/colour pair), every chunk inside the file with a good CRC, IDAT, IEND. */
function checkPng(b: Buffer): Report {
  const r: Report = { kind: 'PNG', width: 0, height: 0, problems: [] };
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (!sig.every((v, i) => b[i] === v)) { r.problems.push('broken PNG signature'); return r; }
  const depths: Record<number, number[]> = { 0: [1, 2, 4, 8, 16], 2: [8, 16], 3: [1, 2, 4, 8], 4: [8, 16], 6: [8, 16] };
  let at = 8, sawEnd = false, sawData = false, first = true;
  while (at + 12 <= b.length) {
    const len = b.readUInt32BE(at);
    const type = b.toString('latin1', at + 4, at + 8);
    if (at + 12 + len > b.length) { r.problems.push(`chunk ${type} runs past the end of the file`); break; }
    if (first && type !== 'IHDR') r.problems.push('first chunk is not IHDR');
    if (type === 'IHDR') {
      r.width = b.readUInt32BE(at + 8); r.height = b.readUInt32BE(at + 12);
      const depth = b[at + 16]!, colour = b[at + 17]!;
      if (len !== 13) r.problems.push(`IHDR is ${len} bytes, not 13`);
      if (!depths[colour]?.includes(depth)) r.problems.push(`IHDR bit depth ${depth} with colour type ${colour} is not allowed`);
    }
    if (type === 'IDAT') sawData = true;
    if (crc32(b.subarray(at + 4, at + 8 + len)) !== b.readUInt32BE(at + 8 + len)) r.problems.push(`bad CRC on chunk ${type}`);
    first = false;
    at += 12 + len;
    if (type === 'IEND') { sawEnd = true; break; }
  }
  if (!sawData) r.problems.push('no IDAT (image data) chunk');
  if (!sawEnd) r.problems.push('no IEND chunk');
  return r;
}

/** JPEG: segments walked from SOI; size from the first frame header; entropy data scanned through to the EOI marker. */
function checkJpeg(b: Buffer): Report {
  const r: Report = { kind: 'JPEG', width: 0, height: 0, problems: [] };
  let at = 2;
  while (at + 2 <= b.length) {
    if (b[at] !== 0xff) { r.problems.push(`no marker at byte ${at}`); return r; }
    const m = b[at + 1]!;
    if (m === 0xd9) return r; // EOI: whole file
    if (m === 0xff || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { at += m === 0xff ? 1 : 2; continue; }
    if (at + 4 > b.length) break;
    const len = b.readUInt16BE(at + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc && !r.width) {
      r.height = b.readUInt16BE(at + 5); r.width = b.readUInt16BE(at + 7);
    }
    at += 2 + len;
    if (m === 0xda) { // scan data: skip to the next marker that is not a stuffed 0x00 or a restart
      while (at + 1 < b.length && !(b[at] === 0xff && b[at + 1] !== 0x00 && !(b[at + 1]! >= 0xd0 && b[at + 1]! <= 0xd7))) at++;
    }
  }
  r.problems.push('no EOI end marker');
  return r;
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
