import fs from 'node:fs';
import path from 'node:path';

export function getImageMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.webp') return 'image/webp';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.gif') return 'image/gif';
  return 'application/octet-stream';
}

export function parseBundledPortraitMappings(source) {
  const entries = [];
  const regex = /^\s*"([^"]+)"\s*:\s*"([^"]+)"\s*,?\s*$/gm;
  let match;
  while ((match = regex.exec(source)) !== null) {
    entries.push({ key: match[1], url: match[2] });
  }
  return entries;
}

export function buildInlinedBundledPortraitsSource(
  bundledPortraitsSource,
  publicDir,
) {
  const mappings = parseBundledPortraitMappings(bundledPortraitsSource);
  if (mappings.length === 0) {
    throw new Error('No se encontraron retratos en bundledPortraits.ts');
  }

  const lines = [
    '// Auto-inlined portraits for standalone offline HTML bundle',
    'export const BUNDLED_PORTRAITS = {',
  ];

  for (const { key, url } of mappings) {
    let resolvedValue = url;
    if (url.startsWith('/')) {
      const diskPath = path.join(publicDir, url.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        throw new Error(`Falta retrato en disco para build offline: ${diskPath}`);
      }
      const mime = getImageMimeType(diskPath);
      const b64 = fs.readFileSync(diskPath).toString('base64');
      resolvedValue = `data:${mime};base64,${b64}`;
    }
    lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(resolvedValue)},`);
  }

  lines.push('};');
  return {
    code: lines.join('\n') + '\n',
    count: mappings.length,
  };
}

export function buildRuntimeOverrideBundledPortraitsSource(
  bundledPortraitsSource,
) {
  const mappings = parseBundledPortraitMappings(bundledPortraitsSource);
  const baseEntries = mappings
    .map(({ key, url }) => `  ${JSON.stringify(key)}: ${JSON.stringify(url)},`)
    .join('\n');
  return [
    '// Runtime-hydratable portrait registry for lightweight standalone HTML shell',
    'const BASE_PORTRAITS = {',
    baseEntries,
    '};',
    "const OVERRIDE_PORTRAITS = (typeof window !== 'undefined' && window.__WAGNER_PORTRAITS__) || {};",
    'export const BUNDLED_PORTRAITS = { ...BASE_PORTRAITS, ...OVERRIDE_PORTRAITS };',
    '',
  ].join('\n');
}

