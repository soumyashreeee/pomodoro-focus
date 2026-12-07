import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const base = '/pomodoro-focus/';
const origin = 'https://soumyashreeee.github.io';
const failures = [];

function fail(message) {
  failures.push(message);
}

function read(name) {
  return readFileSync(join(dist, name), 'utf8');
}

const manifest = JSON.parse(read('manifest.webmanifest'));
const index = read('index.html');
const fallback = existsSync(join(dist, '404.html')) ? read('404.html') : '';
const worker = read('sw.js');
const bundles = readdirSync(join(dist, 'assets'))
  .filter((name) => name.endsWith('.js'))
  .map((name) => read(join('assets', name)))
  .join('\n');

if (manifest.start_url !== base) fail(`manifest start_url is ${manifest.start_url}`);
if (manifest.scope !== base) fail(`manifest scope is ${manifest.scope}`);
if (manifest.id !== base) fail(`manifest id is ${manifest.id}`);

const expectedIcons = [
  `${base}icons/icon-192.png`,
  `${base}icons/icon-512.png`,
  `${base}icons/icon-maskable-512.png`,
];

for (const icon of manifest.icons ?? []) {
  const resolved = new URL(icon.src, `${origin}${base}manifest.webmanifest`);
  if (!expectedIcons.includes(resolved.pathname)) fail(`unexpected icon ${icon.src} → ${resolved.pathname}`);
  const file = join(dist, resolved.pathname.slice(base.length));
  if (!existsSync(file)) fail(`missing icon file ${file}`);
}

if (fallback !== index) fail('404.html is not a copy of index.html');
for (const href of [`${base}manifest.webmanifest`, `${base}favicon.svg`, `${base}icons/icon-192.png`]) {
  if (!index.includes(href)) fail(`index.html is missing ${href}`);
}
if (index.includes(`${base}pomodoro-focus/`)) fail('index.html doubles the base path');

if (!worker.includes(`createHandlerBoundToURL("${base}index.html")`)) {
  fail('service worker navigate fallback is not the base-path index');
}
if (!bundles.includes(`"${base}sw.js"`) || !bundles.includes(`scope:"${base}"`)) {
  fail('app does not register the service worker at the base-path scope');
}
if (!bundles.includes(`"${base}icons/icon-192.png"`)) {
  fail('notification icon is not under the base path');
}
if (bundles.includes(`${base}pomodoro-focus/`) || worker.includes(`${base}pomodoro-focus/`)) {
  fail('a built file doubles the base path');
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`Pages build ok: scope ${base}, ${manifest.icons.length} icons, sw.js, 404.html`);
