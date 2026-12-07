import * as esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { buildRuntimeOverrideBundledPortraitsSource } from './standalonePortraits.mjs';

const rootDir = path.resolve(process.cwd());
const distDir = path.join(rootDir, 'dist');
const distAssetsDir = path.join(distDir, 'assets');
const publicDir = path.join(rootDir, 'public');

function findCompiledCss() {
  if (!fs.existsSync(distAssetsDir)) {
    throw new Error('No se encontró dist/assets. Ejecutá vite build primero.');
  }
  const cssFiles = fs
    .readdirSync(distAssetsDir)
    .filter((f) => f.endsWith('.css'))
    .sort();
  return cssFiles
    .map((f) => fs.readFileSync(path.join(distAssetsDir, f), 'utf8'))
    .join('\n');
}

async function buildStandalone() {
  const cssText = findCompiledCss().replace(/<\/style/gi, '<\\/style');

  const result = await esbuild.build({
    entryPoints: [path.join(rootDir, 'src/main.tsx')],
    bundle: true,
    minify: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    jsx: 'automatic',
    write: false,
    define: {
      'process.env.NODE_ENV': '"production"',
      'import.meta.env.DEV': 'false',
      'import.meta.env.PROD': 'true',
    },
    plugins: [
      {
        name: 'standalone-stubs',
        setup(build) {
          build.onLoad({ filter: /\.css$/ }, () => ({
            contents: '',
            loader: 'js',
          }));
          build.onLoad(
            { filter: /src[\\/]assets[\\/]images[\\/].*\.(jpg|jpeg|png|webp|svg)$/i },
            (args) => {
              const filename = path.basename(args.path);
              const fallbackUrl = `/src/assets/images/${filename}`;
              return {
                contents: `export default ((typeof window !== 'undefined' && window.__WAGNER_ASSETS__ && window.__WAGNER_ASSETS__[${JSON.stringify(filename)}]) || ${JSON.stringify(fallbackUrl)});`,
                loader: 'js',
              };
            },
          );
          build.onLoad(
            { filter: /src[\\/]data[\\/]bundledPortraits\.ts$/ },
            (args) => {
              const source = fs.readFileSync(args.path, 'utf8');
              return {
                contents: buildRuntimeOverrideBundledPortraitsSource(source),
                loader: 'js',
              };
            },
          );
          build.onResolve({ filter: /^virtual:pwa-register/ }, () => ({
            path: 'virtual:pwa-register',
            namespace: 'pwa-stub',
          }));
          build.onLoad({ filter: /.*/, namespace: 'pwa-stub' }, () => ({
            contents: 'export function registerSW() { return () => {}; }',
            loader: 'js',
          }));
        },
      },
    ],
  });

  const jsCode = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Wagner Cartas — Álbum y Duelos de Fútbol</title>
    <style>${cssText}</style>
  </head>
  <body class="bg-[#09090b] text-[#f5efe6] antialiased selection:bg-red-700 selection:text-white">
    <div id="root"></div>
    <script>${jsCode}</script>
  </body>
</html>
`;

  fs.mkdirSync(publicDir, { recursive: true });
  const publicOut = path.join(publicDir, 'Wagner-Cartas.html');
  const legacyPublicOut = path.join(publicDir, 'El-Coloso-Newells.html');
  fs.writeFileSync(publicOut, html, 'utf8');
  if (fs.existsSync(legacyPublicOut)) {
    fs.rmSync(legacyPublicOut, { force: true });
  }

  if (fs.existsSync(distDir)) {
    const distOut = path.join(distDir, 'Wagner-Cartas.html');
    fs.writeFileSync(distOut, html, 'utf8');
  }

  const sizeMb = (Buffer.byteLength(html, 'utf8') / (1024 * 1024)).toFixed(2);
  console.log(`Standalone HTML shell generated: ${publicOut} (${sizeMb} MB)`);
}

buildStandalone().catch((err) => {
  console.error(err);
  process.exit(1);
});
