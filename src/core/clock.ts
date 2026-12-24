const MIN_CORRECTION_MS = 2000;
const TIMEOUT_MS = 1800;

let offset = 0;

export function ahora(): number {
  return Date.now() + offset;
}

/**
 * Corrige el reloj del dispositivo con la hora del servidor que entrega la página,
 * por si el teléfono está adelantado o atrasado. Sin conexión, manda el dispositivo.
 */
export async function ajustarReloj(): Promise<void> {
  try {
    const startedAt = Date.now();
    const response = await fetch(window.location.pathname, {
      method: 'HEAD',
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const date = Date.parse(response.headers.get('date') ?? '');
    if (Number.isNaN(date)) {
      return;
    }
    const age = Number(response.headers.get('age') ?? 0) * 1000;
    const latency = (Date.now() - startedAt) / 2;
    // La cabecera viene en segundos enteros: se suma medio segundo para centrarla.
    const difference = date + age + latency + 500 - Date.now();
    offset = Math.abs(difference) > MIN_CORRECTION_MS ? difference : 0;
  } catch {
    offset = 0;
  }
}
