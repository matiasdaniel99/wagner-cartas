import test from 'node:test';
import assert from 'node:assert/strict';
import { isEditorEnabled } from './featureFlags.ts';

test('isEditorEnabled defaults to false when unset or false', () => {
  assert.equal(isEditorEnabled(undefined), false);
  assert.equal(isEditorEnabled(''), false);
  assert.equal(isEditorEnabled('false'), false);
  assert.equal(isEditorEnabled('0'), false);
  assert.equal(isEditorEnabled('yes'), false);
});

test('isEditorEnabled returns true only when explicitly enabled', () => {
  assert.equal(isEditorEnabled('true'), true);
  assert.equal(isEditorEnabled(' TRUE '), true);
  assert.equal(isEditorEnabled(true), true);
});
