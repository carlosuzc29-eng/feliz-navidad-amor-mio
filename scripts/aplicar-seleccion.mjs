import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT_DIR = process.cwd();
const SELECTION_FILE = path.join(ROOT_DIR, 'seleccion.json');
const PREVIEWS_DIR = path.join(ROOT_DIR, 'seleccion', 'previews');
const PUBLIC_FOTOS_DIR = path.join(ROOT_DIR, 'public', 'fotos');
const MANIFEST_OUT = path.join(ROOT_DIR, 'seleccion', 'fotos-aplicadas.json');

const MAX_DIMENSION = 1600;
const WEBP_QUALITY = 82;

async function exists(filePath) {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const raw = await readFile(SELECTION_FILE, 'utf8');
  const seleccion = JSON.parse(raw);

  // Limpiar public/fotos para eliminar las imágenes provisionales antiguas
  await rm(PUBLIC_FOTOS_DIR, { recursive: true, force: true });
  await mkdir(PUBLIC_FOTOS_DIR, { recursive: true });

  const appliedYears = [];
  let totalProcessed = 0;

  const sortedYears = seleccion.anios.slice().sort((a, b) => a.anio - b.anio);

  for (const yearBlock of sortedYears) {
    const yearStr = String(yearBlock.anio);
    const yearDir = path.join(PUBLIC_FOTOS_DIR, yearStr);
    await mkdir(yearDir, { recursive: true });

    // Poner siempre la foto principal primero como foto-01.webp, luego el resto ordenadas por fecha
    const principalFoto =
      yearBlock.fotos.find((f) => f.esPrincipal || f.rutaOriginal === yearBlock.fotoPrincipal) ??
      yearBlock.fotos[0];
    const ordered = [
      principalFoto,
      ...yearBlock.fotos.filter((f) => f !== principalFoto),
    ].filter(Boolean);

    const fotosOut = [];

    for (let i = 0; i < ordered.length; i += 1) {
      const item = ordered[i];
      const num = String(i + 1).padStart(2, '0');
      const fileName = `foto-${num}.webp`;
      const relArchivo = `${yearStr}/${fileName}`;
      const destPath = path.join(yearDir, fileName);

      // Preferir la vista previa ya decodificada (orientación corregida y verificada)
      const previewPath = path.join(PREVIEWS_DIR, `${item.id}.webp`);
      const sourcePath = (await exists(previewPath))
        ? previewPath
        : path.join(ROOT_DIR, item.rutaOriginal);

      // Sin .keepMetadata(), sharp elimina EXIF, IPTC, XMP y coordenadas GPS por completo
      const info = await sharp(sourcePath, { failOn: 'error' })
        .rotate()
        .resize({
          width: MAX_DIMENSION,
          height: MAX_DIMENSION,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: WEBP_QUALITY })
        .toFile(destPath);

      const encuadre = info.height > info.width ? '50% 25%' : 'center';
      fotosOut.push({
        archivo: relArchivo,
        encuadre,
        ancho: info.width,
        alto: info.height,
        esPrincipal: i === 0,
        fecha: item.fecha ?? null,
      });
      totalProcessed += 1;
    }

    appliedYears.push({
      anio: yearBlock.anio,
      fotoPrincipal: fotosOut[0]?.archivo ?? '',
      fotos: fotosOut,
    });

    console.log(`✓ Año ${yearBlock.anio}: ${fotosOut.length} fotos optimizadas en public/fotos/${yearStr}/`);
  }

  // Foto de "Nuestro comienzo": si seleccion.comienzo existe usarla, si no la principal de 2022
  const comienzoFoto = appliedYears[0]?.fotos[0] ?? null;

  await writeFile(
    MANIFEST_OUT,
    JSON.stringify({ totalProcessed, comienzoFoto, anios: appliedYears }, null, 2),
    'utf8'
  );

  console.log(`\nTotal procesadas (WebP sin metadatos): ${totalProcessed}`);
}

main().catch((err) => {
  console.error('Error aplicando selección:', err);
  process.exitCode = 1;
});
