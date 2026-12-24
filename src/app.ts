import { content, obtenerFotoPrincipal } from './content';
import { launchGoldenConfetti } from './core/confetti';
import { StoryController } from './core/controller';
import { TAMANOS, precargarFoto } from './core/photo';
import { SCENES } from './scenes';

/** Descarga lo que se ve en las primeras escenas. Avisa el avance de 0 a 1. */
export async function precargarInicio(onProgress: (value: number) => void): Promise<void> {
  const jobs = [
    precargarFoto(content.comienzo.foto, TAMANOS.comienzo),
    ...content.anios.flatMap((anio) => {
      const foto = obtenerFotoPrincipal(anio);
      return foto ? [precargarFoto(foto, TAMANOS.tendedero)] : [];
    }),
  ];
  let done = 0;
  await Promise.all(
    jobs.map((job) =>
      job.then(() => {
        done += 1;
        onProgress(done / jobs.length);
      })
    )
  );
}

export function iniciarHistoria(): void {
  const root = document.getElementById('historia');
  if (root) {
    new StoryController(root, SCENES, document.getElementById('anunciador')).init();
  }
}

export { launchGoldenConfetti as celebrar };
