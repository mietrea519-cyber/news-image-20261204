// The World in One Day — Friday 4 December 2026 (Node 22, standard library only).
// The entry image lives beside this file as entry.png; the program copies it to
// /output/entry.png (or $MAKEFUN_OUTPUT_DIR outside the grader container).
// It never deletes the output directory itself — on the grader /output is a
// mount point, so only the file inside it is written.

import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SRC = new URL('./entry.png', import.meta.url);
const DEST = join(OUT_DIR, 'entry.png');

const buf = readFileSync(SRC);
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!buf.subarray(0, 8).equals(PNG_SIG)) {
  console.error('entry.png is not a PNG');
  process.exit(1);
}
if (buf.length > 1048576) {
  console.error(`entry.png is ${buf.length} bytes (max 1048576)`);
  process.exit(1);
}
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  console.error(`entry.png is ${width}x${height} (max 1024x1024)`);
  process.exit(1);
}

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SRC, DEST);
console.log(`copied entry.png (${buf.length} bytes, ${width}x${height}) -> ${DEST}`);
console.log(`verify: ${statSync(DEST).size} bytes on disk`);

// Prove the copy is byte-identical: hash both sides and refuse a mismatch,
// so a partial write can never pass as a valid entry.
const digest = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const srcHash = digest(SRC.pathname);
const dstHash = digest(DEST);
if (srcHash !== dstHash) {
  console.error(`copy mismatch: source ${srcHash} != output ${dstHash}`);
  process.exit(1);
}
console.log(`verified identical sha256 ${srcHash}`);
