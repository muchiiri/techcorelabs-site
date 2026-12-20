// Converts the brand PNGs in /assets into right-sized WebP files in /public,
// and copies favicons + the Open Graph image. Runs before `dev` and `build`.
// Source of truth stays in /assets; everything this script writes is generated.
import { mkdir, copyFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (...p) => path.join(root, 'assets', ...p);
const out = (...p) => path.join(root, 'public', ...p);

/** [source, output basename (no ext), widths[]] */
const images = [
  // Animated hero mark: 4 layers × light/dark. 512 for phones, 1024 for desktop.
  ...['outer', 'arc', 'upper', 'lower'].flatMap((layer) =>
    ['light', 'dark'].map((tone) => [
      src('symbol-layers', `${tone}-${layer}.png`),
      `img/mark/${tone}-${layer}`,
      [512, 1024],
    ]),
  ),
  // Nav logos (displayed 32–40 px tall; 600 px wide covers ~2.5x density).
  [src('logo', 'tcl-logo-horizontal.png'), 'img/logo/logo-horizontal', [600]],
  [src('logo', 'tcl-logo-horizontal-white.png'), 'img/logo/logo-horizontal-white', [600]],
  // Closing wordmark (980 px wide on the desktop stage, 330 px on mobile).
  [src('logo', 'tcl-wordmark-o.png'), 'img/logo/wordmark-o', [800, 2400]],
  // White version for the dark theme.
  [src('logo', 'tcl-wordmark-o-reversed.png'), 'img/logo/wordmark-o-reversed', [800, 2400]],
  // Symbol for structured data / misc.
  [src('logo', 'tcl-symbol.png'), 'img/logo/symbol', [512]],
];

const copies = [
  ...[
    'favicon.ico',
    'favicon-16.png',
    'favicon-32.png',
    'favicon-48.png',
    'favicon-64.png',
    'favicon-192.png',
    'favicon-512.png',
    'apple-touch-icon.png',
    'icon-maskable-512.png',
    'site.webmanifest',
  ].map((f) => [src('favicons', f), out(f)]),
  [src('social', 'og-image-1200x630.png'), out('og-image.png')],
  [src('logo', 'tcl-symbol.png'), out('img/logo/symbol.png')],
];

async function newer(a, b) {
  try {
    const [sa, sb] = await Promise.all([stat(a), stat(b)]);
    return sa.mtimeMs > sb.mtimeMs;
  } catch {
    return true; // output missing
  }
}

let written = 0;
for (const [input, base, widths] of images) {
  for (const w of widths) {
    const file = out(`${base}-${w}.webp`);
    if (!(await newer(input, file))) continue;
    await mkdir(path.dirname(file), { recursive: true });
    await sharp(input)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 100, effort: 5 })
      .toFile(file);
    written++;
  }
}
for (const [input, file] of copies) {
  if (!(await newer(input, file))) continue;
  await mkdir(path.dirname(file), { recursive: true });
  await copyFile(input, file);
  written++;
}

const count = (await readdir(out('img', 'mark'))).length;
console.log(`[assets] ${written} file(s) written · ${count} mark layer files in public/img/mark`);
