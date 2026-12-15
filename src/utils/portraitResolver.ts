import { BUNDLED_PORTRAITS } from '../data/bundledPortraits';

export function isValidImageSrc(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  );
}

export function isValidAudioSrc(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.startsWith('data:audio/');
}

export function isValidMediaSrc(value: unknown): value is string {
  return isValidImageSrc(value) || isValidAudioSrc(value);
}

export function isExternalHttpUrl(src?: string): boolean {
  return Boolean(src && (src.startsWith('http://') || src.startsWith('https://')));
}

export function sanitizeStoredPhotos(
  rawPhotos: Record<string, string> | undefined | null,
): Record<string, string> {
  if (!rawPhotos) return {};
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(rawPhotos)) {
    if (isValidMediaSrc(value)) {
      clean[key] = value.trim();
    }
  }
  return clean;
}

export function mergeBundledAndStoredPhotos(
  bundled: Record<string, string>,
  rawStored: Record<string, string> | undefined | null,
  isLocalFile = false,
): Record<string, string> {
  const cleanStored = sanitizeStoredPhotos(rawStored);
  const merged: Record<string, string> = { ...bundled };
  for (const [key, value] of Object.entries(cleanStored)) {
    const bundledValue = bundled[key];
    const storedIsRelative = value.startsWith('/');
    if (storedIsRelative && bundledValue?.startsWith('data:image/')) {
      continue;
    }
    if (isLocalFile && storedIsRelative) {
      continue;
    }
    merged[key] = value;
  }
  return merged;
}

export function resolvePlayerFallbackPortrait(
  templateId: string,
  clubDefaultPortrait = '',
): string {
  if (templateId === 'token-moneda-paty') {
    return '/assets/cards/moneda-paty.svg';
  }
  const bundled = BUNDLED_PORTRAITS[`player:${templateId}`];
  if (isValidImageSrc(bundled)) {
    return bundled;
  }
  return clubDefaultPortrait;
}

export function resolvePlayerPortrait(
  photos: Record<string, string>,
  templateId: string,
  photoId?: string,
  clubDefaultPortrait = '',
): string {
  if (photoId && isValidImageSrc(photos[photoId])) {
    return photos[photoId];
  }
  const canonicalKey = `player:${templateId}`;
  if (isValidImageSrc(photos[canonicalKey])) {
    return photos[canonicalKey];
  }
  return resolvePlayerFallbackPortrait(templateId, clubDefaultPortrait);
}

export function resolveCoachFallbackPortrait(
  coachId: string,
  clubDefaultPortrait = '',
): string {
  const bundled = BUNDLED_PORTRAITS[`coach:${coachId}`];
  if (isValidImageSrc(bundled)) {
    return bundled;
  }
  return clubDefaultPortrait;
}

export function resolveCoachPortrait(
  photos: Record<string, string>,
  coachId: string,
  photoId?: string,
  clubDefaultPortrait = '',
): string {
  if (photoId && isValidImageSrc(photos[photoId])) {
    return photos[photoId];
  }
  const canonicalKey = `coach:${coachId}`;
  if (isValidImageSrc(photos[canonicalKey])) {
    return photos[canonicalKey];
  }
  return resolveCoachFallbackPortrait(coachId, clubDefaultPortrait);
}
