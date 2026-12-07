import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultCatalog } from './newellsCatalog';
import {
  STORY_CHAPTER_1970,
  validateStoryChapterAgainstCatalog,
} from './storyChapter1970';

test('1970s story chapter includes ordered beats, expressions, newspaper tabs, and match options', () => {
  assert.equal(STORY_CHAPTER_1970.chapterNumber, 1);
  assert.ok(STORY_CHAPTER_1970.beats.length >= 5);
  assert.ok(STORY_CHAPTER_1970.newspaperTabs.length >= 3);
  assert.ok(STORY_CHAPTER_1970.figuritas.length >= 4);
  assert.equal(STORY_CHAPTER_1970.matchOptions.length, 2);

  STORY_CHAPTER_1970.beats.forEach((beat, index) => {
    assert.equal(beat.stepIndex, index + 1);
    assert.ok(beat.dialogue.trim().length > 20);
  });
});

test('1970s story demo match options resolve cleanly to real catalog seasons', () => {
  const catalog = createDefaultCatalog();
  const check = validateStoryChapterAgainstCatalog(STORY_CHAPTER_1970, catalog);
  assert.equal(check.valid, true);
  assert.deepEqual(check.missingSeasonIds, []);
});
