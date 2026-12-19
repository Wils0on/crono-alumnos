/**
 * Convierte milisegundos a formato mm:ss.cc (minutos, segundos y centésimas)
 */
export function formatMilliseconds(ms: number): string {
  if (isNaN(ms) || ms < 0) ms = 0;
  const totalCentiseconds = Math.floor(ms / 10);
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  const pad = (n: number) => n.toString().padStart(2, '0');

  return `${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
}

/**
 * Convierte centímetros a metros formateados (ej. 485 cm -> 4.85 m)
 */
export function formatCentimeters(cm: number): string {
  if (isNaN(cm)) return '0.00 m';
  const meters = cm / 100;
  return `${meters.toFixed(2)} m`;
}

/**
 * Formatea un valor según la unidad de la prueba
 */
export function formatAttemptValue(rawValue: number, unit: 'ms' | 'cm' | 'm'): string {
  if (unit === 'ms') {
    return formatMilliseconds(rawValue);
  } else if (unit === 'cm') {
    return formatCentimeters(rawValue);
  } else {
    // 'm' (metros directos, ej Cooper)
    return `${rawValue.toLocaleString('es-CL')} m`;
  }
}
