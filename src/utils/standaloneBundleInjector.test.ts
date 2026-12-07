import test from 'node:test';
import assert from 'node:assert/strict';
import { injectStandalonePayloads } from './standaloneBundleInjector';

test('injectStandalonePayloads embeds assets, portraits, and backup safely before </head>', () => {
  const shell =
    '<!doctype html><html><head><title>Test</title></head><body></body></html>';

  const result = injectStandalonePayloads(shell, {
    assets: { 'card.jpg': 'data:image/jpeg;base64,AAA' },
    portraits: {
      'player:cabj-1': 'data:image/webp;base64,BBB',
      'coach:bielsa': 'data:image/webp;base64,CCC',
    },
    backup: { name: '</script><script>alert(1)</script>' },
  });

  assert.ok(result.includes('window.__WAGNER_ASSETS__='));
  assert.ok(result.includes('window.__WAGNER_PORTRAITS__='));
  assert.ok(result.includes('window.__EL_COLOSO_INITIAL_BACKUP__='));
  assert.equal(result.includes('alert(1)</script>'), false);
  assert.ok(result.indexOf('</head>') > result.indexOf('window.__WAGNER_PORTRAITS__'));
});

test('injectStandalonePayloads replaces prior marked payloads cleanly without duplicating scripts', () => {
  const shell =
    '<!doctype html><html><head><title>Test</title></head><body></body></html>';
  const first = injectStandalonePayloads(shell, {
    portraits: { 'player:a': 'data:image/webp;base64,OLD' },
    backup: { v: 1 },
  });
  const second = injectStandalonePayloads(first, {
    portraits: { 'player:a': 'data:image/webp;base64,NEW' },
    backup: { v: 2 },
  });

  assert.equal(second.includes('OLD'), false);
  assert.ok(second.includes('NEW'));
  assert.equal(second.match(/window\.__WAGNER_PORTRAITS__/g)?.length, 1);
  assert.equal(second.match(/window\.__EL_COLOSO_INITIAL_BACKUP__/g)?.length, 1);
});
