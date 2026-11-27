// Formatos de texto compartidos por la app y el panel web.

/** $14,410 */
export const dinero = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
/** $330.00 */
export const dineroExacto = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function iniciales(nombre = "") {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] || "") + (partes[1]?.[0] || "")).toUpperCase();
}

export const primerNombre = (nombre = "") => nombre.trim().split(/\s+/)[0] || "";

export const estrellasTexto = (n) => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));

export const promedio = (lista) => (lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : null);
export const unDecimal = (n) => (n == null ? "—" : (Math.round(n * 10) / 10).toFixed(1));
