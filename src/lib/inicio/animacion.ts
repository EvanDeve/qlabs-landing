// Lógica de las animaciones del inicio, separada de los componentes para poder
// probarla sin navegador.

/** Ritmo de los contadores: arranca rápido y frena al final (ease-out cúbico). */
export function frenarAlFinal(avance: number): number {
  const x = Math.min(1, Math.max(0, avance));
  return 1 - Math.pow(1 - x, 3);
}

/** Número entero con punto de miles, como se escribe en Costa Rica: 11.000. */
export function conPuntoDeMiles(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Valor de un contador que va de `desde` a `hasta` según el avance (0 a 1). */
export function valorDelContador(desde: number, hasta: number, avance: number): number {
  return desde + (hasta - desde) * frenarAlFinal(avance);
}

/**
 * Cuánto se llena la línea de la línea de tiempo, en % del ancho total.
 * La línea va del centro del primer paso al centro del último, así que con
 * `total` columnas iguales cada paso suma 100/total.
 */
export function rellenoDeLaLinea(activo: number, total: number): number {
  if (total <= 1) return 0;
  const paso = Math.min(Math.max(activo, 0), total - 1);
  return (paso * 100) / total;
}
