import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  buildInlinedBundledPortraitsSource,
  buildRuntimeOverrideBundledPortraitsSource,
  getImageMimeType,
  parseBundledPortraitMappings,
} from '../../scripts/standalonePortraits.mjs';

test('getImageMimeType maps common portrait image extensions', () => {
  assert.equal(getImageMimeType('coach-bielsa.webp'), 'image/webp');
  assert.equal(getImageMimeType('coach-martino.jpg'), 'image/jpeg');
  assert.equal(getImageMimeType('badge.PNG'), 'image/png');
  assert.equal(getImageMimeType('crest.svg'), 'image/svg+xml');
});

test('parseBundledPortraitMappings extracts keys and paths cleanly', () => {
  const sample = `
export const BUNDLED_PORTRAITS: Record<string, string> = {
  "coach:coach-bielsa": "/portraits/coaches/coach-bielsa.webp",
  "player:cabj-1970-1-hugo-orlando-gatti": "/portraits/players/cabj-1970-1-hugo-orlando-gatti.webp",
};
`;
  const parsed = parseBundledPortraitMappings(sample);
  assert.deepEqual(parsed, [
    { key: 'coach:coach-bielsa', url: '/portraits/coaches/coach-bielsa.webp' },
    {
      key: 'player:cabj-1970-1-hugo-orlando-gatti',
      url: '/portraits/players/cabj-1970-1-hugo-orlando-gatti.webp',
    },
  ]);
});

test('buildInlinedBundledPortraitsSource embeds disk images as data URIs and preserves count', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wagner-portraits-'));
  try {
    const coachDir = path.join(tmpDir, 'portraits', 'coaches');
    const playerDir = path.join(tmpDir, 'portraits', 'players');
    fs.mkdirSync(coachDir, { recursive: true });
    fs.mkdirSync(playerDir, { recursive: true });
    fs.writeFileSync(path.join(coachDir, 'bielsa.webp'), Buffer.from('RIFFWEBP'));
    fs.writeFileSync(path.join(playerDir, 'roman.jpg'), Buffer.from('JPEGDATA'));

    const src = `
export const BUNDLED_PORTRAITS: Record<string, string> = {
  "coach:bielsa": "/portraits/coaches/bielsa.webp",
  "player:roman": "/portraits/players/roman.jpg",
};
`;
    const result = buildInlinedBundledPortraitsSource(src, tmpDir);
    assert.equal(result.count, 2);
    assert.ok(result.code.includes('data:image/webp;base64,UklGRldFQlA='));
    assert.ok(result.code.includes('data:image/jpeg;base64,SlBFR0RBVEE='));
    assert.equal(result.code.includes('/portraits/'), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('buildRuntimeOverrideBundledPortraitsSource merges window.__WAGNER_PORTRAITS__ at runtime', () => {
  const src = `
export const BUNDLED_PORTRAITS: Record<string, string> = {
  "player:cabj-1": "/portraits/players/cabj-1.webp",
};
`;
  const out = buildRuntimeOverrideBundledPortraitsSource(src);
  assert.ok(out.includes('window.__WAGNER_PORTRAITS__'));
  assert.ok(out.includes('"player:cabj-1": "/portraits/players/cabj-1.webp"'));
  assert.ok(out.includes('export const BUNDLED_PORTRAITS'));
});
