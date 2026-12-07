import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildFeedbackMailtoHref,
  copyTextSafely,
  formatFeedbackReportText,
  WAGNER_COMMUNITY,
} from './communityLinks';

test('WAGNER_COMMUNITY exposes complete official contact, legal, solo-creator, and local-save notices', () => {
  assert.equal(WAGNER_COMMUNITY.brandName, 'Wagner Cartas');
  assert.equal(WAGNER_COMMUNITY.email, 'wagnercartas@gmail.com');
  assert.ok(WAGNER_COMMUNITY.mailtoHref.startsWith('mailto:wagnercartas@gmail.com'));
  assert.equal(WAGNER_COMMUNITY.instagramHandle, '@wagnercartas');
  assert.equal(
    WAGNER_COMMUNITY.instagramUrl,
    'https://www.instagram.com/wagnercartas/',
  );
  assert.equal(WAGNER_COMMUNITY.tiktokHandle, '@wagnercartas');
  assert.equal(
    WAGNER_COMMUNITY.tiktokUrl,
    'https://www.tiktok.com/@wagnercartas',
  );
  assert.equal(WAGNER_COMMUNITY.mercadoPagoAlias, 'wagnercartas');
  assert.equal(WAGNER_COMMUNITY.mercadoPagoHolder, 'Matías Daniel Sigalovsky');
  assert.ok(WAGNER_COMMUNITY.creatorSoloNote.includes('solo'));
  assert.ok(WAGNER_COMMUNITY.creatorSoloNote.includes('consejos'));
  assert.ok(WAGNER_COMMUNITY.legalDisclaimer.includes('wagnercartas@gmail.com'));
  assert.ok(WAGNER_COMMUNITY.localStorageNotice.includes('Exportar Respaldo'));
});

test('formatFeedbackReportText and buildFeedbackMailtoHref produce a clean 3-question mailto payload', () => {
  const formatted = formatFeedbackReportText({
    category: 'error_tecnico',
    device: 'Celular',
    message: 'En Moto G se ve chico el botón de pausa.',
  });
  assert.ok(formatted.subject.includes('Error técnico'));
  assert.ok(formatted.body.includes('Dispositivo: Celular'));
  assert.ok(formatted.body.includes('En Moto G se ve chico el botón de pausa.'));

  const href = buildFeedbackMailtoHref({
    category: 'idea_ayuda',
    device: 'PC / Notebook',
    message: 'Puedo ayudar con datos de Independiente.',
  });
  assert.ok(href.startsWith('mailto:wagnercartas@gmail.com?subject='));
  assert.ok(href.includes('PC%20%2F%20Notebook'));
});

test('copyTextSafely uses primary clipboard writer when available', async () => {
  let written = '';
  const ok = await copyTextSafely('wagnercartas', {
    writeText: async (text) => {
      written = text;
    },
  });
  assert.equal(ok, true);
  assert.equal(written, 'wagnercartas');
});

test('copyTextSafely falls back gracefully when navigator clipboard fails', async () => {
  let fallbackUsed = '';
  const ok = await copyTextSafely('wagnercartas', {
    writeText: async () => {
      throw new Error('NotAllowedError');
    },
    execCommandFallback: (text) => {
      fallbackUsed = text;
      return true;
    },
  });
  assert.equal(ok, true);
  assert.equal(fallbackUsed, 'wagnercartas');
});
