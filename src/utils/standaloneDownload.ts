import { GAME_ASSETS, GAME_ASSET_FILENAMES } from '../data/assets';
import { BUNDLED_PORTRAITS } from '../data/bundledPortraits';
import { exportFullBackup } from '../storage/db';
import { injectStandalonePayloads } from './standaloneBundleInjector';

declare global {
  interface Window {
    __EL_COLOSO_INITIAL_BACKUP__?: unknown;
    __WAGNER_ASSETS__?: Record<string, string>;
    __WAGNER_PORTRAITS__?: Record<string, string>;
  }
}

export function isRunningFromLocalFile(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' ||
      window.location.protocol === 'content:')
  );
}

export function getStandaloneFilename(_clubId?: string): string {
  return 'Wagner-Cartas.html';
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo leer la imagen.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Error FileReader'));
    reader.readAsDataURL(blob);
  });
}

async function compressLargeAssetBlob(blob: Blob): Promise<string> {
  if (blob.size <= 350 * 1024 || typeof document === 'undefined') {
    return blobToDataUrl(blob);
  }
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo decodificar imagen'));
      el.src = objectUrl;
    });
    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || maxDim) * scale));
    const height = Math.max(1, Math.round((img.height || maxDim) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return blobToDataUrl(blob);
    }
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch {
    return blobToDataUrl(blob);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function fetchUrlAsDataUrl(
  url: string,
  compressLargeJpg = false,
): Promise<string | null> {
  if (url.startsWith('data:image/')) {
    return url;
  }
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return compressLargeJpg
      ? await compressLargeAssetBlob(blob)
      : await blobToDataUrl(blob);
  } catch {
    return null;
  }
}

async function mapEntriesBatched<T>(
  entries: Array<[string, string]>,
  batchSize: number,
  mapper: (entry: [string, string]) => Promise<T | null>,
): Promise<Record<string, T>> {
  const result: Record<string, T> = {};
  for (let i = 0; i < entries.length; i += batchSize) {
    const chunk = entries.slice(i, i + batchSize);
    const resolved = await Promise.all(
      chunk.map(async ([key, url]) => {
        const val = await mapper([key, url]);
        return [key, val] as const;
      }),
    );
    for (const [key, val] of resolved) {
      if (val !== null) {
        result[key] = val;
      }
    }
  }
  return result;
}

async function collectAllEmbeddedAssetsAndPortraits(): Promise<{
  assets: Record<string, string>;
  portraits: Record<string, string>;
}> {
  const assetEntries = (
    Object.keys(GAME_ASSETS) as Array<keyof typeof GAME_ASSETS>
  ).map((key) => [GAME_ASSET_FILENAMES[key], GAME_ASSETS[key]] as [string, string]);

  const portraitEntries = Object.entries(BUNDLED_PORTRAITS);

  const [assets, portraits] = await Promise.all([
    mapEntriesBatched(assetEntries, 8, ([, url]) =>
      fetchUrlAsDataUrl(url, true),
    ),
    mapEntriesBatched(portraitEntries, 32, ([, url]) =>
      fetchUrlAsDataUrl(url, false),
    ),
  ]);

  return { assets, portraits };
}

export async function downloadStandaloneGameHtml(options?: {
  includeCurrentProgress?: boolean;
  clubId?: string;
}): Promise<string> {
  const includeProgress = options?.includeCurrentProgress ?? true;
  const targetFilename = getStandaloneFilename(options?.clubId);
  const localFile = isRunningFromLocalFile();

  let htmlContent: string;
  let embeddedAssets: Record<string, string> | undefined;
  let embeddedPortraits: Record<string, string> | undefined;

  if (localFile) {
    htmlContent = '<!doctype html>\n' + document.documentElement.outerHTML;
  } else {
    const [shellResponse, media] = await Promise.all([
      fetch('/Wagner-Cartas.html', { cache: 'no-store' }),
      collectAllEmbeddedAssetsAndPortraits(),
    ]);
    if (!shellResponse.ok) {
      throw new Error('No se pudo obtener el archivo descargable del juego.');
    }
    htmlContent = await shellResponse.text();
    embeddedAssets = media.assets;
    embeddedPortraits = media.portraits;
  }

  let backupToInject: unknown;
  if (includeProgress) {
    try {
      const backup = await exportFullBackup();
      const hasCustomState =
        backup.profiles.length > 0 || Object.keys(backup.photos).length > 0;
      if (hasCustomState) {
        backupToInject = backup;
      }
    } catch {
      // Proceed cleanly even if IndexedDB backup fails
    }
  }

  htmlContent = injectStandalonePayloads(htmlContent, {
    assets: embeddedAssets,
    portraits: embeddedPortraits,
    backup: backupToInject,
  });

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = targetFilename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return targetFilename;
}
