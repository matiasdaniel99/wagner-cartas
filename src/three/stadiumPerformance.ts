export interface StadiumRenderProfile {
  isMobile: boolean;
  antialias: boolean;
  pixelRatio: number;
  maxAnisotropy: number;
  drawTurfGrain: boolean;
  crowdStepNorth: number;
  crowdStepSide: number;
  simpleSpectators: boolean;
  idleFrameIntervalMs: number;
}

export function detectMobileDevice(params: {
  viewportWidth: number;
  userAgent?: string;
  hasCoarsePointer?: boolean;
}): boolean {
  const ua = params.userAgent ?? '';
  if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)) {
    return true;
  }
  if (params.hasCoarsePointer && params.viewportWidth <= 1024) {
    return true;
  }
  return params.viewportWidth > 0 && params.viewportWidth < 768;
}

export function computeStadiumRenderProfile(params: {
  isSoftwareGl: boolean;
  isMobile: boolean;
  devicePixelRatio: number;
}): StadiumRenderProfile {
  if (params.isSoftwareGl) {
    return {
      isMobile: params.isMobile,
      antialias: false,
      pixelRatio: 1,
      maxAnisotropy: 1,
      drawTurfGrain: false,
      crowdStepNorth: params.isMobile ? 0.96 : 0.68,
      crowdStepSide: params.isMobile ? 0.98 : 0.7,
      simpleSpectators: params.isMobile,
      idleFrameIntervalMs: 80,
    };
  }

  if (params.isMobile) {
    return {
      isMobile: true,
      antialias: false,
      pixelRatio: 1,
      maxAnisotropy: 1,
      drawTurfGrain: false,
      crowdStepNorth: 0.96,
      crowdStepSide: 0.98,
      simpleSpectators: true,
      idleFrameIntervalMs: 42,
    };
  }

  return {
    isMobile: false,
    antialias: true,
    pixelRatio: Math.min(Math.max(1, params.devicePixelRatio || 1), 1.5),
    maxAnisotropy: 8,
    drawTurfGrain: true,
    crowdStepNorth: 0.56,
    crowdStepSide: 0.58,
    simpleSpectators: false,
    idleFrameIntervalMs: 0,
  };
}

export function shouldThrottleIdleStadiumFrame(params: {
  isMobile: boolean;
  goalShotActive: boolean;
  cheerTimer: number;
  northNetShake: number;
  southNetShake: number;
  camShake: number;
  anySmokeActive: boolean;
  anyConfettiActive: boolean;
  elapsedSinceRenderMs: number;
  idleFrameIntervalMs: number;
}): boolean {
  if (!params.isMobile || params.idleFrameIntervalMs <= 0) {
    return false;
  }
  const hasHighAction =
    params.goalShotActive ||
    params.cheerTimer > 0 ||
    params.northNetShake > 0 ||
    params.southNetShake > 0 ||
    params.camShake > 0 ||
    params.anySmokeActive ||
    params.anyConfettiActive;
  if (hasHighAction) {
    return false;
  }
  return params.elapsedSinceRenderMs < params.idleFrameIntervalMs;
}
