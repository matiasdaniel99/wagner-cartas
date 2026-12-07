import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BUNDLED_PORTRAITS } from './bundledPortraits';
import { createDefaultCatalog } from './newellsCatalog';

test('BUNDLED_PORTRAITS covers all 600 players and 40 coaches with existing image files in public/', () => {
  const catalog = createDefaultCatalog();

  assert.equal(catalog.players.length, 600);
  assert.equal(catalog.coaches.length, 40);
  assert.equal(Object.keys(BUNDLED_PORTRAITS).length, 640);

  for (const player of catalog.players) {
    const key = player.photoId || `player:${player.id}`;
    const url = BUNDLED_PORTRAITS[key];
    assert.ok(url, `Missing bundled portrait mapping for ${key}`);
    const filePath = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
    assert.equal(fs.existsSync(filePath), true, `Missing portrait file on disk: ${filePath}`);
    assert.ok(fs.statSync(filePath).size > 500, `Portrait file too small/corrupt: ${filePath}`);
  }

  for (const coach of catalog.coaches) {
    const key = coach.photoId || `coach:${coach.id}`;
    const url = BUNDLED_PORTRAITS[key];
    assert.ok(url, `Missing bundled portrait mapping for ${key}`);
    const filePath = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
    assert.equal(fs.existsSync(filePath), true, `Missing coach portrait file on disk: ${filePath}`);
    assert.ok(fs.statSync(filePath).size > 500, `Coach portrait file too small/corrupt: ${filePath}`);
  }
});
