import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, stat, unlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';

const execFileAsync = promisify(execFile);

const ROOT_DIR = process.cwd();
const SOURCE_DIR_NAME = 'fotos andre';
const SOURCE_DIR = path.join(ROOT_DIR, SOURCE_DIR_NAME);
const OUTPUT_DIR = path.join(ROOT_DIR, 'seleccion');
const THUMBS_DIR = path.join(OUTPUT_DIR, 'thumbs');
const PREVIEWS_DIR = path.join(OUTPUT_DIR, 'previews');
const GALLERY_TEMPLATE = path.join(ROOT_DIR, 'scripts', 'galeria-seleccion.html');

const THUMB_MAX_DIM = 480;
const THUMB_QUALITY = 78;
const PREVIEW_MAX_DIM = 1600;
const PREVIEW_QUALITY = 84;
const CONCURRENCY = Math.max(2, Math.min(6, os.cpus().length || 4));

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic']);
const VIDEO_EXTS = new Set([
  '.mov',
  '.mp4',
  '.m4v',
  '.avi',
  '.mkv',
  '.webm',
  '.3gp',
  '.mts',
  '.m2ts',
  '.wmv',
  '.flv',
]);
const IGNORED_FILES = new Set(['.ds_store', 'thumbs.db', 'desktop.ini', '.gitkeep']);

function parseArgs(argv) {
  let limit = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--limit' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[i + 1], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        limit = parsed;
      }
      i += 1;
    } else if (arg.startsWith('--limit=')) {
      const parsed = Number.parseInt(arg.slice('--limit='.length), 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        limit = parsed;
      }
    }
  }
  return { limit };
}

async function existeDirectorio(ruta) {
  try {
    const info = await stat(ruta);
    return info.isDirectory();
  } catch {
    return false;
  }
}

async function walkFiles(dir, result = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name, 'es'));

  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.isDirectory()) {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkFiles(fullPath, result);
    } else if (entry.isFile()) {
      if (IGNORED_FILES.has(entry.name.toLowerCase())) {
        continue;
      }
      result.push(fullPath);
    }
  }
  return result;
}

function isValidCalendarDate(year, month, day, hour = 0, minute = 0, second = 0) {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59
  ) {
    return false;
  }
  const d = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

function formatLocalIso(year, month, day, hour = 0, minute = 0, second = 0) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}`;
}

/**
 * Parsea fechas EXIF tipo "2022:09:24 04:43:35" o ISO "2022-09-24T04:43:35-04:00".
 */
function parseDateString(raw) {
  if (!raw || typeof raw !== 'string') {
    return null;
  }
  const cleaned = raw.replace(/\0/g, '').trim();
  if (!cleaned || cleaned.startsWith('0000')) {
    return null;
  }

  const m = cleaned.match(
    /^(\d{4})[:\-](\d{2})[:\-](\d{2})(?:[ T](\d{2})[:\-](\d{2})(?:[:\-](\d{2}))?)?/
  );
  if (!m) {
    return null;
  }

  const year = Number.parseInt(m[1], 10);
  const month = Number.parseInt(m[2], 10);
  const day = Number.parseInt(m[3], 10);
  const hour = m[4] ? Number.parseInt(m[4], 10) : 0;
  const minute = m[5] ? Number.parseInt(m[5], 10) : 0;
  const second = m[6] ? Number.parseInt(m[6], 10) : 0;

  if (!isValidCalendarDate(year, month, day, hour, minute, second)) {
    return null;
  }

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    iso: formatLocalIso(year, month, day, hour, minute, second),
    timestampMs: new Date(year, month - 1, day, hour, minute, second).getTime(),
  };
}

/**
 * Extrae DateTimeOriginal (0x9003) y CreateDate / DateTimeDigitized (0x9004)
 * directamente desde el buffer EXIF TIFF devuelto por sharp.
 */
function extractDatesFromExifBuffer(buf) {
  const found = { dateTimeOriginal: null, createDate: null };
  if (!buf || buf.length < 14) {
    return found;
  }

  let tiffStart = 0;
  if (buf.subarray(0, 6).toString('ascii') === 'Exif\0\0') {
    tiffStart = 6;
  }

  if (tiffStart + 8 > buf.length) {
    return found;
  }

  const byteOrder = buf.subarray(tiffStart, tiffStart + 2).toString('ascii');
  let littleEndian;
  if (byteOrder === 'II') {
    littleEndian = true;
  } else if (byteOrder === 'MM') {
    littleEndian = false;
  } else {
    return found;
  }

  const readU16 = (offset) => {
    if (offset < 0 || offset + 2 > buf.length) return null;
    return littleEndian ? buf.readUInt16LE(offset) : buf.readUInt16BE(offset);
  };
  const readU32 = (offset) => {
    if (offset < 0 || offset + 4 > buf.length) return null;
    return littleEndian ? buf.readUInt32LE(offset) : buf.readUInt32BE(offset);
  };

  const magic = readU16(tiffStart + 2);
  if (magic !== 42) {
    return found;
  }

  const ifd0Rel = readU32(tiffStart + 4);
  if (ifd0Rel === null) {
    return found;
  }

  function readAsciiValue(entryOffset, count) {
    if (!count || count <= 0 || count > 256) return null;
    let valueOffset;
    if (count <= 4) {
      valueOffset = entryOffset + 8;
    } else {
      const rel = readU32(entryOffset + 8);
      if (rel === null) return null;
      valueOffset = tiffStart + rel;
    }
    if (valueOffset < 0 || valueOffset + count > buf.length) return null;
    return buf.subarray(valueOffset, valueOffset + count).toString('ascii').replace(/\0.*$/, '').trim();
  }

  function scanIfd(ifdOffset) {
    const count = readU16(ifdOffset);
    if (count === null || count > 2000) return null;
    let exifPtr = null;

    for (let i = 0; i < count; i += 1) {
      const entryOffset = ifdOffset + 2 + i * 12;
      if (entryOffset + 12 > buf.length) break;
      const tag = readU16(entryOffset);
      const type = readU16(entryOffset + 2);
      const valCount = readU32(entryOffset + 4);

      if (tag === 0x8769) {
        const ptr = readU32(entryOffset + 8);
        if (ptr !== null) {
          exifPtr = tiffStart + ptr;
        }
      } else if (tag === 0x9003 && type === 2) {
        const val = readAsciiValue(entryOffset, valCount);
        if (val && !found.dateTimeOriginal) {
          found.dateTimeOriginal = val;
        }
      } else if (tag === 0x9004 && type === 2) {
        const val = readAsciiValue(entryOffset, valCount);
        if (val && !found.createDate) {
          found.createDate = val;
        }
      }
    }
    return exifPtr;
  }

  const exifIfdOffset = scanIfd(tiffStart + ifd0Rel);
  if (exifIfdOffset !== null && exifIfdOffset > tiffStart && exifIfdOffset < buf.length) {
    scanIfd(exifIfdOffset);
  }

  return found;
}

/**
 * Extrae DateTimeOriginal / CreateDate del bloque XMP si existe.
 */
function extractDatesFromXmpBuffer(buf) {
  const found = { dateTimeOriginal: null, createDate: null };
  if (!buf || buf.length === 0) {
    return found;
  }

  const text = buf.toString('utf8');
  const origMatch =
    text.match(/exif:DateTimeOriginal\s*=\s*["']([^"']+)["']/i) ||
    text.match(/<exif:DateTimeOriginal[^>]*>([^<]+)<\/exif:DateTimeOriginal>/i);
  if (origMatch) {
    found.dateTimeOriginal = origMatch[1].trim();
  }

  const createMatch =
    text.match(/xmp:CreateDate\s*=\s*["']([^"']+)["']/i) ||
    text.match(/<xmp:CreateDate[^>]*>([^<]+)<\/xmp:CreateDate>/i) ||
    text.match(/exif:DateTimeDigitized\s*=\s*["']([^"']+)["']/i) ||
    text.match(/<exif:DateTimeDigitized[^>]*>([^<]+)<\/exif:DateTimeDigitized>/i) ||
    text.match(/photoshop:DateCreated\s*=\s*["']([^"']+)["']/i) ||
    text.match(/<photoshop:DateCreated[^>]*>([^<]+)<\/photoshop:DateCreated>/i);
  if (createMatch) {
    found.createDate = createMatch[1].trim();
  }

  return found;
}

/**
 * Extrae una fecha aproximada del nombre de archivo (ej. IMG-20210514-WA0001, 20210514_183000,
 * WhatsApp Image 2023-04-12 at 19.22.10, Screenshot_2024-01-05-10-20-30).
 * Evita falsos positivos con UUIDs o hashes hexadecimales.
 */
function extractDateFromFilename(fileName) {
  const base = path.parse(fileName).name;

  // Ignorar UUIDs puros para no confundir segmentos numéricos
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(base)) {
    return null;
  }

  const patterns = [
    // YYYY-MM-DD[ T_.-]HH[:.-]MM[:.-]SS (ej. WhatsApp Image 2023-04-12 at 19.22.10 o 2021-05-14_18-30-00)
    /(?:^|[^0-9a-fA-F])((?:19|20)\d{2})[-_.](\d{2})[-_.](\d{2})(?:(?:[ T_.-]| at )([01]\d|2[0-3])[:._-]?([0-5]\d)(?:[:._-]?([0-5]\d))?)?(?:[^0-9a-fA-F]|$)/,
    // YYYYMMDD[_- ]HHMMSS o IMG-20210514-WA0001 o PXL_20220810_142311000
    /(?:^|[^0-9a-fA-F])((?:19|20)\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?:[-_ T]([01]\d|2[0-3])([0-5]\d)([0-5]\d)?)?(?:[^0-9a-fA-F]|$)/,
  ];

  for (const regex of patterns) {
    const m = base.match(regex);
    if (!m) continue;
    const year = Number.parseInt(m[1], 10);
    const month = Number.parseInt(m[2], 10);
    const day = Number.parseInt(m[3], 10);
    const hour = m[4] ? Number.parseInt(m[4], 10) : 12;
    const minute = m[5] ? Number.parseInt(m[5], 10) : 0;
    const second = m[6] ? Number.parseInt(m[6], 10) : 0;

    if (isValidCalendarDate(year, month, day, hour, minute, second)) {
      return {
        year,
        month,
        day,
        hour,
        minute,
        second,
        iso: formatLocalIso(year, month, day, hour, minute, second),
        timestampMs: new Date(year, month - 1, day, hour, minute, second).getTime(),
      };
    }
  }

  return null;
}

function resolveDateInfo(exifBuf, xmpBuf, fileName, nowMs) {
  const exifDates = extractDatesFromExifBuffer(exifBuf);
  const xmpDates = extractDatesFromXmpBuffer(xmpBuf);

  let parsed = null;
  let origenFecha = 'sin-fecha';
  let fechaAproximada = false;

  const dtoRaw = exifDates.dateTimeOriginal || xmpDates.dateTimeOriginal;
  const cdRaw = exifDates.createDate || xmpDates.createDate;

  if (dtoRaw) {
    parsed = parseDateString(dtoRaw);
    if (parsed) {
      origenFecha = 'DateTimeOriginal';
    }
  }

  if (!parsed && cdRaw) {
    parsed = parseDateString(cdRaw);
    if (parsed) {
      origenFecha = 'CreateDate';
    }
  }

  if (!parsed) {
    const fromName = extractDateFromFilename(fileName);
    if (fromName) {
      parsed = fromName;
      origenFecha = 'nombre-archivo';
      fechaAproximada = true;
    }
  }

  if (!parsed) {
    return {
      fecha: null,
      anio: 'sin-fecha',
      origenFecha: 'sin-fecha',
      fechaAproximada: false,
      fechaDudosa: false,
      motivoDudosa: null,
    };
  }

  let fechaDudosa = false;
  let motivoDudosa = null;
  if (parsed.year < 2000) {
    fechaDudosa = true;
    motivoDudosa = 'anterior-2000';
  } else if (parsed.timestampMs > nowMs) {
    fechaDudosa = true;
    motivoDudosa = 'futura';
  }

  return {
    fecha: parsed.iso,
    anio: parsed.year,
    origenFecha,
    fechaAproximada,
    fechaDudosa,
    motivoDudosa,
  };
}

function getDatePriority(origenFecha) {
  switch (origenFecha) {
    case 'DateTimeOriginal':
      return 3;
    case 'CreateDate':
      return 2;
    case 'nombre-archivo':
      return 1;
    default:
      return 0;
  }
}

async function convertWithSipsToTempJpeg(sourcePath, id) {
  const tmpFile = path.join(os.tmpdir(), `organizar-${process.pid}-${id}.jpg`);
  await execFileAsync(
    '/usr/bin/sips',
    ['-s', 'format', 'jpeg', '-s', 'formatOptions', '90', '-Z', String(PREVIEW_MAX_DIM), sourcePath, '--out', tmpFile],
    { maxBuffer: 10 * 1024 * 1024 }
  );
  return tmpFile;
}

async function generateWebpOutputs(sourcePath, ext, id) {
  const thumbFile = path.join(THUMBS_DIR, `${id}.webp`);
  const previewFile = path.join(PREVIEWS_DIR, `${id}.webp`);

  const useSipsFirst = ext === '.heic';
  let tempPath = null;

  try {
    let pixelSource = sourcePath;
    if (useSipsFirst) {
      tempPath = await convertWithSipsToTempJpeg(sourcePath, id);
      pixelSource = tempPath;
    }

    const renderFrom = async (inputPath) => {
      const previewInfo = await sharp(inputPath, { failOn: 'none' })
        .rotate()
        .resize({
          width: PREVIEW_MAX_DIM,
          height: PREVIEW_MAX_DIM,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: PREVIEW_QUALITY })
        .toFile(previewFile);

      // Verificar que el decodificador HEVC/sips no haya generado una imagen completamente negra
      const stats = await sharp(previewFile).stats();
      const allZero = stats.channels.every((c) => c.max === 0 && c.stdev === 0);
      if (allZero) {
        await unlink(previewFile).catch(() => undefined);
        throw new Error('Decodificación HEIC vacía (imagen completamente negra; requiere acceso a VideoToolbox de macOS)');
      }

      await sharp(previewFile)
        .resize({
          width: THUMB_MAX_DIM,
          height: THUMB_MAX_DIM,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: THUMB_QUALITY })
        .toFile(thumbFile);

      return { width: previewInfo.width, height: previewInfo.height };
    };

    try {
      return await renderFrom(pixelSource);
    } catch (directError) {
      if (useSipsFirst) {
        throw directError;
      }
      // Respaldo con sips si sharp no pudo decodificar algún archivo particular
      tempPath = await convertWithSipsToTempJpeg(sourcePath, id);
      return await renderFrom(tempPath);
    }
  } finally {
    if (tempPath) {
      await unlink(tempPath).catch(() => undefined);
    }
  }
}

async function runPool(items, concurrency, worker) {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const index = cursor;
      cursor += 1;
      if (index >= items.length) {
        break;
      }
      await worker(items[index], index);
    }
  });
  await Promise.all(workers);
}

async function main() {
  const { limit } = parseArgs(process.argv.slice(2));
  const nowMs = Date.now();

  if (!(await existeDirectorio(SOURCE_DIR))) {
    console.error(`No se encontró la carpeta "${SOURCE_DIR_NAME}" en la raíz del proyecto.`);
    process.exitCode = 1;
    return;
  }

  console.log(`Escaneando "${SOURCE_DIR_NAME}" en modo solo lectura...`);
  const allFiles = await walkFiles(SOURCE_DIR);

  const imageCandidates = [];
  const videos = [];
  const fallidos = [];

  for (const fullPath of allFiles) {
    const relPath = path.relative(ROOT_DIR, fullPath).split(path.sep).join('/');
    const ext = path.extname(fullPath).toLowerCase();

    if (IMAGE_EXTS.has(ext)) {
      imageCandidates.push({ fullPath, relPath, ext, fileName: path.basename(fullPath) });
    } else if (VIDEO_EXTS.has(ext)) {
      videos.push(relPath);
    } else {
      fallidos.push({
        rutaOriginal: relPath,
        error: `Formato no compatible (${ext || 'sin extensión'})`,
      });
    }
  }

  const targetImages = limit !== null ? imageCandidates.slice(0, limit) : imageCandidates;
  if (limit !== null) {
    console.log(
      `Modo prueba: procesando ${targetImages.length} de ${imageCandidates.length} fotos encontradas.`
    );
  } else {
    console.log(
      `Encontradas ${imageCandidates.length} fotos, ${videos.length} video(s) y ${fallidos.length} archivo(s) no compatibles.`
    );
  }

  // Fase 1: lectura de bytes, validación de imagen real, hash SHA-256 y metadatos EXIF/XMP
  const scanned = [];
  await runPool(targetImages, CONCURRENCY, async (item) => {
    try {
      const [fileBuffer, fileStat] = await Promise.all([
        readFile(item.fullPath),
        stat(item.fullPath),
      ]);

      // Detectar archivos vacíos o marcadores bplist00 de iCloud/Fotos de macOS antes de deduplicar
      if (fileBuffer.length < 16) {
        fallidos.push({
          rutaOriginal: item.relPath,
          error: `Archivo demasiado pequeño o vacío (${fileBuffer.length} bytes)`,
        });
        return;
      }
      if (fileBuffer.subarray(0, 8).toString('ascii') === 'bplist00') {
        fallidos.push({
          rutaOriginal: item.relPath,
          error: `Marcador sin imagen real (${fileBuffer.length} bytes, bplist00 de Fotos/iCloud)`,
        });
        return;
      }

      let exifBuf = null;
      let xmpBuf = null;
      let metaWidth = null;
      let metaHeight = null;

      try {
        const meta = await sharp(fileBuffer, { failOn: 'none' }).metadata();
        if (!meta.format || !meta.width || !meta.height) {
          throw new Error('Sin formato o dimensiones de imagen válidas');
        }
        exifBuf = meta.exif ?? null;
        xmpBuf = meta.xmp ?? null;
        metaWidth = meta.width;
        metaHeight = meta.height;
      } catch (metaError) {
        fallidos.push({
          rutaOriginal: item.relPath,
          error: `No es una imagen legible: ${metaError instanceof Error ? metaError.message : String(metaError)}`,
        });
        return;
      }

      const hash = createHash('sha256').update(fileBuffer).digest('hex');
      const dateInfo = resolveDateInfo(exifBuf, xmpBuf, item.fileName, nowMs);

      scanned.push({
        fullPath: item.fullPath,
        relPath: item.relPath,
        ext: item.ext,
        fileName: item.fileName,
        hash,
        sizeBytes: fileStat.size,
        metaWidth,
        metaHeight,
        ...dateInfo,
      });
    } catch (error) {
      fallidos.push({
        rutaOriginal: item.relPath,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Agrupar copias idénticas por SHA-256
  const groupsByHash = new Map();
  for (const entry of scanned) {
    const group = groupsByHash.get(entry.hash);
    if (group) {
      group.push(entry);
    } else {
      groupsByHash.set(entry.hash, [entry]);
    }
  }

  const uniqueItems = [];
  let duplicadasCount = 0;

  for (const group of groupsByHash.values()) {
    group.sort((a, b) => {
      const prioDiff = getDatePriority(b.origenFecha) - getDatePriority(a.origenFecha);
      if (prioDiff !== 0) return prioDiff;
      return a.relPath.localeCompare(b.relPath, 'es');
    });
    const [primary, ...dups] = group;
    duplicadasCount += dups.length;
    uniqueItems.push({
      ...primary,
      duplicadas: dups.map((d) => d.relPath),
    });
  }

  // Ordenar antes de asignar IDs deterministas
  uniqueItems.sort((a, b) => {
    if (a.fecha && b.fecha) {
      const cmp = a.fecha.localeCompare(b.fecha);
      if (cmp !== 0) return cmp;
    } else if (a.fecha && !b.fecha) {
      return -1;
    } else if (!a.fecha && b.fecha) {
      return 1;
    }
    return a.relPath.localeCompare(b.relPath, 'es');
  });

  // Preparar carpeta /seleccion/ limpia (sin tocar fotos andre)
  await mkdir(OUTPUT_DIR, { recursive: true });
  await rm(THUMBS_DIR, { recursive: true, force: true });
  await rm(PREVIEWS_DIR, { recursive: true, force: true });
  await mkdir(THUMBS_DIR, { recursive: true });
  await mkdir(PREVIEWS_DIR, { recursive: true });

  // Fase 2: generar miniaturas y vistas previas orientadas correctamente
  const fotos = [];
  let doneCount = 0;

  await runPool(uniqueItems, CONCURRENCY, async (item, idx) => {
    const id = `f-${String(idx + 1).padStart(4, '0')}-${item.hash.slice(0, 8)}`;
    try {
      const dims = await generateWebpOutputs(item.fullPath, item.ext, id);
      fotos.push({
        id,
        rutaOriginal: item.relPath,
        nombreArchivo: item.fileName,
        fecha: item.fecha,
        anio: item.anio,
        origenFecha: item.origenFecha,
        fechaAproximada: item.fechaAproximada,
        fechaDudosa: item.fechaDudosa,
        motivoDudosa: item.motivoDudosa,
        tamanioBytes: item.sizeBytes,
        ancho: dims.width || item.metaWidth || 0,
        alto: dims.height || item.metaHeight || 0,
        miniatura: `thumbs/${id}.webp`,
        vistaPrevia: `previews/${id}.webp`,
        hash: item.hash.slice(0, 16),
        duplicadas: item.duplicadas,
      });
    } catch (error) {
      fallidos.push({
        rutaOriginal: item.relPath,
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      doneCount += 1;
      if (doneCount % 25 === 0 || doneCount === uniqueItems.length) {
        console.log(`Procesadas ${doneCount}/${uniqueItems.length} fotos únicas...`);
      }
    }
  });

  // Ordenar resultado final por fecha y ruta
  fotos.sort((a, b) => {
    if (a.fecha && b.fecha) {
      const cmp = a.fecha.localeCompare(b.fecha);
      if (cmp !== 0) return cmp;
    } else if (a.fecha && !b.fecha) {
      return -1;
    } else if (!a.fecha && b.fecha) {
      return 1;
    }
    return a.rutaOriginal.localeCompare(b.rutaOriginal, 'es');
  });

  // Calcular resumen
  const porAnio = {};
  let sinFecha = 0;
  let dudosas = 0;
  let aproximadas = 0;

  for (const foto of fotos) {
    if (foto.anio === 'sin-fecha') {
      sinFecha += 1;
    } else {
      const key = String(foto.anio);
      porAnio[key] = (porAnio[key] || 0) + 1;
    }
    if (foto.fechaDudosa) dudosas += 1;
    if (foto.fechaAproximada) aproximadas += 1;
  }

  const porAnioOrdenado = Object.fromEntries(
    Object.entries(porAnio).sort(([a], [b]) => Number(a) - Number(b))
  );

  const indice = {
    generadoEn: new Date().toISOString(),
    modoPrueba: limit !== null,
    limiteAplicado: limit,
    resumen: {
      totalArchivosEscaneados: allFiles.length,
      totalFotosCandidatas: imageCandidates.length,
      fotosAnalizadas: targetImages.length,
      fotosUnicas: fotos.length,
      porAnio: porAnioOrdenado,
      sinFecha,
      dudosas,
      aproximadas,
      duplicadas: duplicadasCount,
      videos: videos.length,
      fallidas: fallidos.length,
    },
    fotos,
    videos,
    fallidos,
  };

  await writeFile(
    path.join(OUTPUT_DIR, 'indice.json'),
    JSON.stringify(indice, null, 2),
    'utf8'
  );
  await writeFile(
    path.join(OUTPUT_DIR, 'indice.js'),
    `window.__SELECCION_INDICE__ = ${JSON.stringify(indice)};\n`,
    'utf8'
  );
  await copyFile(GALLERY_TEMPLATE, path.join(OUTPUT_DIR, 'index.html'));

  console.log('\n=== RESUMEN DE ORGANIZACIÓN ===');
  for (const [anio, cantidad] of Object.entries(porAnioOrdenado)) {
    console.log(`  Año ${anio}: ${cantidad}`);
  }
  console.log(`  Sin fecha: ${sinFecha}`);
  console.log(`  Fecha dudosa (<2000 o futura): ${dudosas}`);
  console.log(`  Fecha aproximada (por nombre): ${aproximadas}`);
  console.log(`  Duplicadas agrupadas: ${duplicadasCount}`);
  console.log(`  Videos (contados aparte): ${videos.length}`);
  console.log(`  Fallidas / ilegibles: ${fallidos.length}`);
  console.log(`  Total únicas en galería: ${fotos.length}`);
  console.log(`\nGalería lista en: ${path.join(OUTPUT_DIR, 'index.html')}`);
}

main().catch((error) => {
  console.error('Error inesperado al organizar fotos:', error);
  process.exitCode = 1;
});
