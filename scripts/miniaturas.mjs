/**
 * Genera las versiones livianas de cada foto de /public/fotos/ sin tocar los originales:
 *   /public/fotos-web/480/AÑO/foto.webp  y  /public/fotos-web/960/AÑO/foto.webp
 * y anota medidas + vista borrosa en src/fotos-meta.json.
 * Solo procesa lo nuevo o lo que cambió. Se ejecuta solo con "npm run dev" y "npm run build".
 */
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, 'public', 'fotos');
const OUTPUT = path.join(ROOT, 'public', 'fotos-web');
const META = path.join(ROOT, 'src', 'fotos-meta.json');
const WIDTHS = [480, 960];
const QUALITY = { 480: 72, 960: 76 };
const PARALLEL = 4;

const mtime = async (file) => (await stat(file).catch(() => null))?.mtimeMs ?? 0;

async function listPhotos() {
  const years = await readdir(SOURCE, { withFileTypes: true }).catch(() => []);
  const photos = [];
  for (const year of years.filter((entry) => entry.isDirectory())) {
    for (const file of await readdir(path.join(SOURCE, year.name))) {
      if (file.endsWith('.webp')) photos.push(`${year.name}/${file}`);
    }
  }
  return photos.sort();
}

const previous = JSON.parse(await readFile(META, 'utf8').catch(() => '{}'));
const photos = await listPhotos();
const meta = {};
let created = 0;

async function processPhoto(photo) {
  const source = path.join(SOURCE, photo);
  const sourceTime = await mtime(source);
  let changed = !previous[photo];

  for (const width of WIDTHS) {
    const target = path.join(OUTPUT, String(width), photo);
    if ((await mtime(target)) >= sourceTime) continue;
    changed = true;
    await mkdir(path.dirname(target), { recursive: true });
    await sharp(source)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY[width], effort: 5 })
      .toFile(target);
  }

  if (!changed) {
    meta[photo] = previous[photo];
    return;
  }
  const { width, height } = await sharp(source).metadata();
  const blur = await sharp(source).resize({ width: 12 }).webp({ quality: 30 }).toBuffer();
  meta[photo] = [width, height, blur.toString('base64')];
  created += 1;
}

const queue = [...photos];
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    for (let photo = queue.shift(); photo; photo = queue.shift()) await processPhoto(photo);
  })
);

// Quita las miniaturas de fotos que ya no existen en /public/fotos/.
const alive = new Set(photos);
for (const photo of Object.keys(previous)) {
  if (alive.has(photo)) continue;
  for (const width of WIDTHS) await rm(path.join(OUTPUT, String(width), photo), { force: true });
}

const sorted = Object.fromEntries(photos.map((photo) => [photo, meta[photo]]));
const json = `${JSON.stringify(sorted, null, 0).replaceAll('],"', '],\n"')}\n`;
if (json !== (await readFile(META, 'utf8').catch(() => ''))) await writeFile(META, json);
console.log(`Fotos listas: ${photos.length} (${created} nuevas o actualizadas).`);
