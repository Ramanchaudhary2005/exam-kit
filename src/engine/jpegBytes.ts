// Pure byte-level JPEG helpers. No DOM access, so they are unit-testable in Node.

const JFIF_ID = [0x4a, 0x46, 0x49, 0x46, 0x00]; // "JFIF\0"
const MAX_SEGMENT_BYTES = 65535; // marker (2) + length field value (<= 65535)

function hasJfifAt2(bytes: Uint8Array): boolean {
  if (bytes.length < 18) return false;
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return false; // SOI
  if (bytes[2] !== 0xff || bytes[3] !== 0xe0) return false; // APP0
  return JFIF_ID.every((b, i) => bytes[6 + i] === b);
}

function findEoi(bytes: Uint8Array): number {
  for (let i = bytes.length - 2; i >= 0; i--) {
    if (bytes[i] === 0xff && bytes[i + 1] === 0xd9) return i;
  }
  return bytes.length;
}

/**
 * Inserts JPEG COM (0xFF 0xFE) segments before EOI so the file grows by exactly
 * `padBytes` (or padBytes rounded up to 4 when it is 1-3). Payload is zero-filled.
 */
export function insertComSegments(bytes: Uint8Array, padBytes: number): Uint8Array {
  if (padBytes <= 0) return bytes;
  const total = Math.max(4, padBytes);
  const count = Math.ceil(total / MAX_SEGMENT_BYTES);
  const base = Math.floor(total / count);
  const rem = total % count;

  const segments: number[] = [];
  for (let s = 0; s < count; s++) {
    const size = base + (s < rem ? 1 : 0); // total bytes of this segment, incl. FF FE
    const lengthField = size - 2;          // counts the 2 length bytes + payload
    segments.push(0xff, 0xfe, (lengthField >> 8) & 0xff, lengthField & 0xff);
    for (let k = 0; k < size - 4; k++) segments.push(0x00);
  }

  const eoi = findEoi(bytes);
  const out = new Uint8Array(bytes.length + segments.length);
  out.set(bytes.subarray(0, eoi), 0);
  out.set(segments, eoi);
  out.set(bytes.subarray(eoi), eoi + segments.length);
  return out;
}

/**
 * Pads a JPEG so its final size lands inside [minBytes, maxBytes].
 * Targets minBytes + half the range to leave headroom on both sides.
 */
export function padJpegToRange(bytes: Uint8Array, minBytes: number, maxBytes: number): Uint8Array {
  if (bytes.length >= minBytes) return bytes;
  const extra = Math.floor((maxBytes - minBytes) / 2);
  const need = minBytes - bytes.length + extra;
  return insertComSegments(bytes, need);
}

/** Ensures a JFIF APP0 segment exists (inserted right after SOI if missing). */
export function ensureJfif(bytes: Uint8Array): Uint8Array {
  if (hasJfifAt2(bytes)) return bytes;
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('Not a JPEG: missing SOI marker.');
  const app0 = [
    0xff, 0xe0, 0x00, 0x10, // APP0, length 16
    0x4a, 0x46, 0x49, 0x46, 0x00, // "JFIF\0"
    0x01, 0x01, // version 1.1
    0x01, // units: 1 = dots per inch
    0x00, 0x48, // Xdensity 72 (placeholder, patched later)
    0x00, 0x48, // Ydensity 72
    0x00, 0x00, // thumbnail 0x0
  ];
  const out = new Uint8Array(bytes.length + app0.length);
  out.set(bytes.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(bytes.subarray(2), 2 + app0.length);
  return out;
}

/**
 * Writes DPI into JFIF APP0: byte 13 = units (1 = dpi), bytes 14-15 = Xdensity,
 * bytes 16-17 = Ydensity (big-endian). Mutates `bytes`. Returns false if no JFIF header.
 */
export function setJfifDensity(bytes: Uint8Array, dpi: number): boolean {
  if (!hasJfifAt2(bytes)) return false;
  const d = Math.max(1, Math.min(65535, Math.round(dpi)));
  bytes[13] = 0x01;
  bytes[14] = (d >> 8) & 0xff;
  bytes[15] = d & 0xff;
  bytes[16] = (d >> 8) & 0xff;
  bytes[17] = d & 0xff;
  return true;
}

export interface JfifDensity {
  units: number;
  xDensity: number;
  yDensity: number;
}

export function readJfifDensity(bytes: Uint8Array): JfifDensity | null {
  if (!hasJfifAt2(bytes)) return null;
  return {
    units: bytes[13],
    xDensity: (bytes[14] << 8) | bytes[15],
    yDensity: (bytes[16] << 8) | bytes[17],
  };
}
