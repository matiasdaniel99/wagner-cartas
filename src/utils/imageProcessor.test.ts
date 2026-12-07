import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeCropDrawRect,
  estimateDataUrlBytes,
  findBestEntityMatchId,
} from './imageProcessor';

test('computeCropDrawRect cover-scales landscape photo and clamps horizontal pan without blank gaps', () => {
  const res = computeCropDrawRect({
    naturalWidth: 1000,
    naturalHeight: 500,
    targetWidth: 280,
    targetHeight: 336,
    zoom: 1,
    offsetX: 999,
    offsetY: 999,
  });

  // Height matches 336 -> width = 672, maxPanX = (672 - 280) / 2 = 196
  assert.equal(Math.round(res.drawHeight), 336);
  assert.equal(Math.round(res.drawWidth), 672);
  assert.equal(Math.round(res.maxPanX), 196);
  assert.equal(Math.round(res.maxPanY), 0);
  assert.equal(Math.round(res.clampedOffsetX), 196);
  assert.equal(res.clampedOffsetY, 0);
  // Left edge <= 0 and right edge >= 280
  assert.ok(res.drawX <= 0);
  assert.ok(res.drawX + res.drawWidth >= 280);
});

test('computeCropDrawRect unlocks vertical and horizontal panning when zoomed in', () => {
  const res = computeCropDrawRect({
    naturalWidth: 400,
    naturalHeight: 400,
    targetWidth: 260,
    targetHeight: 260,
    zoom: 2,
    offsetX: -80,
    offsetY: 90,
  });

  assert.equal(Math.round(res.drawWidth), 520);
  assert.equal(Math.round(res.drawHeight), 520);
  assert.equal(Math.round(res.maxPanX), 130);
  assert.equal(Math.round(res.maxPanY), 130);
  assert.equal(res.clampedOffsetX, -80);
  assert.equal(res.clampedOffsetY, 90);
});

test('estimateDataUrlBytes computes base64 payload byte size accurately', () => {
  const sample = 'data:image/webp;base64,' + 'A'.repeat(4000);
  assert.equal(estimateDataUrlBytes(sample), 3000);
});

test('findBestEntityMatchId matches normalized player filenames cleanly', () => {
  const players = [
    { id: 'p1', name: 'Ignacio Scocco' },
    { id: 'p2', name: 'Maximiliano Rodríguez' },
  ];
  assert.equal(findBestEntityMatchId('ignacio-scocco.jpg', players), 'p1');
  assert.equal(findBestEntityMatchId('rodriguez_foto.png', players), 'p2');
});
