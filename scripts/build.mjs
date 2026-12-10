// Builds the static site into dist/ for any static host (Vercel uses it).
//
// - Pages, robots.txt, sitemap.xml, llms.txt, and site.webmanifest come from
//   render(), so the build is complete even if `npm run render` was not run.
// - JavaScript is bundled and minified by esbuild: a small entry script, plus
//   the Jiggicons runtime and icons as one chunk that loads after first paint.
//   File names carry a content hash, so they can be cached for a year.
// - CSS is minified and inlined into each page: no render-blocking request.
import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import * as esbuild from 'esbuild';
import { render } from './render.mjs';

const root = new URL('../', import.meta.url);
const output = new URL('dist/', root);
const path = file => fileURLToPath(new URL(file, root));
const jiggicons = path('node_modules/jiggicons/');

await stat(join(jiggicons, 'src/index.js')).catch(() => {
  throw new Error('The jiggicons package is missing. Run npm install first.');
});

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

/* ── JavaScript ────────────────────────────────────────────────────────── */

// In development the dev server serves /vendor/jiggicons/ from node_modules;
// the bundle resolves the same imports there.
//
// Each icon file carries five drawings (outline, solid, duotone, glass,
// tonal). The site draws only outline and solid, so the others are dropped,
// which more than halves the icon download. Add a variant here if a page
// starts using one; the runtime falls back to outline for a missing one.
const VARIANTS = ['outline', 'solid'];
const vendor = {
  name: 'jiggicons',
  setup(build) {
    build.onResolve({ filter: /^\/vendor\/jiggicons\// }, args => ({ path: join(jiggicons, args.path.slice('/vendor/jiggicons/'.length)) }));
    build.onLoad({ filter: /[\\/]jiggicons[\\/]icons[\\/][a-z0-9-]+\.js$/ }, async args => {
      const source = await readFile(args.path, 'utf8');
      const match = source.match(/export default (\{[\s\S]*\});?\s*$/);
      if (!match) throw new Error(`Unexpected icon format in ${args.path}`);
      const icon = JSON.parse(match[1]);
      icon.svg = Object.fromEntries(VARIANTS.filter(variant => icon.svg[variant]).map(variant => [variant, icon.svg[variant]]));
      return { contents: `export default ${JSON.stringify(icon)};`, loader: 'js' };
    });
  },
};

const previewStyles = await esbuild.build({
  entryPoints: [path('link-preview.css')],
  minify: true,
  target: ['chrome111', 'safari16.4', 'firefox113'],
  outdir: fileURLToPath(new URL('js/', output)),
  entryNames: '[name]-[hash]',
  metafile: true,
  logLevel: 'warning',
});
const [previewCss] = Object.keys(previewStyles.metafile.outputs).filter(file => file.endsWith('.css'));

const scripts = await esbuild.build({
  entryPoints: { app: path('app.js') },
  define: { LINK_PREVIEW_CSS: JSON.stringify('/' + previewCss.slice(previewCss.lastIndexOf('/js/') + 1)) },
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: ['es2022'],
  outdir: fileURLToPath(new URL('js/', output)),
  entryNames: '[name]-[hash]',
  chunkNames: '[name]-[hash]',
  legalComments: 'none',
  banner: { js: '/* Includes the Jiggicons runtime and icons (jiggicons.com), runtime MIT licensed: /vendor/jiggicons/LICENSE.md */' },
  plugins: [vendor],
  metafile: true,
  logLevel: 'warning',
});

const outputs = Object.entries(scripts.metafile.outputs).filter(([file]) => file.endsWith('.js'));
const urlOf = file => '/' + file.slice(file.lastIndexOf('/js/') + 1);
const [appFile] = outputs.find(([, meta]) => meta.entryPoint?.endsWith('app.js')) ?? [];
const [iconsFile, iconsMeta] = outputs.find(([, meta]) => meta.entryPoint?.endsWith('icons.js')) ?? [];
if (!appFile || !iconsFile) throw new Error('esbuild did not produce the app and icons scripts');
// Start fetching the icons as soon as the page parses, without blocking it.
const preloads = [iconsFile, ...iconsMeta.imports.filter(entry => entry.kind === 'import-statement').map(entry => entry.path)]
  .map(file => `<link rel="modulepreload" href="${urlOf(file)}" />`).join('');

/* ── CSS ───────────────────────────────────────────────────────────────── */

const styles = await esbuild.build({
  entryPoints: [path('styles.css')],
  minify: true,
  write: false,
  target: ['chrome111', 'safari16.4', 'firefox113'],
  logLevel: 'warning',
});
const css = styles.outputFiles[0].text.trim();

/* ── Pages and root files ──────────────────────────────────────────────── */

function swap(html, file, from, to) {
  if (!html.includes(from)) throw new Error(`${file} no longer contains ${from}`);
  return html.replace(from, () => to);
}

const minifyHtml = html => html
  .replace(/<!-- \/?generated:[a-z]+ -->\n?/g, '')
  .replace(/\n[ \t]+/g, '\n')
  .trim() + '\n';

const files = await render();
for (const [file, content] of Object.entries(files)) {
  let out = content;
  if (file.endsWith('.html')) {
    out = swap(out, file, '<link rel="stylesheet" href="/styles.css" />', `<style>${css}</style>`);
    out = swap(out, file, '<script type="module" src="/app.js"></script>', `<script type="module" src="${urlOf(appFile)}"></script>${preloads}`);
    out = minifyHtml(out);
  }
  await writeFile(new URL(file, output), out);
}

await cp(new URL('assets/', root), new URL('assets/', output), { recursive: true });
await cp(new URL('favicon.ico', root), new URL('favicon.ico', output));
await mkdir(new URL('vendor/jiggicons/', output), { recursive: true });
await cp(join(jiggicons, 'LICENSE.md'), new URL('vendor/jiggicons/LICENSE.md', output));

/* ── Report ────────────────────────────────────────────────────────────── */

const size = async file => {
  const bytes = await readFile(new URL(file, output));
  return `${(bytes.length / 1024).toFixed(1)} KB, ${(gzipSync(bytes).length / 1024).toFixed(1)} KB gzipped`;
};
console.log(`Built ${fileURLToPath(output)}`);
for (const file of [...Object.keys(files).filter(file => file.endsWith('.html')), ...outputs.map(([file]) => urlOf(file).slice(1)), urlOf(previewCss).slice(1)]) {
  console.log(`  ${file.padEnd(28)} ${await size(file)}`);
}
