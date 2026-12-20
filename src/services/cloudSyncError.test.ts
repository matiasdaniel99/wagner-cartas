import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCloudSyncErrorMessage } from './cloudSyncError';

test('formatCloudSyncErrorMessage identifies permission denial on slot-1 update in plain Spanish without leaking UIDs', () => {
  const err = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'update',
      path: 'users/abc123SECRET/profiles/slot-1',
      authInfo: { userId: 'abc123SECRET', emailVerified: true },
    }),
  );
  const msg = formatCloudSyncErrorMessage(err);
  assert.equal(
    msg,
    'El servidor rechazó los permisos al actualizar tu perfil 1. Tus datos locales están a salvo.',
  );
  assert.equal(msg.includes('abc123SECRET'), false);
});

test('formatCloudSyncErrorMessage flags unverified email and network/quota errors cleanly', () => {
  const unverified = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'create',
      path: 'users/u1',
      authInfo: { emailVerified: false },
    }),
  );
  assert.match(formatCloudSyncErrorMessage(unverified), /correo verificado/i);
  assert.match(formatCloudSyncErrorMessage(new Error('client is offline')), /Sin conexión/i);
  assert.match(formatCloudSyncErrorMessage(new Error('Quota exceeded')), /límite diario/i);
});

test('formatCloudSyncErrorMessage translates diagnostic probe results into plain Spanish without leaking keys or UIDs', () => {
  const baseRejected = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'update',
      path: 'users/secretUid123/profiles/slot-1',
      authInfo: { emailVerified: true },
      diagnostic: { stage: 'base_timestamp_rejected', userDocExists: true, userDocUpdateOk: true },
    }),
  );
  assert.equal(
    formatCloudSyncErrorMessage(baseRejected),
    'Tu cuenta principal permite actualizar fechas, pero el servidor rechazó actualizar la fecha de tu perfil 1. Tus datos locales están a salvo.',
  );

  const accountRejected = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'update',
      path: 'users/secretUid123/profiles/slot-1',
      authInfo: { emailVerified: true },
      diagnostic: { stage: 'base_timestamp_rejected', userDocExists: true, userDocUpdateOk: false },
    }),
  );
  assert.match(formatCloudSyncErrorMessage(accountRejected), /toda escritura/i);

  const existingInvalid = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'update',
      path: 'users/secretUid123/profiles/slot-1',
      authInfo: { emailVerified: true },
      diagnostic: {
        stage: 'base_timestamp_rejected',
        userDocExists: true,
        existingRuleFailures: ['kiosco', 'slotNumber'],
      },
    }),
  );
  assert.match(formatCloudSyncErrorMessage(existingInvalid), /Kiosco del Álbum, número de ranura/);

  const fieldRejected = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'update',
      path: 'users/secretUid123/profiles/slot-1',
      authInfo: { emailVerified: true },
      diagnostic: { stage: 'field_rejected', rejectedKeys: ['storyCampaign', 'kiosco'] },
    }),
  );
  const msg = formatCloudSyncErrorMessage(fieldRejected);
  assert.equal(
    msg,
    'El servidor rechazó los permisos al actualizar tu perfil 1 (bloqueado en: Modo Historia, Kiosco del Álbum). Tus datos locales están a salvo.',
  );
  assert.equal(msg.includes('storyCampaign'), false);
  assert.equal(msg.includes('secretUid123'), false);

  const recreateDeleteErr = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'delete',
      path: 'users/secretUid123/profiles/slot-1',
      authInfo: { emailVerified: true },
      diagnostic: { stage: 'recreate_delete_denied', userDocExists: true },
    }),
  );
  assert.match(formatCloudSyncErrorMessage(recreateDeleteErr), /reemplazar tu perfil 1/i);

  const recreateCreateErr = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'create',
      path: 'users/secretUid123/profiles/slot-1',
      authInfo: { emailVerified: true },
      diagnostic: { stage: 'recreate_create_denied', userDocExists: true },
    }),
  );
  assert.match(formatCloudSyncErrorMessage(recreateCreateErr), /volver a crear tu perfil 1/i);

  const vaultErr = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'update',
      path: 'cloudVault/secretUid123',
      authInfo: { emailVerified: true },
    }),
  );
  const vaultMsg = formatCloudSyncErrorMessage(vaultErr);
  assert.equal(
    vaultMsg,
    'El servidor rechazó los permisos al actualizar tu guardado en la nube. Tus datos locales están a salvo.',
  );
  assert.equal(vaultMsg.includes('secretUid123'), false);
});
