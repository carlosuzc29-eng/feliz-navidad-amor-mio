import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, stat, unlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';

const execFileAsync = promisify(execFile);

const ROOT_DIR = process.cwd();
const EXTRA_DIR_NAME = process.argv[2] || 'fotos andre 2';
const EXTRA_DIR = path.join(ROOT_DIR, EXTRA_DIR_NAME);
const PUBLIC_FOTOS_DIR = path.join(ROOT_DIR, 'public', 'fotos');
const OUT_MANIFEST = path.join(ROOT_DIR, process.argv[3] || 'seleccion/fotos-anadidas-extra.json');
const EXISTING_SOURCE_DIRS = ['fotos andre', 'fotos andre 2', 'fotos andre 3'].filter(
  (name) => name !== EXTRA_DIR_NAME
);

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic']);
const VIDEO_EXTS = new Set(['.mov', '.mp4', '.m4v', '.avi', '.mkv', '.webm', '.3gp']);
const IGNORED = new Set(['.ds_store', 'thumbs.db', 'desktop.ini', '.gitkeep']);

async function walkFiles(dir, out = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name, 'es'));
  for (const e of entries) {
    if (e.name.startsWith('.') && e.isDirectory()) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await walkFiles(full, out);
    else if (e.isFile() && !IGNORED.has(e.name.toLowerCase())) out.push(full);
  }
  return out;
}

function parseDateString(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.replace(/\0/g, '').trim();
  if (!cleaned || cleaned.startsWith('0000')) return null;
  const m = cleaned.match(/^(\d{4})[:\-](\d{2})[:\-](\d{2})(?:[ T](\d{2})[:\-](\d{2})(?:[:\-](\d{2}))?)?/);
  if (!m) return null;
  const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
  const hour = m[4] ? Number(m[4]) : 0, min = m[5] ? Number(m[5]) : 0, sec = m[6] ? Number(m[6]) : 0;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const pad = (n) => String(n).padStart(2, '0');
  return {
    year,
    iso: `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(min)}:${pad(sec)}`,
  };
}

function extractDatesFromExifBuffer(buf) {
  const found = { dateTimeOriginal: null, createDate: null };
  if (!buf || buf.length < 14) return found;
  let tiffStart = buf.subarray(0, 6).toString('ascii') === 'Exif\0\0' ? 6 : 0;
  if (tiffStart + 8 > buf.length) return found;
  const bo = buf.subarray(tiffStart, tiffStart + 2).toString('ascii');
  if (bo !== 'II' && bo !== 'MM') return found;
  const le = bo === 'II';
  const u16 = (o) => (o < 0 || o + 2 > buf.length ? null : le ? buf.readUInt16LE(o) : buf.readUInt16BE(o));
  const u32 = (o) => (o < 0 || o + 4 > buf.length ? null : le ? buf.readUInt32LE(o) : buf.readUInt32BE(o));
  if (u16(tiffStart + 2) !== 42) return found;
  const ifd0 = u32(tiffStart + 4);
  if (ifd0 === null) return found;

  const readAscii = (entryOffset, count) => {
    if (!count || count <= 0 || count > 256) return null;
    const valOff = count <= 4 ? entryOffset + 8 : tiffStart + (u32(entryOffset + 8) ?? -999999);
    if (valOff < 0 || valOff + count > buf.length) return null;
    return buf.subarray(valOff, valOff + count).toString('ascii').replace(/\0.*$/, '').trim();
  };

  const scan = (off) => {
    const count = u16(off);
    if (count === null || count > 2000) return null;
    let exifPtr = null;
    for (let i = 0; i < count; i += 1) {
      const eo = off + 2 + i * 12;
      if (eo + 12 > buf.length) break;
      const tag = u16(eo), type = u16(eo + 2), vc = u32(eo + 4);
      if (tag === 0x8769) {
        const ptr = u32(eo + 8);
        if (ptr !== null) exifPtr = tiffStart + ptr;
      } else if (tag === 0x9003 && type === 2) {
        found.dateTimeOriginal ||= readAscii(eo, vc);
      } else if (tag === 0x9004 && type === 2) {
        found.createDate ||= readAscii(eo, vc);
      }
    }
    return exifPtr;
  };

  const exifOff = scan(tiffStart + ifd0);
  if (exifOff && exifOff > tiffStart && exifOff < buf.length) scan(exifOff);
  return found;
}

function extractDatesFromXmpBuffer(buf) {
  const found = { dateTimeOriginal: null, createDate: null };
  if (!buf || buf.length === 0) return found;
  const text = buf.toString('utf8');
  const m1 = text.match(/exif:DateTimeOriginal\s*=\s*["']([^"']+)["']/i) || text.match(/<exif:DateTimeOriginal[^>]*>([^<]+)<\/exif:DateTimeOriginal>/i);
  if (m1) found.dateTimeOriginal = m1[1].trim();
  const m2 = text.match(/xmp:CreateDate\s*=\s*["']([^"']+)["']/i) || text.match(/<xmp:CreateDate[^>]*>([^<]+)<\/xmp:CreateDate>/i) || text.match(/photoshop:DateCreated\s*=\s*["']([^"']+)["']/i);
  if (m2) found.createDate = m2[1].trim();
  return found;
}

function extractDateFromFilename(fileName) {
  const base = path.parse(fileName).name;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(base)) return null;
  const patterns = [
    /(?:^|[^0-9a-fA-F])((?:19|20)\d{2})[-_.](\d{2})[-_.](\d{2})(?:[^0-9a-fA-F]|$)/,
    /(?:^|[^0-9a-fA-F])((?:19|20)\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?:[^0-9a-fA-F]|$)/,
  ];
  for (const re of patterns) {
    const m = base.match(re);
    if (m) return parseDateString(`${m[1]}-${m[2]}-${m[3]}`);
  }
  return null;
}

async function convertToWebp(sourcePath, ext, destPath) {
  let tmpPath = null;
  try {
    let input = sourcePath;
    if (ext === '.heic') {
      tmpPath = path.join(os.tmpdir(), `extra-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`);
      await execFileAsync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '90', '-Z', '1600', sourcePath, '--out', tmpPath]);
      input = tmpPath;
    }

    const info = await sharp(input, { failOn: 'none' })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(destPath);

    const stats = await sharp(destPath).stats();
    if (stats.channels.every((c) => c.max === 0 && c.stdev === 0)) {
      await unlink(destPath).catch(() => undefined);
      throw new Error('Decodificación HEIC vacía (imagen negra)');
    }
    return info;
  } finally {
    if (tmpPath) await unlink(tmpPath).catch(() => undefined);
  }
}

async function main() {
  // Cargar hashes existentes de carpetas anteriores para evitar duplicados
  const existingHashes = new Set();
  for (const dirName of EXISTING_SOURCE_DIRS) {
    try {
      const baseFiles = await walkFiles(path.join(ROOT_DIR, dirName));
      for (const f of baseFiles) {
        if (!IMAGE_EXTS.has(path.extname(f).toLowerCase())) continue;
        const buf = await readFile(f);
        existingHashes.add(createHash('sha256').update(buf).digest('hex'));
      }
    } catch {
      // Continuar si no existe
    }
  }

  const extraFiles = await walkFiles(EXTRA_DIR);
  const videos = [];
  const duplicates = [];
  const undated = [];
  const failed = [];
  const validItems = [];

  for (const fullPath of extraFiles) {
    const ext = path.extname(fullPath).toLowerCase();
    const fileName = path.basename(fullPath);
    if (VIDEO_EXTS.has(ext)) {
      videos.push(fileName);
      continue;
    }
    if (!IMAGE_EXTS.has(ext)) {
      failed.push({ fileName, error: `Formato no compatible (${ext})` });
      continue;
    }

    try {
      const buf = await readFile(fullPath);
      const hash = createHash('sha256').update(buf).digest('hex');
      if (existingHashes.has(hash)) {
        duplicates.push(fileName);
        continue;
      }
      existingHashes.add(hash);

      const meta = await sharp(buf, { failOn: 'none' }).metadata();
      const exif = extractDatesFromExifBuffer(meta.exif);
      const xmp = extractDatesFromXmpBuffer(meta.xmp);
      const parsed =
        parseDateString(exif.dateTimeOriginal || xmp.dateTimeOriginal) ||
        parseDateString(exif.createDate || xmp.createDate) ||
        extractDateFromFilename(fileName);

      if (!parsed) {
        undated.push({ fullPath, fileName, ext });
        continue;
      }

      validItems.push({ fullPath, fileName, ext, year: parsed.year, fecha: parsed.iso });
    } catch (err) {
      failed.push({ fileName, error: err instanceof Error ? err.message : String(err) });
    }
  }

  validItems.sort((a, b) => a.fecha.localeCompare(b.fecha));

  const addedByYear = {};
  for (const item of validItems) {
    const yearStr = String(item.year);
    const yearDir = path.join(PUBLIC_FOTOS_DIR, yearStr);
    await mkdir(yearDir, { recursive: true });
    const existing = (await readdir(yearDir)).filter((n) => /^foto-\d+\.webp$/.test(n));
    const maxNum = existing.reduce((max, n) => {
      const m = n.match(/^foto-(\d+)\.webp$/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0);
    const nextNum = maxNum + 1;
    const fileName = `foto-${String(nextNum).padStart(2, '0')}.webp`;
    const destPath = path.join(yearDir, fileName);

    try {
      const info = await convertToWebp(item.fullPath, item.ext, destPath);
      const encuadre = info.height > info.width ? '50% 25%' : 'center';
      if (!addedByYear[yearStr]) addedByYear[yearStr] = [];
      addedByYear[yearStr].push({
        archivo: `${yearStr}/${fileName}`,
        alt: `Nosotros en ${item.year}, foto ${nextNum}`,
        encuadre,
        origen: item.fileName,
        fecha: item.fecha,
      });
      console.log(`✓ ${item.fileName} -> public/fotos/${yearStr}/${fileName} (${info.width}x${info.height}, ${item.fecha})`);
    } catch (err) {
      failed.push({ fileName: item.fileName, error: err instanceof Error ? err.message : String(err) });
    }
  }

  const summary = {
    addedByYear,
    totalAdded: Object.values(addedByYear).reduce((s, arr) => s + arr.length, 0),
    duplicates,
    videos,
    undated: undated.map((u) => u.fileName),
    failed,
  };

  await writeFile(OUT_MANIFEST, JSON.stringify(summary, null, 2), 'utf8');
  console.log('\nRESUMEN:', JSON.stringify({
    totalAdded: summary.totalAdded,
    porAnio: Object.fromEntries(Object.entries(addedByYear).map(([k, v]) => [k, v.length])),
    duplicates: duplicates.length,
    videos: videos.length,
    undated: summary.undated,
    failed,
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
