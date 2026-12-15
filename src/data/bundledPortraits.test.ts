import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BUNDLED_PORTRAITS } from './bundledPortraits';
import { createDefaultCatalog } from './newellsCatalog';

test('BUNDLED_PORTRAITS covers all 780 league players, 52 league coaches, and 113 Kiosco cards with existing image files in public/', () => {
  const catalog = createDefaultCatalog();
  const kioscoCards = catalog.kioscoCards ?? [];
  const kioscoDts = kioscoCards.filter((c) => c.cardKind === 'dt');

  assert.equal(catalog.players.length, 780);
  assert.equal(catalog.coaches.length, 52);
  assert.equal(kioscoCards.length, 113);
  assert.equal(kioscoDts.length, 13);
  assert.equal(Object.keys(BUNDLED_PORTRAITS).length, 958);

  const assertFileValid = (key: string) => {
    const url = BUNDLED_PORTRAITS[key];
    assert.ok(url, `Missing bundled portrait mapping for ${key}`);
    const filePath = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
    assert.equal(fs.existsSync(filePath), true, `Missing portrait file on disk: ${filePath}`);
    assert.ok(fs.statSync(filePath).size > 500, `Portrait file too small/corrupt: ${filePath}`);
  };

  for (const player of catalog.players) {
    assertFileValid(player.photoId || `player:${player.id}`);
  }

  for (const coach of catalog.coaches) {
    assertFileValid(coach.photoId || `coach:${coach.id}`);
  }

  for (const card of kioscoCards) {
    assertFileValid(card.photoId || `player:${card.id}`);
  }

  for (const dt of kioscoDts) {
    assertFileValid(`coach:${dt.id}`);
  }
});
