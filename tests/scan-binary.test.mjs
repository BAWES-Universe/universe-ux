import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanBinary, scanSvg } from '../tools/scan/binary.mjs';
import { png, jpeg, gif, webp, chunk, exifWithGps } from './scan-png.mjs';
import { fake, j } from './scan-helpers.mjs';

const blocks = (buf, ext) => scanBinary(buf, ext).filter((f) => f.severity === 'block').map((f) => f.rule);
const text = (s) => Buffer.from(s, 'latin1');

test('clean pictures pass', () => {
  assert.deepEqual(blocks(png(), 'png'), []);
  assert.deepEqual(blocks(jpeg(), 'jpg'), []);
  assert.deepEqual(blocks(gif(), 'gif'), []);
  assert.deepEqual(blocks(webp(), 'webp'), []);
});

test('PNG: hidden text chunks, camera data and unknown chunks are blocked, even when the text is harmless', () => {
  assert.deepEqual(blocks(png({ extra: [chunk('tEXt', text('Comment\0hello'))] }), 'png'), ['picture-metadata']);
  assert.deepEqual(blocks(png({ extra: [chunk('iTXt', text('XML:com.adobe.xmp\0\0\0\0\0<x/>'))] }), 'png'), ['picture-metadata']);
  assert.deepEqual(blocks(png({ extra: [chunk('eXIf', text('II*\0'))] }), 'png'), ['picture-metadata']);
  assert.deepEqual(blocks(png({ extra: [chunk('prIv', text('secret stuff'))] }), 'png'), ['picture-metadata']);
});

test('PNG: a key hidden in a text chunk is found twice over (hidden chunk and the key itself)', () => {
  const r = blocks(png({ extra: [chunk('tEXt', text('Comment\0' + fake.anthropic()))] }), 'png');
  assert.ok(r.includes('picture-metadata') && r.includes('anthropic-key'));
});

test('bytes after the end of a picture are blocked', () => {
  assert.deepEqual(blocks(png({ trailing: 'hidden payload here' }), 'png'), ['picture-trailing-data']);
  assert.deepEqual(blocks(jpeg({ trailing: 'hidden payload here' }), 'jpeg'), ['picture-trailing-data']);
  assert.deepEqual(blocks(gif({ trailing: 'hidden payload here' }), 'gif'), ['picture-trailing-data']);
  assert.deepEqual(blocks(webp({ trailing: 'hidden payload here' }), 'webp'), ['picture-trailing-data']);
});

test('JPEG: Exif with a GPS location, comments and unknown segments are blocked', () => {
  const gps = scanBinary(jpeg({ app1: exifWithGps() }), 'jpg');
  assert.ok(gps.some((f) => f.rule === 'picture-metadata' && f.severity === 'block' && /GPS/.test(f.message)));
  assert.deepEqual(blocks(jpeg({ comment: 'taken at home' }), 'jpg'), ['picture-metadata']);
  assert.deepEqual(blocks(jpeg({ app1: text(j('ht', 'tp://ns.adobe.com/xap/1.0/') + '\0<x:xmpmeta/>') }), 'jpg'), ['picture-metadata']);
});

test('GIF and WebP: comments and EXIF are blocked', () => {
  assert.deepEqual(blocks(gif({ comment: 'made by sam' }), 'gif'), ['picture-metadata']);
  assert.deepEqual(blocks(webp({ exif: true }), 'webp'), ['picture-metadata']);
});

test('a file that is not what its name says is blocked', () => {
  assert.deepEqual(blocks(text('MZ\0\0 not a picture'), 'png'), ['file-type']);
  assert.deepEqual(blocks(png(), 'jpg'), ['file-type']);
});

test('kinds of binary file that cannot be read here are not accepted', () => {
  for (const ext of ['zip', 'pdf', 'exe', 'bin', 'sqlite', 'ico']) assert.deepEqual(blocks(Buffer.from([0, 1, 2, 3]), ext), ['file-type'], ext);
});

test('a key inside the bytes of a video is found', () => {
  const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 16]), text('ftypisom\0\0\0\0'), text('....tool=' + fake.github() + '....')]);
  assert.ok(scanBinary(mp4, 'mp4').some((f) => f.rule === 'github-token'));
});

test('a GPS location in a video is blocked', () => {
  const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 16]), text('ftypisom\0\0\0\0'), Buffer.from([0xa9]), text('xyz+29.3759+047.9774/')]);
  assert.ok(scanBinary(mp4, 'mp4').some((f) => f.rule === 'video-location' && f.severity === 'block'));
});

test('an SVG must not run code or load from elsewhere', () => {
  assert.deepEqual(scanSvg(j('<svg xmlns="ht', 'tp://www.w3.org/2000/svg">') + '<rect width="1" height="1"/></svg>'), []);
  for (const bad of ['<svg><script>alert(1)</script></svg>', '<svg onload="x()"></svg>', '<svg><foreignObject/></svg>', '<svg><image href="https://example.com/a.png"/></svg>']) {
    assert.equal(scanSvg(bad).length > 0, true, bad);
  }
});

test('an SVG address written with character references is still read as an address', () => {
  const ref = (s) => [...s].map((c) => `&#${c.charCodeAt(0)};`).join('');
  assert.equal(scanSvg(j('<svg><image href="&#104;', 'ttps://example.com/a.png"/></svg>')).length > 0, true);
  assert.equal(scanSvg(`<svg><image href="${ref(j('ht', 'tps://example.com/a.png'))}"/></svg>`).length > 0, true);
  assert.equal(scanSvg(`<svg><rect style="fill:url(&#x68;ttps://example.com/p)"/></svg>`).length > 0, true);
  assert.equal(scanSvg('<svg><text>a &amp; b &#9731;</text></svg>').length, 0);
});

test('findings about one file never match the same kind of finding in another', () => {
  const a = scanSvg('<svg><script>alert(1)</script></svg>')[0];
  const b = scanSvg('<svg><script>alert(2)</script></svg>')[0];
  assert.equal(a.rule, b.rule);
  assert.notEqual(a.fingerprint, b.fingerprint);
  assert.deepEqual(scanSvg('<svg><script>alert(1)</script></svg>')[0], a);
});

test('an extension that is an inherited object name (constructor, toString) is a refused type, not a crash', () => {
  for (const ext of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) assert.deepEqual(blocks(Buffer.from([0, 1, 2, 3]), ext), ['file-type'], ext);
});
