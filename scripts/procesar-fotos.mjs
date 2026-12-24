import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT_DIR = process.cwd();
const SOURCE_DIR = path.join(ROOT_DIR, 'fotos-originales');
const OUTPUT_DIR = path.join(ROOT_DIR, 'public', 'fotos');
const MAX_DIMENSION = 1600;
const WEBP_QUALITY = 82;

const IGNORED_FILES = new Set(['.ds_store', 'thumbs.db', 'desktop.ini', '.gitkeep']);

function normalizarNombre(nombreSinExtension) {
  const limpio = nombreSinExtension
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return limpio || 'foto';
}

async function existeDirectorio(ruta) {
  try {
    const info = await stat(ruta);
    return info.isDirectory();
  } catch {
    return false;
  }
}

async function obtenerSubcarpetas(baseDir) {
  const entradas = await readdir(baseDir, { withFileTypes: true });
  return entradas
    .filter((entrada) => entrada.isDirectory() && !entrada.name.startsWith('.'))
    .map((entrada) => entrada.name)
    .sort((a, b) => a.localeCompare(b, 'es'));
}

async function procesarCarpeta(nombreCarpeta, resumen) {
  const origenCarpeta = path.join(SOURCE_DIR, nombreCarpeta);
  const destinoCarpeta = path.join(OUTPUT_DIR, nombreCarpeta);

  const entradas = await readdir(origenCarpeta, { withFileTypes: true });
  const archivos = entradas
    .filter((entrada) => entrada.isFile() && !IGNORED_FILES.has(entrada.name.toLowerCase()))
    .map((entrada) => entrada.name)
    .sort((a, b) => a.localeCompare(b, 'es'));

  if (archivos.length === 0) {
    console.log(`• Carpeta "${nombreCarpeta}": sin archivos para procesar.`);
    return;
  }

  await mkdir(destinoCarpeta, { recursive: true });
  const nombresUsados = new Set();

  for (const archivo of archivos) {
    const rutaOrigen = path.join(origenCarpeta, archivo);
    const rutaRelativaOrigen = path.relative(ROOT_DIR, rutaOrigen);
    const { name: nombreBase } = path.parse(archivo);

    let candidato = normalizarNombre(nombreBase);
    let contador = 2;
    while (nombresUsados.has(candidato)) {
      candidato = `${normalizarNombre(nombreBase)}-${contador}`;
      contador += 1;
    }
    nombresUsados.add(candidato);

    const nombreSalida = `${candidato}.webp`;
    const rutaDestino = path.join(destinoCarpeta, nombreSalida);
    const rutaParaContenido = `${nombreCarpeta}/${nombreSalida}`;

    try {
      // .rotate() aplica la orientación EXIF a los píxeles.
      // Sin .keepMetadata(), sharp elimina EXIF, IPTC, XMP y coordenadas GPS automáticamente.
      const info = await sharp(rutaOrigen, { failOn: 'error' })
        .rotate()
        .resize({
          width: MAX_DIMENSION,
          height: MAX_DIMENSION,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: WEBP_QUALITY })
        .toFile(rutaDestino);

      resumen.procesadas.push({
        origen: rutaRelativaOrigen,
        destino: rutaParaContenido,
        ancho: info.width,
        alto: info.height,
      });

      console.log(`✓ ${rutaRelativaOrigen} -> public/fotos/${rutaParaContenido} (${info.width}x${info.height})`);
    } catch (error) {
      const detalle = error instanceof Error ? error.message : String(error);
      resumen.errores.push({
        origen: rutaRelativaOrigen,
        detalle,
      });
      console.warn(
        `⚠ No se pudo leer "${rutaRelativaOrigen}". Verifica que sea una imagen válida (JPG, PNG, WebP, TIFF o AVIF).\n  Detalle: ${detalle}`
      );
    }
  }
}

async function main() {
  if (!(await existeDirectorio(SOURCE_DIR))) {
    console.log('No se encontró la carpeta /fotos-originales/.');
    console.log('Crea subcarpetas por año, por ejemplo: fotos-originales/2023/, mete tus fotos ahí y vuelve a ejecutar "npm run fotos".');
    return;
  }

  const carpetas = await obtenerSubcarpetas(SOURCE_DIR);
  const entradasRaiz = await readdir(SOURCE_DIR, { withFileTypes: true });
  const archivosSueltos = entradasRaiz.filter(
    (entrada) => entrada.isFile() && !IGNORED_FILES.has(entrada.name.toLowerCase())
  );

  if (archivosSueltos.length > 0) {
    console.warn(
      `⚠ Hay ${archivosSueltos.length} archivo(s) suelto(s) en /fotos-originales/. Organízalos dentro de una carpeta por año (ej. /fotos-originales/2024/) para procesarlos.`
    );
  }

  if (carpetas.length === 0) {
    console.log('No hay carpetas por año dentro de /fotos-originales/.');
    console.log('Ejemplo: fotos-originales/2023/foto1.jpg');
    return;
  }

  const resumen = {
    procesadas: [],
    errores: [],
  };

  for (const carpeta of carpetas) {
    await procesarCarpeta(carpeta, resumen);
  }

  console.log('\n--- Resumen de npm run fotos ---');
  console.log(`Fotos optimizadas (WebP, máx. ${MAX_DIMENSION}px, sin metadatos ni ubicación): ${resumen.procesadas.length}`);

  if (resumen.errores.length > 0) {
    console.warn(`Archivos que no se pudieron leer: ${resumen.errores.length}`);
    for (const fallo of resumen.errores) {
      console.warn(`  - ${fallo.origen}`);
    }
  }

  if (resumen.procesadas.length > 0) {
    console.log('\nRutas listas para usar en src/content.ts:');
    for (const item of resumen.procesadas) {
      console.log(`  archivo: '${item.destino}',`);
    }
  }
}

main().catch((error) => {
  console.error('Error inesperado al procesar las fotos:', error);
  process.exitCode = 1;
});
