/** Acepta las convenciones del equipo: 26, 2026 y Año 2026. */
export function anioDeCarpeta(nombre: string) {
  const digits = /^(?:año[\s_-]*)?((?:20)?\d{2})$/i.exec(nombre.trim())?.[1];
  return digits ? (digits.length === 2 ? "20" + digits : digits) : null;
}
