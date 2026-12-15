import test from 'node:test';
import assert from 'node:assert/strict';
import { BUNDLED_PORTRAITS } from '../data/bundledPortraits';
import {
  isExternalHttpUrl,
  mergeBundledAndStoredPhotos,
  resolveCoachFallbackPortrait,
  resolveCoachPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
  sanitizeStoredPhotos,
} from './portraitResolver';

test('resolvePlayerPortrait falls back to canonical bundled portrait even if custom photoId is missing', () => {
  const sampleKey = Object.keys(BUNDLED_PORTRAITS).find((k) => k.startsWith('player:'));
  assert.ok(sampleKey, 'Expected bundled player portrait key');
  const templateId = sampleKey.slice('player:'.length);

  const resolved = resolvePlayerPortrait(
    {},
    templateId,
    'stale-custom-photo-id',
    '/fallback-player.jpg',
  );
  assert.equal(resolved, BUNDLED_PORTRAITS[sampleKey]);
});

test('resolvePlayerPortrait prefers custom photoId or canonical photos entry over bundled portrait', () => {
  const sampleKey = Object.keys(BUNDLED_PORTRAITS).find((k) => k.startsWith('player:'));
  assert.ok(sampleKey);
  const templateId = sampleKey.slice('player:'.length);

  const customDataUrl = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4';
  const resolved = resolvePlayerPortrait(
    {
      ...BUNDLED_PORTRAITS,
      'custom:slot-1': customDataUrl,
    },
    templateId,
    'custom:slot-1',
    '/fallback-player.jpg',
  );
  assert.equal(resolved, customDataUrl);
});

test('sanitizeStoredPhotos strips empty or invalid entries while preserving images and custom spell audios', () => {
  const clean = sanitizeStoredPhotos({
    'player:nob-1990-1-scoponi': '',
    'coach:coach-bielsa': 'undefined',
    'player:valid': 'data:image/png;base64,AAAA',
    'player:local': '/portraits/players/valid.webp',
    'audio:kiosco-hechizo-martiiin': 'data:audio/mpeg;base64,SUQz',
  });

  assert.equal(clean['player:nob-1990-1-scoponi'], undefined);
  assert.equal(clean['coach:coach-bielsa'], undefined);
  assert.equal(clean['player:valid'], 'data:image/png;base64,AAAA');
  assert.equal(clean['player:local'], '/portraits/players/valid.webp');
  assert.equal(
    clean['audio:kiosco-hechizo-martiiin'],
    'data:audio/mpeg;base64,SUQz',
  );
});

test('mergeBundledAndStoredPhotos keeps inlined data URIs and custom audio clips', () => {
  const bundled = {
    'player:cabj-1': 'data:image/webp;base64,INLINED_CABJ',
    'player:nob-1': 'data:image/webp;base64,INLINED_NOB',
  };
  const stored = {
    'player:cabj-1': '/portraits/players/cabj-1.webp',
    'player:nob-1': 'data:image/webp;base64,CUSTOM_NOB',
    'player:stale-local': '/portraits/players/missing.webp',
    'audio:kiosco-hechizo-fantino-espartano': 'data:audio/mp3;base64,SUQz',
  };

  const merged = mergeBundledAndStoredPhotos(bundled, stored, true);
  assert.equal(merged['player:cabj-1'], 'data:image/webp;base64,INLINED_CABJ');
  assert.equal(merged['player:nob-1'], 'data:image/webp;base64,CUSTOM_NOB');
  assert.equal(merged['player:stale-local'], undefined);
  assert.equal(
    merged['audio:kiosco-hechizo-fantino-espartano'],
    'data:audio/mp3;base64,SUQz',
  );
});

test('resolveCoachPortrait resolves bundled coach photo and falls back to club silhouette for unknown coaches', () => {
  const coachKey = 'coach:coach-bielsa';
  assert.equal(
    resolveCoachPortrait({}, 'coach-bielsa', 'stale-coach-id', '/fallback-coach.jpg'),
    BUNDLED_PORTRAITS[coachKey],
  );
  assert.equal(
    resolveCoachFallbackPortrait('unknown-coach-xyz', '/fallback-coach.jpg'),
    '/fallback-coach.jpg',
  );
  assert.equal(
    resolvePlayerFallbackPortrait('unknown-player-xyz', '/fallback-player.jpg'),
    '/fallback-player.jpg',
  );
});

test('isExternalHttpUrl distinguishes local portraits from external URLs', () => {
  assert.equal(isExternalHttpUrl('/portraits/players/test.webp'), false);
  assert.equal(isExternalHttpUrl('data:image/webp;base64,AAA'), false);
  assert.equal(isExternalHttpUrl('https://example.com/photo.jpg'), true);
});
