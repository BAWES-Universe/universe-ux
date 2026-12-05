import { deflateSync } from 'node:zlib';
function crc32(buf) { let c, crc = 0xffffffff; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xffffffff) >>> 0; }
export function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
/** A clean PNG: header, one tiny image, end. `extra` chunks go before IEND. */
export function png({ extra = [], trailing = null } = {}) {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(2, 0); ihdr.writeUInt32BE(2, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.from([0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0].slice(0, 14));
  const body = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat([raw, Buffer.alloc(0)]))), ...extra, chunk('IEND', Buffer.alloc(0))]);
  return trailing ? Buffer.concat([body, Buffer.from(trailing)]) : body;
}
export function jpeg({ app1 = null, comment = null, trailing = null } = {}) {
  const seg = (m, data) => { const h = Buffer.alloc(4); h[0] = 0xff; h[1] = m; h.writeUInt16BE(data.length + 2, 2); return Buffer.concat([h, data]); };
  const parts = [Buffer.from([0xff, 0xd8]), seg(0xe0, Buffer.from('JFIF\0\x01\x01\0\0\x01\0\x01\0\0', 'latin1'))];
  if (app1) parts.push(seg(0xe1, app1));
  if (comment) parts.push(seg(0xfe, Buffer.from(comment)));
  parts.push(seg(0xda, Buffer.from([1, 1, 0, 0, 63, 0])), Buffer.from([0x12, 0x34, 0xff, 0x00, 0x56]), Buffer.from([0xff, 0xd9]));
  if (trailing) parts.push(Buffer.from(trailing));
  return Buffer.concat(parts);
}
/** Exif block with an IFD0 holding the GPS pointer tag, little endian. */
export function exifWithGps() {
  const t = Buffer.alloc(8 + 2 + 12 + 4);
  t.write('II', 0, 'latin1'); t.writeUInt16LE(42, 2); t.writeUInt32LE(8, 4);
  t.writeUInt16LE(1, 8); t.writeUInt16LE(0x8825, 10); t.writeUInt16LE(4, 12); t.writeUInt32LE(1, 14); t.writeUInt32LE(0, 18);
  return Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), t]);
}
export function gif({ comment = null, trailing = null } = {}) {
  const parts = [Buffer.from('GIF89a', 'latin1'), Buffer.from([1, 0, 1, 0, 0x00, 0, 0])];
  if (comment) parts.push(Buffer.from([0x21, 0xfe, comment.length]), Buffer.from(comment), Buffer.from([0]));
  parts.push(Buffer.from([0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 0x01, 0]), Buffer.from([0x3b]));
  if (trailing) parts.push(Buffer.from(trailing));
  return Buffer.concat(parts);
}
export function webp({ exif = false, trailing = null } = {}) {
  const c = (type, data) => { const h = Buffer.alloc(8); h.write(type, 0, 'latin1'); h.writeUInt32LE(data.length, 4); return Buffer.concat([h, data, data.length & 1 ? Buffer.alloc(1) : Buffer.alloc(0)]); };
  const chunks = [c('VP8L', Buffer.from([0x2f, 0, 0, 0, 0, 0]))];
  if (exif) chunks.push(c('EXIF', Buffer.from('Exif\0\0II*\0', 'latin1')));
  const body = Buffer.concat([Buffer.from('WEBP', 'latin1'), ...chunks]);
  const head = Buffer.alloc(8); head.write('RIFF', 0, 'latin1'); head.writeUInt32LE(body.length, 4);
  const out = Buffer.concat([head, body]);
  return trailing ? Buffer.concat([out, Buffer.from(trailing)]) : out;
}
