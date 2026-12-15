import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { MatchTensionLevel } from '../engine/matchTension';
import {
  computeStadiumRenderProfile,
  detectMobileDevice,
  shouldThrottleIdleStadiumFrame,
} from './stadiumPerformance';
import { getStadiumVisualProfile, StadiumVisualProfile } from './stadiumProfiles';

export interface StadiumController {
  setFloodlights: (enabled: boolean) => void;
  setTensionLevel: (level: MatchTensionLevel) => void;
  triggerCameraFlashes: (burstCount?: number) => void;
  triggerCheerBurst: (intensity?: number) => void;
  triggerGoalShot: (targetSide: 'player' | 'ai') => void;
  resize: () => void;
  dispose: () => void;
}

interface SmokeParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  baseSize: number;
  rot: number;
  rotSpeed: number;
  r: number;
  g: number;
  b: number;
}

const PITCH_W = 22.0;
const PITCH_D = 17.0;
const SMOKE_COUNT = 150;
const CONFETTI_COUNT = 120;
const FLASH_COUNT = 28;

interface TribuneFlash {
  active: boolean;
  x: number;
  y: number;
  z: number;
  age: number;
  maxAge: number;
  baseScale: number;
}

interface ConfettiPiece {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  age: number;
  maxAge: number;
  r: number;
  g: number;
  b: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createPitchTexture(
  maxAnisotropy: number,
  drawTurfGrain: boolean,
): THREE.CanvasTexture {
  const w = drawTurfGrain ? 1024 : 768;
  const h = drawTurfGrain ? 768 : 576;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const stripes = 12;
  const stripeH = h / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1d6630' : '#267b3b';
    ctx.fillRect(0, i * stripeH, w, stripeH + 1);
  }

  // Subtle turf grain on desktop GPUs
  if (drawTurfGrain) {
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let i = 0; i < 1200; i++) {
      ctx.fillRect((i * 97) % w, (i * 53) % h, 2, 3);
    }
  }

  // Clean crisp white chalk markings
  const sx = w / 1024;
  const sy = h / 768;
  ctx.save();
  ctx.scale(sx, sy);

  const padX = 46;
  const padY = 40;
  const fw = 1024 - padX * 2;
  const fh = 768 - padY * 2;
  const cx = 1024 / 2;
  const cy = 768 / 2;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.lineWidth = 5;
  ctx.strokeRect(padX, padY, fw, fh);

  ctx.beginPath();
  ctx.moveTo(padX, cy);
  ctx.lineTo(1024 - padX, cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();

  const penW = 390;
  const penH = 122;
  const goalBoxW = 190;
  const goalBoxH = 48;

  // North penalty box (facing double-decker stand)
  ctx.strokeRect(cx - penW / 2, padY, penW, penH);
  ctx.strokeRect(cx - goalBoxW / 2, padY, goalBoxW, goalBoxH);
  ctx.beginPath();
  ctx.arc(cx, padY + 86, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, padY + 86, 62, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  // South penalty box
  ctx.strokeRect(cx - penW / 2, 768 - padY - penH, penW, penH);
  ctx.strokeRect(cx - goalBoxW / 2, 768 - padY - goalBoxH, goalBoxW, goalBoxH);
  ctx.beginPath();
  ctx.arc(cx, 768 - padY - 86, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, 768 - padY - 86, 62, 1.22 * Math.PI, 1.78 * Math.PI);
  ctx.stroke();

  // Corner arcs
  const cr = 22;
  ctx.beginPath();
  ctx.arc(padX, padY, cr, 0, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1024 - padX, padY, cr, Math.PI / 2, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1024 - padX, 768 - padY, cr, Math.PI, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(padX, 768 - padY, cr, Math.PI * 1.5, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

function createSkyBackdropTexture(profile: StadiumVisualProfile): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, profile.skyTopHex);
  grad.addColorStop(0.45, profile.skyMidHex);
  grad.addColorStop(0.78, profile.skyHorizonHex);
  grad.addColorStop(1.0, profile.bgColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSmokeCloudTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Overlapping soft off-center puffs so smoke looks wispy & thick (zero balloon spheres!)
  const lobes = [
    { x: 64, y: 64, r: 46, a: 0.85 },
    { x: 44, y: 56, r: 34, a: 0.75 },
    { x: 84, y: 56, r: 32, a: 0.72 },
    { x: 54, y: 80, r: 32, a: 0.68 },
    { x: 76, y: 78, r: 30, a: 0.65 },
    { x: 64, y: 40, r: 28, a: 0.6 },
  ];

  for (const lobe of lobes) {
    const g = ctx.createRadialGradient(lobe.x, lobe.y, 2, lobe.x, lobe.y, lobe.r);
    g.addColorStop(0, `rgba(255,255,255,${lobe.a})`);
    g.addColorStop(0.5, `rgba(255,255,255,${lobe.a * 0.55})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lobe.x, lobe.y, lobe.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpectatorGeometries(simple: boolean): {
  bodyGeo: THREE.BufferGeometry;
  headGeo: THREE.BufferGeometry;
  flagGeo: THREE.BufferGeometry;
} {
  let bodyGeo: THREE.BufferGeometry;
  let headGeo: THREE.BufferGeometry;

  if (simple) {
    // Low-poly mobile silhouette (70% fewer triangles, crisp stadium crowd read)
    const torso = new THREE.CylinderGeometry(0.19, 0.13, 0.5, 5);
    torso.translate(0, 0.26, 0);
    bodyGeo = torso;

    headGeo = new THREE.SphereGeometry(0.135, 5, 4);
    headGeo.translate(0, 0.62, 0);
  } else {
    // Multi-part cheering fan body: Torso + Shoulders + 2 raised V-arms
    const torso = new THREE.CylinderGeometry(0.155, 0.125, 0.44, 6);
    torso.translate(0, 0.24, 0);

    const shoulders = new THREE.SphereGeometry(0.175, 6, 5);
    shoulders.scale(1.18, 0.52, 0.75);
    shoulders.translate(0, 0.44, 0);

    const leftArm = new THREE.CylinderGeometry(0.052, 0.044, 0.36, 5);
    leftArm.rotateZ(0.48);
    leftArm.translate(-0.22, 0.62, 0);

    const rightArm = new THREE.CylinderGeometry(0.052, 0.044, 0.36, 5);
    rightArm.rotateZ(-0.48);
    rightArm.translate(0.22, 0.62, 0);

    bodyGeo = mergeGeometries([torso, shoulders, leftArm, rightArm], false);
    torso.dispose();
    shoulders.dispose();
    leftArm.dispose();
    rightArm.dispose();

    headGeo = new THREE.SphereGeometry(0.135, 7, 5);
    headGeo.translate(0, 0.63, 0);
  }

  const pole = new THREE.CylinderGeometry(0.018, 0.018, 1.15, simple ? 4 : 5);
  pole.translate(0.28, 0.75, 0.04);
  const cloth = new THREE.BoxGeometry(0.58, 0.38, 0.025);
  cloth.translate(0.56, 1.14, 0.04);
  const flagGeo = mergeGeometries([pole, cloth], false);
  pole.dispose();
  cloth.dispose();

  return { bodyGeo, headGeo, flagGeo };
}

function createSoccerBallTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, size, size);

  // Classic pentagon patches & seams
  ctx.fillStyle = '#18181b';
  const spots = [
    [64, 64],
    [192, 64],
    [128, 128],
    [64, 192],
    [192, 192],
    [0, 128],
    [256, 128],
    [128, 0],
    [128, 256],
  ];
  for (const [cx, cy] of spots) {
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * 22;
      const py = cy + Math.sin(a) * 22;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(24,24,27,0.4)';
  ctx.lineWidth = 3;
  for (let i = 0; i < spots.length; i += 1) {
    ctx.beginPath();
    ctx.moveTo(spots[i][0], spots[i][1]);
    ctx.lineTo(128, 128);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGoalGroup(
  postMat: THREE.Material,
  netMat: THREE.Material,
): { group: THREE.Group; netBox: THREE.Mesh } {
  const group = new THREE.Group();
  const goalW = 3.4;
  const goalH = 1.15;
  const goalD = 0.88;

  const postGeo = new THREE.CylinderGeometry(0.048, 0.048, goalH, 8);
  const leftPost = new THREE.Mesh(postGeo, postMat);
  leftPost.position.set(-goalW / 2, goalH / 2, 0);
  const rightPost = new THREE.Mesh(postGeo, postMat);
  rightPost.position.set(goalW / 2, goalH / 2, 0);

  const barGeo = new THREE.CylinderGeometry(0.048, 0.048, goalW + 0.08, 8);
  barGeo.rotateZ(Math.PI / 2);
  const crossbar = new THREE.Mesh(barGeo, postMat);
  crossbar.position.set(0, goalH, 0);

  const strutGeo = new THREE.CylinderGeometry(0.032, 0.032, goalD, 6);
  strutGeo.rotateX(Math.PI / 2);
  const leftRear = new THREE.Mesh(strutGeo, postMat);
  leftRear.position.set(-goalW / 2, 0.04, -goalD / 2);
  const rightRear = new THREE.Mesh(strutGeo, postMat);
  rightRear.position.set(goalW / 2, 0.04, -goalD / 2);

  const netBox = new THREE.Mesh(new THREE.BoxGeometry(goalW - 0.06, goalH - 0.04, goalD), netMat);
  netBox.position.set(0, goalH / 2, -goalD / 2);

  group.add(leftPost, rightPost, crossbar, leftRear, rightRear, netBox);
  return { group, netBox };
}

function createFloodlightTower(
  darkSteelMat: THREE.Material,
  housingMat: THREE.Material,
  lampMat: THREE.Material,
): THREE.Group {
  const tower = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 1.0), housingMat);
  plinth.position.y = 0.45;

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 11.2, 8), darkSteelMat);
  mast.position.y = 6.0;

  const crossbeam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 0.45), darkSteelMat);
  crossbeam.position.y = 11.65;

  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 0.22), housingMat);
  panel.position.set(0, 12.15, 0.14);
  panel.rotation.x = 0.35;

  const podGeo = new THREE.SphereGeometry(0.18, 6, 5);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const pod = new THREE.Mesh(podGeo, lampMat);
      pod.position.set(-0.72 + col * 0.48, 11.88 + row * 0.5, 0.32 - row * 0.12);
      tower.add(pod);
    }
  }

  tower.add(plinth, mast, crossbeam, panel);
  return tower;
}

function attachCrowdJumpShader(
  material: THREE.MeshStandardMaterial,
  uniforms: { uTime: { value: number }; uCheer: { value: number } },
  isFlag = false,
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uCheer = uniforms.uCheer;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uCheer;`,
      )
      .replace(
        '#include <begin_vertex>',
        isFlag
          ? `#include <begin_vertex>
          vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          float wPhase = instPos.x * 0.44 + instPos.z * 0.37;
          float speed = 3.0 + uCheer * 4.2;
          float jump = max(0.0, sin(uTime * speed + wPhase)) * (0.045 + uCheer * 0.22);
          float flex = max(0.0, transformed.y - 0.2);
          transformed.x += sin(uTime * (3.6 + uCheer * 3.8) + wPhase) * (0.12 + uCheer * 0.24) * flex;
          transformed.y += jump;`
          : `#include <begin_vertex>
          vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          float wPhase = instPos.x * 0.44 + instPos.z * 0.37;
          float speed = 3.0 + uCheer * 4.2;
          float jump = max(0.0, sin(uTime * speed + wPhase)) * (0.045 + uCheer * 0.22);
          transformed.y += jump;`,
      );
  };
}

export interface StadiumMountOptions {
  clubId?: string;
}

export function mountColosoStadium(
  container: HTMLElement,
  options: StadiumMountOptions = {},
): StadiumController {
  const profile = getStadiumVisualProfile(options.clubId);
  const arch = profile.architectureStyle;
  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);
  const isMobile = detectMobileDevice({
    viewportWidth: typeof window !== 'undefined' ? window.innerWidth : width,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    hasCoarsePointer:
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(pointer: coarse)')?.matches),
  });
  let renderProfile = computeStadiumRenderProfile({
    isSoftwareGl,
    isMobile,
    devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
  });

  const scene = new THREE.Scene();
  const skyTex = createSkyBackdropTexture(profile);
  scene.background = skyTex;
  scene.fog = new THREE.Fog(profile.fogHex, 36, 94);

  // Tilted Front-Facing 3-Sided Horseshoe Camera (rival-pitch + player-pitch both stay over green grass!)
  const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 160);
  const camBasePos = { x: 0, y: 14.8, z: 19.6 };
  const camBaseLook = { x: 0, y: 1.0, z: -1.9 };
  const updateCameraFraming = (w: number, h: number) => {
    const aspect = w / Math.max(1, h);
    camera.aspect = aspect;
    if (aspect < 0.85) {
      // Portrait phone: look steeper onto the green pitch so rival units sit on grass, not bleachers
      camera.fov = 54;
      camBasePos.x = 0;
      camBasePos.y = 18.2;
      camBasePos.z = 13.8;
      camBaseLook.x = 0;
      camBaseLook.y = 0.2;
      camBaseLook.z = -0.4;
    } else {
      camera.fov = aspect < 1.5 ? 50 : aspect < 1.75 ? 45 : 42;
      camBasePos.x = 0;
      camBasePos.y = 14.8;
      camBasePos.z = 19.6;
      camBaseLook.x = 0;
      camBaseLook.y = 1.0;
      camBaseLook.z = -1.9;
    }
    camera.position.set(camBasePos.x, camBasePos.y, camBasePos.z);
    camera.lookAt(camBaseLook.x, camBaseLook.y, camBaseLook.z);
    camera.updateProjectionMatrix();
  };
  updateCameraFraming(width, height);

  const renderer = new THREE.WebGLRenderer({
    antialias: renderProfile.antialias,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(renderProfile.pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = false; // Zero shadow-map overhead
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  // Lightweight 3-Point Stadium Lighting (zero heavy multi-pass point lights)
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, profile.hemiGroundHex, 1.15);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4d8, 2.05);
  keyLight.position.set(-14, 26, 14);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(profile.fillLightHex, 0.65);
  fillLight.position.set(16, 14, -8);
  scene.add(fillLight);

  const disposables: Array<{ dispose: () => void }> = [skyTex];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // 1. Stadium Ground & Pitch Apron
  const apronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: profile.apronHex,
      roughness: 0.92,
      metalness: 0.04,
    }),
  );
  const baseFloor = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(78, 60)), apronMat);
  baseFloor.rotation.x = -Math.PI / 2;
  baseFloor.position.y = -0.05;
  scene.add(baseFloor);

  const trackBorderMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: profile.trackBorderHex,
      roughness: 0.88,
      metalness: 0.05,
    }),
  );
  const trackWidthExtra = arch === 'monumental' ? 4.4 : 2.8;
  const trackDepthExtra = arch === 'monumental' ? 3.8 : 2.4;
  const trackBorder = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(PITCH_W + trackWidthExtra, 0.04, PITCH_D + trackDepthExtra)),
    trackBorderMat,
  );
  trackBorder.position.y = -0.015;
  scene.add(trackBorder);

  // 2. Grass Pitch
  const pitchTex = createPitchTexture(
    Math.min(renderProfile.maxAnisotropy, renderer.capabilities.getMaxAnisotropy()),
    renderProfile.drawTurfGrain,
  );
  disposables.push(pitchTex);
  const pitchMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pitchTex,
      roughness: 0.85,
      metalness: 0.02,
    }),
  );
  const pitchMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(PITCH_W, PITCH_D)), pitchMat);
  pitchMesh.rotation.x = -Math.PI / 2;
  pitchMesh.position.y = 0.02;
  scene.add(pitchMesh);

  // 3. Multi-Part 3D Goals (North Goal prominently visible before the Popular, plus South Goal)
  const postMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#f4f4f5', roughness: 0.35, metalness: 0.45 }),
  );
  const netMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#e4e4e7',
      transparent: true,
      opacity: 0.28,
      roughness: 0.7,
      depthWrite: false,
    }),
  );
  const northGoalParts = createGoalGroup(postMat, netMat);
  const northGoal = northGoalParts.group;
  const northGoalBaseZ = -PITCH_D / 2 + 0.55;
  northGoal.position.set(0, 0.02, northGoalBaseZ);
  scene.add(northGoal);

  const southGoalParts = createGoalGroup(postMat, netMat);
  const southGoal = southGoalParts.group;
  const southGoalBaseZ = PITCH_D / 2 - 0.55;
  southGoal.position.set(0, 0.02, southGoalBaseZ);
  southGoal.rotation.y = Math.PI;
  scene.add(southGoal);

  // 3b. Animated 3D Match Ball (hidden below floor until goal celebration shot)
  const ballTex = createSoccerBallTexture();
  disposables.push(ballTex);
  const ballMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: ballTex,
      roughness: 0.42,
      metalness: 0.06,
    }),
  );
  const ballMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 16, 12)), ballMat);
  ballMesh.position.set(0, -25, 0);
  ballMesh.visible = false;
  scene.add(ballMesh);

  // 4. 3-SIDED HORSESHOE STANDS + CLUB-SPECIFIC ARCHITECTURAL IDENTITY
  const concreteDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: profile.concreteSecondaryHex,
      roughness: 0.9,
      metalness: 0.05,
    }),
  );
  const concreteRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: profile.concretePrimaryHex,
      roughness: 0.86,
      metalness: 0.06,
    }),
  );
  const bannerRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: profile.bannerPrimaryHex,
      roughness: 0.72,
      metalness: 0.08,
    }),
  );
  const bannerBlackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: profile.bannerSecondaryHex,
      roughness: 0.72,
      metalness: 0.1,
    }),
  );
  const bannerAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: profile.bannerAccentHex,
      roughness: 0.65,
      metalness: 0.12,
    }),
  );

  // NORTH STAND — LOWER TIER
  const lowerTiers = 6;
  const lowerStepD = 0.86;
  const lowerStepH = arch === 'bombonera' ? 0.56 : 0.48;
  for (let tier = 0; tier < lowerTiers; tier++) {
    const z = -(PITCH_D / 2 + 1.85 + tier * lowerStepD);
    const y = 0.38 + tier * lowerStepH;
    const len = PITCH_W + 7.2 + tier * 1.45;
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(len, lowerStepH + 0.08, lowerStepD + 0.12)),
      tier % 2 === 0 ? concreteRedMat : concreteDarkMat,
    );
    mesh.position.set(0, y, z);
    scene.add(mesh);
  }

  // DIVIDING FASCIA (patterned per club: split, striped, center_band, v_chevron)
  const fasciaY = 0.38 + lowerTiers * lowerStepH + 0.35;
  const fasciaZ = -(PITCH_D / 2 + 1.85 + lowerTiers * lowerStepD - 0.25);
  const fasciaTotalW = 33.0;
  if (profile.fasciaPattern === 'split') {
    const halfW = fasciaTotalW / 2;
    const fasciaLeft = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(halfW, 0.92, 0.45)),
      bannerRedMat,
    );
    fasciaLeft.position.set(-halfW / 2, fasciaY, fasciaZ);
    const fasciaRight = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(halfW, 0.92, 0.45)),
      bannerBlackMat,
    );
    fasciaRight.position.set(halfW / 2, fasciaY, fasciaZ);
    scene.add(fasciaLeft, fasciaRight);
  } else if (profile.fasciaPattern === 'center_band') {
    const fasciaBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(fasciaTotalW, 0.96, 0.44)),
      arch === 'monumental' ? bannerBlackMat : bannerRedMat,
    );
    fasciaBase.position.set(0, fasciaY, fasciaZ);
    const fasciaCenter = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(fasciaTotalW, 0.44, 0.48)),
      arch === 'monumental' ? bannerRedMat : bannerBlackMat,
    );
    fasciaCenter.position.set(0, fasciaY, fasciaZ + 0.03);
    scene.add(fasciaBase, fasciaCenter);
  } else if (profile.fasciaPattern === 'v_chevron') {
    const fasciaBack = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(fasciaTotalW, 0.98, 0.44)),
      bannerBlackMat,
    );
    fasciaBack.position.set(0, fasciaY, fasciaZ);
    scene.add(fasciaBack);
    // Signature "V Azulada" centered on the North fascia
    const vArmGeo = trackGeo(new THREE.BoxGeometry(3.2, 0.42, 0.52));
    const vLeft = new THREE.Mesh(vArmGeo, bannerRedMat);
    vLeft.position.set(-1.1, fasciaY + 0.12, fasciaZ + 0.08);
    vLeft.rotation.z = -0.45;
    const vRight = new THREE.Mesh(vArmGeo, bannerRedMat);
    vRight.position.set(1.1, fasciaY + 0.12, fasciaZ + 0.08);
    vRight.rotation.z = 0.45;
    scene.add(vLeft, vRight);
  } else {
    const segments = 11;
    const segW = fasciaTotalW / segments;
    for (let s = 0; s < segments; s++) {
      const seg = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(segW + 0.02, 0.92, 0.45)),
        s % 2 === 0 ? bannerRedMat : bannerBlackMat,
      );
      seg.position.set(-fasciaTotalW / 2 + segW * (s + 0.5), fasciaY, fasciaZ);
      scene.add(seg);
    }
  }

  // NORTH STAND — UPPER DOUBLE-DECKER TIER (3rd steep bandeja on Bombonera!)
  const upperTiers = arch === 'bombonera' ? 9 : 7;
  const upperStartZ = fasciaZ - 0.65;
  const upperStartY = fasciaY + 0.62;
  const upperStepD = arch === 'bombonera' ? 0.72 : 0.88;
  const upperStepH = arch === 'bombonera' ? 0.66 : 0.56;
  for (let tier = 0; tier < upperTiers; tier++) {
    const z = upperStartZ - tier * upperStepD;
    const y = upperStartY + tier * upperStepH;
    const len = 33.0 - Math.max(0, tier - 2) * 1.15;
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(len, upperStepH + 0.1, upperStepD + 0.12)),
      tier % 2 === 0 ? concreteDarkMat : concreteRedMat,
    );
    mesh.position.set(0, y, z);
    scene.add(mesh);
  }

  // WEST & EAST SIDE PLATEAS (Bombonera replaces East upper tiers with iconic Palcos VIP!)
  const sideTiers = 7;
  const sideStepD = 0.92;
  const sideStepH = arch === 'bombonera' ? 0.58 : 0.52;
  for (let tier = 0; tier < sideTiers; tier++) {
    const y = 0.42 + tier * sideStepH;
    const xOff = PITCH_W / 2 + 1.85 + tier * sideStepD;
    const sideLen = PITCH_D + 3.2 + tier * 0.9;

    const west = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(sideStepD + 0.12, sideStepH + 0.08, sideLen)),
      tier % 2 === 0 ? concreteRedMat : concreteDarkMat,
    );
    west.position.set(-xOff, y, -0.6);
    scene.add(west);

    if (arch !== 'bombonera' || tier < 2) {
      const east = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(sideStepD + 0.12, sideStepH + 0.08, sideLen)),
        tier % 2 === 0 ? concreteRedMat : concreteDarkMat,
      );
      east.position.set(xOff, y, -0.6);
      scene.add(east);
    }
  }

  // SIGNATURE ARCHITECTURAL LANDMARKS PER CLUB
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.45, metalness: 0.65 }),
  );
  if (arch === 'bombonera') {
    // Iconic East Palcos VIP Vertical Tower Wall (La Bombonera!)
    const palcosWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.6, 8.6, PITCH_D + 3.8)),
      concreteRedMat,
    );
    palcosWall.position.set(PITCH_W / 2 + 3.6, 4.4, -0.4);
    scene.add(palcosWall);

    const palcosGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: new THREE.Color('#facc15'),
        emissiveIntensity: 0.75,
        roughness: 0.35,
      }),
    );
    for (let lvl = 0; lvl < 3; lvl++) {
      for (let win = -3; win <= 3; win++) {
        const boxWin = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.14, 0.85, 1.55)),
          palcosGoldMat,
        );
        boxWin.position.set(PITCH_W / 2 + 2.78, 2.3 + lvl * 2.15, win * 2.35 - 0.4);
        scene.add(boxWin);
      }
    }
  } else if (arch === 'cilindro' || arch === 'monumental') {
    // Cantilevered Concrete/Steel Upper Roof Ring ("El Cilindro" / Monumental visor!)
    const roofY = upperStartY + upperTiers * upperStepH + 1.15;
    const roofZ = upperStartZ - (upperTiers - 2.2) * upperStepD;
    const northVisor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(31.5, 0.45, 5.4)),
      arch === 'cilindro' ? concreteDarkMat : steelMat,
    );
    northVisor.position.set(0, roofY, roofZ + 1.8);
    northVisor.rotation.x = 0.12;
    const visorTrim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(31.5, 0.32, 0.25)),
      bannerRedMat,
    );
    visorTrim.position.set(0, roofY - 0.3, roofZ + 4.45);
    scene.add(northVisor, visorTrim);
  } else if (arch === 'uno' || arch === 'fortin') {
    // Sleek Steel Roof Canopies flanking West & East Plateas (UNO / Amalfitani)
    const canopyMat = arch === 'uno' ? steelMat : concreteRedMat;
    const canopyTrimMat = bannerRedMat;
    const canopyH = 5.4;
    for (const sideSign of [-1, 1]) {
      const canopy = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(6.2, 0.32, PITCH_D + 5.2)),
        canopyMat,
      );
      canopy.position.set(sideSign * (PITCH_W / 2 + 5.0), canopyH, -0.6);
      canopy.rotation.z = sideSign * 0.1;
      const trim = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.24, 0.32, PITCH_D + 5.2)),
        canopyTrimMat,
      );
      trim.position.set(sideSign * (PITCH_W / 2 + 2.0), canopyH - 0.32, -0.6);
      scene.add(canopy, trim);
    }
  } else if (arch === 'libertadores') {
    // Iconic Corner "Gargantas del Diablo" Towers at NW & NE corners
    for (const sideSign of [-1, 1]) {
      const towerBase = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(4.4, 9.2, 4.4)),
        concreteRedMat,
      );
      towerBase.position.set(sideSign * (PITCH_W / 2 + 5.4), 4.6, -(PITCH_D / 2 + 4.6));
      const towerCap = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.0, 0.55, 5.0)),
        bannerBlackMat,
      );
      towerCap.position.set(sideSign * (PITCH_W / 2 + 5.4), 9.4, -(PITCH_D / 2 + 4.6));
      scene.add(towerBase, towerCap);
    }
  }

  // Front Perimeter Walls & Alternating Club Trapos along North, West & East (NO South wall!)
  const frontWallNorth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(PITCH_W + 3.4, 0.72, 0.32)),
    bannerAccentMat,
  );
  frontWallNorth.position.set(0, 0.36, -(PITCH_D / 2 + 1.28));
  const frontWallWest = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.72, PITCH_D + 2.8)),
    bannerAccentMat,
  );
  frontWallWest.position.set(-(PITCH_W / 2 + 1.38), 0.36, 0);
  const frontWallEast = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.72, PITCH_D + 2.8)),
    bannerAccentMat,
  );
  frontWallEast.position.set(PITCH_W / 2 + 1.38, 0.36, 0);
  scene.add(frontWallNorth, frontWallWest, frontWallEast);

  for (let i = -10; i <= 10; i++) {
    const trapoN = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.96, 0.44, 0.08)),
      Math.abs(i) % 2 === 0 ? bannerRedMat : bannerBlackMat,
    );
    trapoN.position.set(i * 1.08, 0.54, -(PITCH_D / 2 + 1.08));
    scene.add(trapoN);
  }
  for (let i = -6; i <= 6; i++) {
    const mat = Math.abs(i) % 2 === 0 ? bannerRedMat : bannerBlackMat;
    const trapoW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.44, 1.0)), mat);
    trapoW.position.set(-(PITCH_W / 2 + 1.18), 0.54, i * 1.15);
    const trapoE = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.44, 1.0)), mat);
    trapoE.position.set(PITCH_W / 2 + 1.18, 0.54, i * 1.15);
    scene.add(trapoW, trapoE);
  }

  // 5. Floodlight Towers behind North Stand corners (framing the double-decker silhouette!)
  const darkSteelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.45, metalness: 0.7 }),
  );
  const housingMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.6, metalness: 0.3 }),
  );
  const lampMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#fffbeb',
      emissive: new THREE.Color('#fde68a'),
      emissiveIntensity: 2.2,
      roughness: 0.2,
    }),
  );

  for (const [tx, tz] of [
    [-16.2, -16.8],
    [16.2, -16.8],
  ]) {
    const tower = createFloodlightTower(darkSteelMat, housingMat, lampMat);
    tower.position.set(tx, 0, tz);
    tower.lookAt(0, 0, 0);
    scene.add(tower);
  }

  // 6. GPU-Animated 3D Spectators ("personitas alentando") along ALL 3 VISIBLE STANDS
  interface SeatPlacement {
    x: number;
    y: number;
    z: number;
    rotY: number;
    scale: number;
    hasFlag: boolean;
    flagColor: number;
  }
  const seats: SeatPlacement[] = [];
  const pushSeat = (x: number, y: number, z: number, rotY: number) => {
    const idx = seats.length;
    const hasFlag = idx % 15 === 4;
    const flagColor = profile.flagColorsHex[idx % 3];
    seats.push({
      x: x + (((idx * 37) % 100) / 100 - 0.5) * 0.14,
      y,
      z: z + (((idx * 53) % 100) / 100 - 0.5) * 0.12,
      rotY: rotY + (((idx * 19) % 100) / 100 - 0.5) * 0.32,
      scale: 0.9 + ((idx * 29) % 22) / 100,
      hasFlag,
      flagColor,
    });
  };

  // Populate North Lower Tier
  for (let tier = 0; tier < lowerTiers; tier++) {
    const y = 0.62 + tier * lowerStepH;
    const z = -(PITCH_D / 2 + 1.85 + tier * lowerStepD);
    const halfSpan = (PITCH_W + 3.6 + tier * 1.4) / 2;
    const stagger = (tier % 2) * 0.28;
    for (let x = -halfSpan + stagger; x <= halfSpan; x += renderProfile.crowdStepNorth) {
      pushSeat(x, y, z, 0);
    }
  }

  // Populate North Upper Double-Decker Tier
  for (let tier = 0; tier < upperTiers; tier++) {
    const y = upperStartY + 0.28 + tier * upperStepH;
    const z = upperStartZ - tier * upperStepD;
    const halfSpan = (32.0 - Math.max(0, tier - 2) * 1.15) / 2;
    const stagger = (tier % 2) * 0.28;
    for (let x = -halfSpan + stagger; x <= halfSpan; x += renderProfile.crowdStepNorth) {
      pushSeat(x, y, z, 0);
    }
  }

  // Populate West & East Side Plateas (NO South rear stand; skip East upper behind Bombonera Palcos!)
  for (let tier = 0; tier < sideTiers; tier++) {
    const y = 0.68 + tier * sideStepH;
    const xOff = PITCH_W / 2 + 1.85 + tier * sideStepD;
    const stagger = (tier % 2) * 0.28;
    const minZ = -(PITCH_D / 2 + 1.5);
    const maxZ = PITCH_D / 2 + 1.4;
    for (let z = minZ + stagger; z <= maxZ; z += renderProfile.crowdStepSide) {
      pushSeat(-xOff, y, z, Math.PI / 2);
      if (arch !== 'bombonera' || tier < 2) {
        pushSeat(xOff, y, z, -Math.PI / 2);
      }
    }
  }

  const crowdUniforms = {
    uTime: { value: 0 },
    uCheer: { value: 0 },
  };

  const { bodyGeo, headGeo, flagGeo } = createSpectatorGeometries(
    renderProfile.simpleSpectators,
  );
  trackGeo(bodyGeo);
  trackGeo(headGeo);
  trackGeo(flagGeo);

  const crowdBodyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.04 }),
  );
  const crowdHeadMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.68, metalness: 0.02 }),
  );
  const crowdFlagMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.04 }),
  );

  // GPU Vertex Shader animation -> ZERO CPU matrix loops per frame!
  attachCrowdJumpShader(crowdBodyMat, crowdUniforms, false);
  attachCrowdJumpShader(crowdHeadMat, crowdUniforms, false);
  attachCrowdJumpShader(crowdFlagMat, crowdUniforms, true);

  const flagTotal = Math.max(1, seats.filter((s) => s.hasFlag).length);
  const crowdBodies = new THREE.InstancedMesh(bodyGeo, crowdBodyMat, seats.length);
  const crowdHeads = new THREE.InstancedMesh(headGeo, crowdHeadMat, seats.length);
  const crowdFlags = new THREE.InstancedMesh(flagGeo, crowdFlagMat, flagTotal);
  crowdBodies.frustumCulled = false;
  crowdHeads.frustumCulled = false;
  crowdFlags.frustumCulled = false;

  const jerseyPalette = profile.jerseyPaletteHex.map((hex) => new THREE.Color(hex));
  const skinPalette = [
    new THREE.Color('#f2c8a8'),
    new THREE.Color('#dfb08c'),
    new THREE.Color('#c68b59'),
    new THREE.Color('#8d5524'),
  ];

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  let fIdx = 0;
  for (let i = 0; i < seats.length; i++) {
    const s = seats[i];
    crowdBodies.setColorAt(i, jerseyPalette[i % 11 === 0 ? 5 : i % 5]);
    crowdHeads.setColorAt(i, skinPalette[i % skinPalette.length]);

    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, s.rotY, 0);
    dummy.scale.setScalar(s.scale);
    dummy.updateMatrix();
    crowdBodies.setMatrixAt(i, dummy.matrix);
    crowdHeads.setMatrixAt(i, dummy.matrix);

    if (s.hasFlag) {
      cTmp.setHex(s.flagColor);
      crowdFlags.setColorAt(fIdx, cTmp);
      crowdFlags.setMatrixAt(fIdx, dummy.matrix);
      fIdx++;
    }
  }
  crowdBodies.instanceMatrix.needsUpdate = true;
  crowdHeads.instanceMatrix.needsUpdate = true;
  crowdFlags.instanceMatrix.needsUpdate = true;
  if (crowdBodies.instanceColor) crowdBodies.instanceColor.needsUpdate = true;
  if (crowdHeads.instanceColor) crowdHeads.instanceColor.needsUpdate = true;
  if (crowdFlags.instanceColor) crowdFlags.instanceColor.needsUpdate = true;
  crowdBodies.computeBoundingSphere();
  crowdHeads.computeBoundingSphere();
  crowdFlags.computeBoundingSphere();

  scene.add(crowdBodies, crowdHeads, crowdFlags);

  // 7. Wispy Red & Black Smoke Bomb Clouds (1-draw-call InstancedMesh billboards — ZERO balloon spheres & zero gl_PointSize caps!)
  const smokeTex = createSmokeCloudTexture();
  disposables.push(smokeTex);

  const smokeBillboardGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  const smokeBillboardMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: smokeTex,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    }),
  );
  const smokeBillboards = new THREE.InstancedMesh(
    smokeBillboardGeo,
    smokeBillboardMat,
    SMOKE_COUNT,
  );
  smokeBillboards.frustumCulled = false;
  smokeBillboards.renderOrder = 10;
  scene.add(smokeBillboards);

  // Initialize all smoke instances hidden until cheer burst
  const smokeDummy = new THREE.Object3D();
  const smokeColor = new THREE.Color(profile.bannerPrimaryHex);
  for (let i = 0; i < SMOKE_COUNT; i++) {
    smokeDummy.position.set(0, -80, 0);
    smokeDummy.scale.setScalar(0.001);
    smokeDummy.updateMatrix();
    smokeBillboards.setMatrixAt(i, smokeDummy.matrix);
    smokeBillboards.setColorAt(i, smokeColor);
  }
  smokeBillboards.instanceMatrix.needsUpdate = true;
  if (smokeBillboards.instanceColor) smokeBillboards.instanceColor.needsUpdate = true;

  // 9 Canister Emitters placed along North Lower/Upper stands + West & East side plateas
  const canisterSources: Array<{ x: number; y: number; z: number; isRed: boolean }> = [
    { x: -10.0, y: 1.8, z: -(PITCH_D / 2 + 2.4), isRed: true },
    { x: -5.0, y: 2.5, z: -(PITCH_D / 2 + 3.8), isRed: false },
    { x: 0.0, y: 5.2, z: fasciaZ - 1.2, isRed: true },
    { x: 5.0, y: 2.5, z: -(PITCH_D / 2 + 3.8), isRed: false },
    { x: 10.0, y: 1.8, z: -(PITCH_D / 2 + 2.4), isRed: true },
    { x: -(PITCH_W / 2 + 2.6), y: 1.6, z: -2.8, isRed: false },
    { x: -(PITCH_W / 2 + 2.6), y: 1.6, z: 2.8, isRed: true },
    { x: PITCH_W / 2 + 2.6, y: 1.6, z: -2.8, isRed: true },
    { x: PITCH_W / 2 + 2.6, y: 1.6, z: 2.8, isRed: false },
  ];

  const particles: SmokeParticle[] = Array.from({ length: SMOKE_COUNT }, () => ({
    active: false,
    x: 0,
    y: -80,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    age: 0,
    maxAge: 3,
    baseSize: 3.2,
    rot: 0,
    rotSpeed: 0.3,
    r: 0.9,
    g: 0.1,
    b: 0.1,
  }));

  let nextParticleIdx = 0;
  let cheerTimer = 0;
  let spawnAccum = 0;
  let smokeHasLiveOrDirty = false;
  let confettiHasLiveOrDirty = false;
  let lastParticleHasActive = false;

  const spawnSmokePuff = (
    src: { x: number; y: number; z: number; isRed: boolean },
    burstStrength: number,
  ) => {
    smokeHasLiveOrDirty = true;
    const p = particles[nextParticleIdx];
    nextParticleIdx = (nextParticleIdx + 1) % SMOKE_COUNT;
    p.active = true;
    p.x = src.x + (Math.random() - 0.5) * 1.4;
    p.y = src.y + Math.random() * 0.5;
    p.z = src.z + (Math.random() - 0.5) * 1.2;
    p.vx = (Math.random() - 0.5) * 1.35 - src.x * 0.03;
    p.vy = 1.7 + Math.random() * 1.4 * burstStrength;
    p.vz = (Math.random() - 0.5) * 0.9;
    p.age = 0;
    p.maxAge = 3.2 + Math.random() * 1.8;
    p.baseSize = (3.4 + Math.random() * 2.4) * (0.9 + 0.3 * burstStrength);
    p.rot = Math.random() * Math.PI * 2;
    p.rotSpeed = (Math.random() - 0.5) * 0.8;

    if (src.isRed) {
      const [r, g, b] = profile.smokePrimaryRgb;
      p.r = Math.min(1, r + (Math.random() - 0.5) * 0.08);
      p.g = Math.min(1, Math.max(0, g + (Math.random() - 0.5) * 0.08));
      p.b = Math.min(1, Math.max(0, b + (Math.random() - 0.5) * 0.08));
    } else {
      const [r, g, b] = profile.smokeSecondaryRgb;
      p.r = Math.min(1, Math.max(0.03, r + (Math.random() - 0.5) * 0.06));
      p.g = Math.min(1, Math.max(0.03, g + (Math.random() - 0.5) * 0.06));
      p.b = Math.min(1, Math.max(0.03, b + (Math.random() - 0.5) * 0.06));
    }
  };

  // 8. Fluttering Paper Confetti Rain (1-draw-call InstancedMesh)
  const confettiGeo = trackGeo(new THREE.PlaneGeometry(0.28, 0.16));
  const confettiMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    }),
  );
  const confettiMesh = new THREE.InstancedMesh(confettiGeo, confettiMat, CONFETTI_COUNT);
  confettiMesh.frustumCulled = false;
  confettiMesh.renderOrder = 11;
  scene.add(confettiMesh);

  const confettiDummy = new THREE.Object3D();
  const confettiColor = new THREE.Color(profile.bannerPrimaryHex);
  for (let i = 0; i < CONFETTI_COUNT; i++) {
    confettiDummy.position.set(0, -80, 0);
    confettiDummy.scale.setScalar(0.001);
    confettiDummy.updateMatrix();
    confettiMesh.setMatrixAt(i, confettiDummy.matrix);
    confettiMesh.setColorAt(i, confettiColor);
  }
  confettiMesh.instanceMatrix.needsUpdate = true;
  if (confettiMesh.instanceColor) confettiMesh.instanceColor.needsUpdate = true;

  const confettiPalette = profile.confettiPaletteRgb;

  const confettiPieces: ConfettiPiece[] = Array.from({ length: CONFETTI_COUNT }, () => ({
    active: false,
    x: 0,
    y: -80,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    vrx: 0,
    vry: 0,
    age: 0,
    maxAge: 3,
    r: 1,
    g: 0.2,
    b: 0.2,
  }));

  const spawnConfettiBurst = () => {
    confettiHasLiveOrDirty = true;
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const c = confettiPieces[i];
      const pal = confettiPalette[i % confettiPalette.length];
      c.active = true;
      c.x = (Math.random() - 0.5) * (PITCH_W + 4);
      c.y = 7.5 + Math.random() * 6.5;
      c.z = (Math.random() - 0.5) * (PITCH_D + 2);
      c.vx = (Math.random() - 0.5) * 2.2;
      c.vy = -(1.9 + Math.random() * 2.1);
      c.vz = (Math.random() - 0.5) * 1.8;
      c.rx = Math.random() * Math.PI * 2;
      c.ry = Math.random() * Math.PI * 2;
      c.rz = Math.random() * Math.PI * 2;
      c.vrx = 3 + Math.random() * 6;
      c.vry = 3 + Math.random() * 6;
      c.age = 0;
      c.maxAge = 3.2 + Math.random() * 1.4;
      c.r = pal[0];
      c.g = pal[1];
      c.b = pal[2];
    }
  };

  // 8b. Pooled Stadium Tribune Camera Flashes (1-draw-call InstancedMesh, zero GC in render loop)
  const flashCanvas = document.createElement('canvas');
  flashCanvas.width = 64;
  flashCanvas.height = 64;
  const flashCtx = flashCanvas.getContext('2d')!;
  const flashGrad = flashCtx.createRadialGradient(32, 32, 1, 32, 32, 30);
  flashGrad.addColorStop(0, 'rgba(255,255,255,1)');
  flashGrad.addColorStop(0.28, 'rgba(254,249,195,0.92)');
  flashGrad.addColorStop(1, 'rgba(255,255,255,0)');
  flashCtx.fillStyle = flashGrad;
  flashCtx.fillRect(0, 0, 64, 64);
  const flashTex = new THREE.CanvasTexture(flashCanvas);
  flashTex.colorSpace = THREE.SRGBColorSpace;
  disposables.push(flashTex);

  const flashGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  const flashMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: flashTex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const flashMesh = new THREE.InstancedMesh(flashGeo, flashMat, FLASH_COUNT);
  flashMesh.frustumCulled = false;
  flashMesh.renderOrder = 12;
  scene.add(flashMesh);

  const flashDummy = new THREE.Object3D();
  for (let i = 0; i < FLASH_COUNT; i++) {
    flashDummy.position.set(0, -80, 0);
    flashDummy.scale.setScalar(0.001);
    flashDummy.updateMatrix();
    flashMesh.setMatrixAt(i, flashDummy.matrix);
  }
  flashMesh.instanceMatrix.needsUpdate = true;

  const flashes: TribuneFlash[] = Array.from({ length: FLASH_COUNT }, () => ({
    active: false,
    x: 0,
    y: -80,
    z: 0,
    age: 0,
    maxAge: 0.28,
    baseScale: 1.0,
  }));
  let nextFlashIdx = 0;
  let flashHasLiveOrDirty = false;
  let tensionLevel: MatchTensionLevel = 'calm';
  let floodlightsOn = true;
  let clutchFlashTimer = 0;

  const spawnCameraFlashes = (burstCount = 12) => {
    if (seats.length === 0) return;
    flashHasLiveOrDirty = true;
    const count = Math.min(FLASH_COUNT, Math.max(1, burstCount));
    for (let i = 0; i < count; i++) {
      const f = flashes[nextFlashIdx];
      nextFlashIdx = (nextFlashIdx + 1) % FLASH_COUNT;
      const seat = seats[Math.floor(Math.random() * seats.length)];
      f.active = true;
      f.x = seat.x;
      f.y = seat.y + 0.72;
      f.z = seat.z;
      f.age = -Math.random() * 0.22; // slight staggered pop
      f.maxAge = 0.22 + Math.random() * 0.14;
      f.baseScale = 0.85 + Math.random() * 0.7;
    }
  };

  let northNetShake = 0;
  let southNetShake = 0;
  let camShake = 0;
  const goalShot = {
    active: false,
    targetSide: 'ai' as 'player' | 'ai',
    progress: 0,
    impactDone: false,
    lingerTimer: 0,
    startX: 0,
    targetX: 0,
  };

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  let lastNow = performance.now();
  let disposed = false;
  let frameId = 0;
  let timerId = 0;
  let elapsedTotal = 0;
  let crowdPhaseTime = 0;

  const updateFrame = (dt: number) => {
    elapsedTotal += dt;
    const tensionSpeed = tensionLevel === 'clutch' ? 1.68 : tensionLevel === 'heated' ? 1.28 : 1.0;
    const tensionCheerFloor = tensionLevel === 'clutch' ? 0.36 : tensionLevel === 'heated' ? 0.16 : 0;
    crowdPhaseTime += dt * tensionSpeed;

    if (cheerTimer > 0) {
      cheerTimer = Math.max(0, cheerTimer - dt);
    }
    if (northNetShake > 0) {
      northNetShake = Math.max(0, northNetShake - dt);
    }
    if (southNetShake > 0) {
      southNetShake = Math.max(0, southNetShake - dt);
    }
    if (camShake > 0) {
      camShake = Math.max(0, camShake - dt);
    }

    if (tensionLevel === 'clutch') {
      clutchFlashTimer -= dt;
      if (clutchFlashTimer <= 0) {
        clutchFlashTimer = 0.75 + Math.random() * 0.9;
        spawnCameraFlashes(3);
      }
    }

    const cheerFactor = Math.max(
      tensionCheerFloor,
      cheerTimer > 0 ? Math.min(1, cheerTimer / 1.5) : 0,
    );

    // 1. Update ONLY 2 GPU floats for ALL 1,600+ 3D cheering people + flags!
    crowdUniforms.uTime.value = crowdPhaseTime;
    crowdUniforms.uCheer.value = cheerFactor;

    // 2. Goal Shot Ball Flight -> Net Shake + Camera Shake + Confetti Rain
    if (goalShot.active) {
      const targetZ =
        goalShot.targetSide === 'ai' ? -PITCH_D / 2 + 0.35 : PITCH_D / 2 - 0.35;
      if (!goalShot.impactDone) {
        goalShot.progress = Math.min(1, goalShot.progress + dt * 1.9);
        const t = goalShot.progress;
        const arcY = 0.34 + Math.sin(t * Math.PI) * 2.15 + t * 0.36;
        const curX = goalShot.startX + (goalShot.targetX - goalShot.startX) * t;
        const curZ = 0.4 * (goalShot.targetSide === 'ai' ? 1 : -1) * (1 - t) + targetZ * t;
        ballMesh.visible = true;
        ballMesh.position.set(curX, arcY, curZ);
        ballMesh.rotation.x += dt * 16 * (goalShot.targetSide === 'ai' ? -1 : 1);
        ballMesh.rotation.z += dt * 7;

        if (t >= 1) {
          goalShot.impactDone = true;
          goalShot.lingerTimer = 0.9;
          if (goalShot.targetSide === 'ai') {
            northNetShake = 1.15;
          } else {
            southNetShake = 1.15;
          }
          camShake = 0.55;
          cheerTimer = Math.max(cheerTimer, 4.6);
          spawnConfettiBurst();
          spawnCameraFlashes(22);
          for (let i = 0; i < 48; i++) {
            const src = canisterSources[i % canisterSources.length];
            spawnSmokePuff(src, 1.35);
          }
        }
      } else {
        goalShot.lingerTimer -= dt;
        ballMesh.position.y = Math.max(0.32, ballMesh.position.y - dt * 1.6);
        ballMesh.rotation.x *= 0.92;
        if (goalShot.lingerTimer <= 0) {
          goalShot.active = false;
          ballMesh.visible = false;
          ballMesh.position.set(0, -25, 0);
        }
      }
    }

    // Apply Goal Net & Frame Shake on Goal Impact
    if (northNetShake > 0) {
      const amp = Math.min(1, northNetShake) * 0.24;
      northGoalParts.netBox.scale.set(
        1 + Math.sin(elapsedTotal * 44) * amp * 0.45,
        1 + Math.cos(elapsedTotal * 38) * amp * 0.3,
        1 + Math.abs(Math.sin(elapsedTotal * 36)) * amp * 1.4,
      );
      northGoal.position.set(Math.sin(elapsedTotal * 50) * amp * 0.35, 0.02, northGoalBaseZ);
    } else {
      northGoalParts.netBox.scale.set(1, 1, 1);
      northGoal.position.set(0, 0.02, northGoalBaseZ);
    }

    if (southNetShake > 0) {
      const amp = Math.min(1, southNetShake) * 0.24;
      southGoalParts.netBox.scale.set(
        1 + Math.sin(elapsedTotal * 44) * amp * 0.45,
        1 + Math.cos(elapsedTotal * 38) * amp * 0.3,
        1 + Math.abs(Math.sin(elapsedTotal * 36)) * amp * 1.4,
      );
      southGoal.position.set(Math.sin(elapsedTotal * 50) * amp * 0.35, 0.02, southGoalBaseZ);
    } else {
      southGoalParts.netBox.scale.set(1, 1, 1);
      southGoal.position.set(0, 0.02, southGoalBaseZ);
    }

    // Subtle Stadium Camera Vibration on Golazo Impact
    if (camShake > 0) {
      const intensity = Math.min(1, camShake / 0.55) * 0.32;
      camera.position.set(
        camBasePos.x + Math.sin(elapsedTotal * 56) * intensity,
        camBasePos.y + Math.cos(elapsedTotal * 62) * intensity * 0.75,
        camBasePos.z + Math.sin(elapsedTotal * 42) * intensity * 0.4,
      );
      camera.lookAt(camBaseLook.x, camBaseLook.y, camBaseLook.z);
    } else {
      camera.position.set(camBasePos.x, camBasePos.y, camBasePos.z);
      camera.lookAt(camBaseLook.x, camBaseLook.y, camBaseLook.z);
    }

    // 3. Spawn wispy red & black smoke ONLY during active cheer/golazo bursts!
    if (cheerTimer > 0) {
      spawnAccum += dt * 36;
      while (spawnAccum >= 1) {
        spawnAccum -= 1;
        const src = canisterSources[Math.floor(Math.random() * canisterSources.length)];
        spawnSmokePuff(src, 1.25);
      }
    }

    let anySmokeActive = false;
    if (smokeHasLiveOrDirty || cheerTimer > 0) {
      for (let i = 0; i < SMOKE_COUNT; i++) {
        const p = particles[i];
        if (!p.active) {
          smokeDummy.position.set(0, -80, 0);
          smokeDummy.scale.setScalar(0.001);
          smokeDummy.updateMatrix();
          smokeBillboards.setMatrixAt(i, smokeDummy.matrix);
          continue;
        }

        p.age += dt;
        if (p.age >= p.maxAge) {
          p.active = false;
          smokeDummy.position.set(0, -80, 0);
          smokeDummy.scale.setScalar(0.001);
          smokeDummy.updateMatrix();
          smokeBillboards.setMatrixAt(i, smokeDummy.matrix);
          continue;
        }

        anySmokeActive = true;
        const life = p.age / p.maxAge;
        p.vx += Math.sin(elapsedTotal * 1.8 + i) * 0.25 * dt;
        p.vy *= 1 - 0.14 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;

        const fadeOut = Math.pow(1 - life, 1.05);
        const puffScale = p.baseSize * (0.65 + life * 1.65) * Math.max(0.02, fadeOut);

        smokeDummy.position.set(p.x, p.y, p.z);
        smokeDummy.quaternion.copy(camera.quaternion);
        smokeDummy.rotateZ(p.rot + elapsedTotal * p.rotSpeed);
        smokeDummy.scale.setScalar(puffScale);
        smokeDummy.updateMatrix();
        smokeBillboards.setMatrixAt(i, smokeDummy.matrix);

        smokeColor.setRGB(p.r, p.g, p.b);
        smokeBillboards.setColorAt(i, smokeColor);
      }

      smokeBillboards.instanceMatrix.needsUpdate = true;
      if (smokeBillboards.instanceColor) smokeBillboards.instanceColor.needsUpdate = true;
      smokeHasLiveOrDirty = anySmokeActive || cheerTimer > 0;
    }

    // 4. Update Confetti Rain (ONLY when confetti is active or needs one final clear)
    let anyConfettiActive = false;
    if (confettiHasLiveOrDirty) {
      for (let i = 0; i < CONFETTI_COUNT; i++) {
        const c = confettiPieces[i];
        if (!c.active) {
          confettiDummy.position.set(0, -80, 0);
          confettiDummy.scale.setScalar(0.001);
          confettiDummy.updateMatrix();
          confettiMesh.setMatrixAt(i, confettiDummy.matrix);
          continue;
        }
        c.age += dt;
        if (c.age >= c.maxAge || c.y <= 0.05) {
          c.active = false;
          confettiDummy.position.set(0, -80, 0);
          confettiDummy.scale.setScalar(0.001);
          confettiDummy.updateMatrix();
          confettiMesh.setMatrixAt(i, confettiDummy.matrix);
          continue;
        }
        anyConfettiActive = true;
        c.x += (c.vx + Math.sin(elapsedTotal * 4.5 + i) * 0.9) * dt;
        c.y += c.vy * dt;
        c.z += (c.vz + Math.cos(elapsedTotal * 3.8 + i) * 0.6) * dt;
        c.rx += c.vrx * dt;
        c.ry += c.vry * dt;

        const fadeScale = Math.max(0.2, 1 - Math.pow(c.age / c.maxAge, 2));
        confettiDummy.position.set(c.x, c.y, c.z);
        confettiDummy.rotation.set(c.rx, c.ry, c.rz);
        confettiDummy.scale.setScalar(fadeScale);
        confettiDummy.updateMatrix();
        confettiMesh.setMatrixAt(i, confettiDummy.matrix);

        confettiColor.setRGB(c.r, c.g, c.b);
        confettiMesh.setColorAt(i, confettiColor);
      }
      confettiMesh.instanceMatrix.needsUpdate = true;
      if (confettiMesh.instanceColor) confettiMesh.instanceColor.needsUpdate = true;
      confettiHasLiveOrDirty = anyConfettiActive;
    }

    // 5. Update Tribune Camera Flashes
    let anyFlashActive = false;
    if (flashHasLiveOrDirty) {
      for (let i = 0; i < FLASH_COUNT; i++) {
        const f = flashes[i];
        if (!f.active) {
          flashDummy.position.set(0, -80, 0);
          flashDummy.scale.setScalar(0.001);
          flashDummy.updateMatrix();
          flashMesh.setMatrixAt(i, flashDummy.matrix);
          continue;
        }
        f.age += dt;
        if (f.age < 0) {
          anyFlashActive = true;
          flashDummy.position.set(0, -80, 0);
          flashDummy.scale.setScalar(0.001);
          flashDummy.updateMatrix();
          flashMesh.setMatrixAt(i, flashDummy.matrix);
          continue;
        }
        if (f.age >= f.maxAge) {
          f.active = false;
          flashDummy.position.set(0, -80, 0);
          flashDummy.scale.setScalar(0.001);
          flashDummy.updateMatrix();
          flashMesh.setMatrixAt(i, flashDummy.matrix);
          continue;
        }
        anyFlashActive = true;
        const p = f.age / f.maxAge;
        const pulse = Math.sin(p * Math.PI);
        flashDummy.position.set(f.x, f.y, f.z);
        flashDummy.quaternion.copy(camera.quaternion);
        flashDummy.scale.setScalar(Math.max(0.02, f.baseScale * pulse));
        flashDummy.updateMatrix();
        flashMesh.setMatrixAt(i, flashDummy.matrix);
      }
      flashMesh.instanceMatrix.needsUpdate = true;
      flashHasLiveOrDirty = anyFlashActive;
    }

    lastParticleHasActive = anySmokeActive || anyConfettiActive || anyFlashActive;
  };

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      timerId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        timerId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timerId = window.setTimeout(cb, 80);
      }
    };
    timerId = window.setTimeout(poll, 5);
  }

  let lastRenderNow = lastNow;
  let isTabHidden =
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false;

  const scheduleNextTick = () => {
    if (disposed || isTabHidden) return;
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  const onVisibilityChange = () => {
    if (disposed) return;
    isTabHidden = document.visibilityState === 'hidden';
    if (isTabHidden) {
      cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
    } else {
      lastNow = performance.now();
      lastRenderNow = lastNow - renderProfile.idleFrameIntervalMs;
      scheduleNextTick();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  function tick() {
    if (disposed || isTabHidden) return;
    const now = performance.now();
    const shouldSkip = shouldThrottleIdleStadiumFrame({
      isMobile: renderProfile.isMobile,
      goalShotActive: goalShot.active,
      cheerTimer,
      northNetShake,
      southNetShake,
      camShake,
      anySmokeActive: lastParticleHasActive || smokeHasLiveOrDirty,
      anyConfettiActive: confettiHasLiveOrDirty,
      elapsedSinceRenderMs: now - lastRenderNow,
      idleFrameIntervalMs: renderProfile.idleFrameIntervalMs,
    });
    if (shouldSkip) {
      scheduleNextTick();
      return;
    }
    const dt = Math.min((now - lastNow) / 1000, 0.1);
    lastNow = now;
    lastRenderNow = now;
    updateFrame(dt);
    renderer.render(scene, camera);
    scheduleNextTick();
  }

  updateFrame(0.016);
  renderer.render(scene, camera);
  scheduleNextTick();

  const applyLighting = () => {
    const boost = tensionLevel === 'clutch' ? 1.12 : tensionLevel === 'heated' ? 1.05 : 1.0;
    keyLight.intensity = (floodlightsOn ? 2.05 : 0.95) * boost;
    hemiLight.intensity = (floodlightsOn ? 1.15 : 0.55) * (tensionLevel === 'clutch' ? 1.08 : 1.0);
    lampMat.emissiveIntensity = (floodlightsOn ? 2.2 : 0.25) * boost;
  };

  return {
    setFloodlights(enabled: boolean) {
      floodlightsOn = enabled;
      applyLighting();
    },

    setTensionLevel(level: MatchTensionLevel) {
      if (tensionLevel === level) return;
      tensionLevel = level;
      applyLighting();
      if (level === 'clutch') {
        spawnCameraFlashes(8);
      }
    },

    triggerCameraFlashes(burstCount = 12) {
      spawnCameraFlashes(burstCount);
    },

    triggerCheerBurst(intensity = 1) {
      cheerTimer = Math.max(cheerTimer, 4.4 * intensity);
      spawnCameraFlashes(Math.round(14 * intensity));
      for (let i = 0; i < 45; i++) {
        const src = canisterSources[i % canisterSources.length];
        spawnSmokePuff(src, 1.3 * intensity);
      }
    },

    triggerGoalShot(targetSide: 'player' | 'ai') {
      goalShot.active = true;
      goalShot.targetSide = targetSide;
      goalShot.progress = 0;
      goalShot.impactDone = false;
      goalShot.lingerTimer = 0;
      goalShot.startX = (Math.random() - 0.5) * 2.4;
      goalShot.targetX = (Math.random() - 0.5) * 1.6;
    },

    resize() {
      if (disposed) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const nextMobile = detectMobileDevice({
        viewportWidth: typeof window !== 'undefined' ? window.innerWidth : w,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        hasCoarsePointer:
          typeof window !== 'undefined' &&
          Boolean(window.matchMedia?.('(pointer: coarse)')?.matches),
      });
      renderProfile = computeStadiumRenderProfile({
        isSoftwareGl,
        isMobile: nextMobile,
        devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
      });
      updateCameraFraming(w, h);
      renderer.setSize(w, h);
      renderer.setPixelRatio(renderProfile.pixelRatio);
    },

    dispose() {
      disposed = true;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
