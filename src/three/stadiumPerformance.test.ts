import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeStadiumRenderProfile,
  detectMobileDevice,
  shouldThrottleIdleStadiumFrame,
} from './stadiumPerformance';

test('detectMobileDevice identifies phones via viewport width, coarse pointer, or mobile UA', () => {
  assert.equal(detectMobileDevice({ viewportWidth: 390 }), true);
  assert.equal(
    detectMobileDevice({ viewportWidth: 900, hasCoarsePointer: true }),
    true,
  );
  assert.equal(
    detectMobileDevice({
      viewportWidth: 1024,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)',
    }),
    true,
  );
  assert.equal(
    detectMobileDevice({
      viewportWidth: 1440,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      hasCoarsePointer: false,
    }),
    false,
  );
});

test('computeStadiumRenderProfile cuts GPU fill rate and crowd density on mobile while preserving desktop fidelity', () => {
  const mobile = computeStadiumRenderProfile({
    isSoftwareGl: false,
    isMobile: true,
    devicePixelRatio: 3,
  });
  assert.equal(mobile.pixelRatio, 1);
  assert.equal(mobile.antialias, false);
  assert.equal(mobile.simpleSpectators, true);
  assert.ok(mobile.crowdStepNorth > 0.8);
  assert.ok(mobile.idleFrameIntervalMs >= 40);

  const desktop = computeStadiumRenderProfile({
    isSoftwareGl: false,
    isMobile: false,
    devicePixelRatio: 2,
  });
  assert.equal(desktop.pixelRatio, 1.5);
  assert.equal(desktop.antialias, true);
  assert.equal(desktop.simpleSpectators, false);
  assert.equal(desktop.idleFrameIntervalMs, 0);
});

test('shouldThrottleIdleStadiumFrame skips extra idle mobile frames but unlocks full rate during goals and cheers', () => {
  assert.equal(
    shouldThrottleIdleStadiumFrame({
      isMobile: true,
      goalShotActive: false,
      cheerTimer: 0,
      northNetShake: 0,
      southNetShake: 0,
      camShake: 0,
      anySmokeActive: false,
      anyConfettiActive: false,
      elapsedSinceRenderMs: 16,
      idleFrameIntervalMs: 42,
    }),
    true,
  );

  assert.equal(
    shouldThrottleIdleStadiumFrame({
      isMobile: true,
      goalShotActive: true,
      cheerTimer: 0,
      northNetShake: 0,
      southNetShake: 0,
      camShake: 0,
      anySmokeActive: false,
      anyConfettiActive: false,
      elapsedSinceRenderMs: 16,
      idleFrameIntervalMs: 42,
    }),
    false,
  );

  assert.equal(
    shouldThrottleIdleStadiumFrame({
      isMobile: false,
      goalShotActive: false,
      cheerTimer: 0,
      northNetShake: 0,
      southNetShake: 0,
      camShake: 0,
      anySmokeActive: false,
      anyConfettiActive: false,
      elapsedSinceRenderMs: 16,
      idleFrameIntervalMs: 42,
    }),
    false,
  );
});
