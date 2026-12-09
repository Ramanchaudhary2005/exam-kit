// Lightweight self-checks. Pure logic only (no DOM), so these run under Node/tsx.
import { A4_PT } from './pdfEngine';
import { padJpegToRange, ensureJfif, setJfifDensity, readJfifDensity } from './jpegBytes';
import { sanitizeFileName } from './core';
import { searchExams } from '../data/searchIndex';

export interface CheckResult {
  name: string;
  passed: boolean;
  detail: string;
}

const SOI_EOI = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);

export function runEngineChecks(): CheckResult[] {
  const results: CheckResult[] = [];
  const check = (name: string, passed: boolean, detail: string) => results.push({ name, passed, detail });

  // 1. A4 page sizing
  check(
    'A4 page size in points',
    A4_PT.width === 595.28 && A4_PT.height === 841.89,
    `${A4_PT.width} x ${A4_PT.height}`,
  );

  // 2. Min-KB padding lands inside [min, max]
  const minB = 2048;
  const maxB = 4096;
  const padded = padJpegToRange(SOI_EOI, minB, maxB);
  check(
    'Min-KB COM padding stays within KB range',
    padded.length >= minB && padded.length <= maxB,
    `length=${padded.length}, range=[${minB}, ${maxB}]`,
  );
  check(
    'COM padding keeps SOI/EOI markers',
    padded[0] === 0xff && padded[1] === 0xd8 && padded[padded.length - 2] === 0xff && padded[padded.length - 1] === 0xd9,
    'SOI at start, EOI at end',
  );

  // 3. JFIF DPI patch writes bytes 13-17
  const jfif = ensureJfif(SOI_EOI);
  const wrote = setJfifDensity(jfif, 300);
  const density = readJfifDensity(jfif);
  check(
    'JFIF DPI header patch (300 DPI)',
    wrote && density !== null && density.units === 1 && density.xDensity === 300 && density.yDensity === 300,
    JSON.stringify(density),
  );

  // 4. Clean filenames
  const fn = sanitizeFileName('my sign (final).JPG', '.jpg');
  check('Filename sanitisation', fn === 'my_sign_final.jpg', fn);

  // 5. Alias resolution
  const hit = searchExams('IAS')[0];
  check('Alias IAS -> UPSC', hit?.exam.id === 'upsc', hit ? hit.exam.id : 'no hit');

  return results;
}

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('verify.ts')) {
  const res = runEngineChecks();
  for (const r of res) console.log(`${r.passed ? 'PASS' : 'FAIL'}  ${r.name}  (${r.detail})`);
  if (res.some((r) => !r.passed)) process.exitCode = 1;
}
