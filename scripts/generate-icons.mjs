import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'icons');

const anyIcon = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#f6efe2"/>
  <circle cx="50" cy="14" r="6" fill="#f6c453" stroke="#2a2118" stroke-width="1.4"/>
  <path d="M2 62C8 36 18 24 32 22c16-2 26 12 32 40H2z" fill="#8fb573"/>
  <path d="M4 64C10 42 20 30 34 28c14-2 24 10 28 36H4z" fill="#3f7d4e" stroke="#2a2118" stroke-width="1.6"/>
  <circle cx="30" cy="46" r="11" fill="#e7d3b4" stroke="#2a2118" stroke-width="1.6"/>
  <circle cx="30" cy="46" r="7.6" fill="#2f6b45" stroke="#2a2118" stroke-width="1.4"/>
  <path d="M27.2 40.2v11.2M30 39.2v13.2M32.8 40.2v11.2" stroke="#1e4d32" stroke-width="1.2" stroke-linecap="round"/>
  <circle cx="33.6" cy="46.4" r="1.5" fill="#e0b15a" stroke="#2a2118" stroke-width="0.6"/>
</svg>`;

const maskable = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#1f4a34"/>
  <circle cx="48" cy="14" r="5" fill="#f6c453"/>
  <path d="M8 58C14 40 22 32 32 31c10-1 18 8 24 27H8z" fill="#3f7d4e" stroke="#f6efe2" stroke-width="1.2"/>
  <circle cx="32" cy="44" r="9" fill="#e7d3b4"/>
  <circle cx="32" cy="44" r="6.2" fill="#2f6b45" stroke="#f6efe2" stroke-width="1"/>
  <circle cx="34.6" cy="44.3" r="1.2" fill="#e0b15a"/>
</svg>`;

await mkdir(outDir, { recursive: true });

async function png(svg, size, name) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(join(outDir, name));
}

await png(anyIcon, 192, 'icon-192.png');
await png(anyIcon, 512, 'icon-512.png');
await png(maskable, 512, 'icon-maskable-512.png');
console.log('Wrote icons to public/icons');
