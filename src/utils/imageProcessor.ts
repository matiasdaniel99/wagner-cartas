export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  bytes: number;
  mimeType: 'image/webp' | 'image/jpeg';
}

export interface CropDrawRectInput {
  naturalWidth: number;
  naturalHeight: number;
  targetWidth: number;
  targetHeight: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export interface CropDrawRect {
  drawX: number;
  drawY: number;
  drawWidth: number;
  drawHeight: number;
  clampedOffsetX: number;
  clampedOffsetY: number;
  maxPanX: number;
  maxPanY: number;
}

/**
 * Pure geometry helper that computes cover-scaled dimensions and clamps panning
 * so dragging or zooming never reveals blank margins inside the target frame.
 */
export function computeCropDrawRect(input: CropDrawRectInput): CropDrawRect {
  const nw = Math.max(1, input.naturalWidth);
  const nh = Math.max(1, input.naturalHeight);
  const tw = Math.max(1, input.targetWidth);
  const th = Math.max(1, input.targetHeight);
  const safeZoom = Math.max(1, Math.min(4, Number.isFinite(input.zoom) ? input.zoom : 1));

  const coverScale = Math.max(tw / nw, th / nh);
  const drawWidth = nw * coverScale * safeZoom;
  const drawHeight = nh * coverScale * safeZoom;

  const maxPanX = Math.max(0, (drawWidth - tw) / 2);
  const maxPanY = Math.max(0, (drawHeight - th) / 2);

  const clampedOffsetX = Math.max(-maxPanX, Math.min(maxPanX, input.offsetX || 0));
  const clampedOffsetY = Math.max(-maxPanY, Math.min(maxPanY, input.offsetY || 0));

  const drawX = (tw - drawWidth) / 2 + clampedOffsetX;
  const drawY = (th - drawHeight) / 2 + clampedOffsetY;

  return {
    drawX,
    drawY,
    drawWidth,
    drawHeight,
    clampedOffsetX,
    clampedOffsetY,
    maxPanX,
    maxPanY,
  };
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  return Math.round((base64.length * 3) / 4);
}

export function encodeCanvasWithTargetSize(
  canvas: HTMLCanvasElement,
  maxBytes = 32 * 1024,
): { dataUrl: string; bytes: number; mimeType: 'image/webp' | 'image/jpeg' } {
  const testWebp = canvas.toDataURL('image/webp', 0.8);
  const supportsWebp = testWebp.startsWith('data:image/webp');
  const mimeType: 'image/webp' | 'image/jpeg' = supportsWebp ? 'image/webp' : 'image/jpeg';

  const qualitySteps = [0.84, 0.76, 0.68, 0.6, 0.52];
  let bestUrl = canvas.toDataURL(mimeType, qualitySteps[0]);
  let bestBytes = estimateDataUrlBytes(bestUrl);

  for (let i = 0; i < qualitySteps.length; i += 1) {
    const candidate = canvas.toDataURL(mimeType, qualitySteps[i]);
    const bytes = estimateDataUrlBytes(candidate);
    bestUrl = candidate;
    bestBytes = bytes;
    if (bytes <= maxBytes) {
      break;
    }
  }

  return { dataUrl: bestUrl, bytes: bestBytes, mimeType };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    image.src = src;
  });
}

export async function cropAndCompressImageSource(params: {
  src: string;
  targetWidth?: number;
  targetHeight?: number;
  zoom?: number;
  offsetX?: number;
  offsetY?: number;
  maxBytes?: number;
}): Promise<CompressedImageResult> {
  const targetWidth = params.targetWidth ?? 280;
  const targetHeight = params.targetHeight ?? 336;
  const img = await loadImageElement(params.src);

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el procesador gráfico.');
  }

  const rect = computeCropDrawRect({
    naturalWidth: img.naturalWidth || img.width,
    naturalHeight: img.naturalHeight || img.height,
    targetWidth,
    targetHeight,
    zoom: params.zoom ?? 1,
    offsetX: params.offsetX ?? 0,
    offsetY: params.offsetY ?? 0,
  });

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, rect.drawX, rect.drawY, rect.drawWidth, rect.drawHeight);

  const encoded = encodeCanvasWithTargetSize(canvas, params.maxBytes ?? 32 * 1024);
  return {
    dataUrl: encoded.dataUrl,
    width: targetWidth,
    height: targetHeight,
    bytes: encoded.bytes,
    mimeType: encoded.mimeType,
  };
}

export async function compressImageFile(
  file: File,
  targetWidth = 280,
  targetHeight = 336,
  maxBytes = 32 * 1024,
): Promise<CompressedImageResult> {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await cropAndCompressImageSource({
      src: objectUrl,
      targetWidth,
      targetHeight,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      maxBytes,
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`No se pudo abrir el archivo ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export function normalizeNameForMatch(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function findBestEntityMatchId<T extends { id: string; name: string }>(
  fileName: string,
  entities: T[],
): string | null {
  const cleanFile = normalizeNameForMatch(fileName);
  if (!cleanFile) return null;

  // 1. Exact full name match
  for (const entity of entities) {
    if (normalizeNameForMatch(entity.name) === cleanFile) {
      return entity.id;
    }
  }

  // 2. File contains full name or last name token match
  for (const entity of entities) {
    const cleanEntity = normalizeNameForMatch(entity.name);
    if (cleanFile.includes(cleanEntity) || cleanEntity.includes(cleanFile)) {
      return entity.id;
    }
  }

  const fileTokens = cleanFile.split(' ').filter((t) => t.length >= 4);
  for (const entity of entities) {
    const entityTokens = normalizeNameForMatch(entity.name).split(' ');
    const lastToken = entityTokens[entityTokens.length - 1];
    if (lastToken && lastToken.length >= 4 && fileTokens.includes(lastToken)) {
      return entity.id;
    }
  }

  return null;
}
