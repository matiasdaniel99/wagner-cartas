import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  clampMenuMusicVolume,
  DEFAULT_MENU_MUSIC_VOLUME,
  getInitialMenuTrackIndex,
  getNextMenuTrackIndex,
  getPreviousMenuTrackIndex,
  isMenuMusicScreen,
  MENU_MUSIC_TRACKS,
} from './menuMusic';
import { AppScreen } from '../types/game';

test('MENU_MUSIC_TRACKS lists all 8 uploaded MP3 tracks and every file exists in public/', () => {
  assert.equal(MENU_MUSIC_TRACKS.length, 8);
  const seenIds = new Set<string>();
  const seenSrcs = new Set<string>();

  for (const track of MENU_MUSIC_TRACKS) {
    assert.ok(track.id.length > 0);
    assert.ok(track.title.length > 0);
    assert.ok(track.src.startsWith('/assets/aistudio/'));
    assert.ok(track.src.endsWith('.mp3'));
    assert.equal(seenIds.has(track.id), false, `Duplicate track id: ${track.id}`);
    assert.equal(seenSrcs.has(track.src), false, `Duplicate track src: ${track.src}`);
    seenIds.add(track.id);
    seenSrcs.add(track.src);

    const diskPath = path.resolve(process.cwd(), 'public', track.src.replace(/^\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing audio file on disk: ${diskPath}`);
  }
});

test('isMenuMusicScreen plays music on all menu/collection screens and pauses during match', () => {
  const menuScreens: AppScreen[] = [
    'intro',
    'onboarding',
    'starter_draft',
    'menu',
    'tower',
    'draft',
    'online',
    'story',
    'kiosco',
    'decks',
    'collection',
    'editor',
    'stats',
    'settings',
  ];

  for (const screen of menuScreens) {
    assert.equal(isMenuMusicScreen(screen), true, `Expected menu music on screen "${screen}"`);
  }
  assert.equal(isMenuMusicScreen('match'), false);
});

test('playlist track navigation loops cleanly forward and backward', () => {
  assert.equal(getNextMenuTrackIndex(0, 8), 1);
  assert.equal(getNextMenuTrackIndex(7, 8), 0);
  assert.equal(getNextMenuTrackIndex(-1, 8), 0);

  assert.equal(getPreviousMenuTrackIndex(0, 8), 7);
  assert.equal(getPreviousMenuTrackIndex(3, 8), 2);
  assert.equal(getNextMenuTrackIndex(0, 0), 0);
});

test('clampMenuMusicVolume and getInitialMenuTrackIndex bound values safely', () => {
  assert.equal(clampMenuMusicVolume(undefined), DEFAULT_MENU_MUSIC_VOLUME);
  assert.equal(clampMenuMusicVolume(Number.NaN), DEFAULT_MENU_MUSIC_VOLUME);
  assert.equal(clampMenuMusicVolume(-0.4), 0);
  assert.equal(clampMenuMusicVolume(1.5), 1);
  assert.equal(clampMenuMusicVolume(0.6), 0.6);

  assert.equal(getInitialMenuTrackIndex(8, () => 0), 0);
  assert.equal(getInitialMenuTrackIndex(8, () => 0.9999), 7);
  assert.equal(getInitialMenuTrackIndex(8, () => 0.5), 4);
});
