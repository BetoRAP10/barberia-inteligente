// Pago de prueba con Stripe (RF-C05, RF-M09). La cita se paga completa con tarjeta al agendar.
// Tarjetas de prueba: 4242 4242 4242 4242 (Visa) y 5555 5555 5555 4444 (Mastercard) se aprueban;
// 4000 0000 0000 0002 se rechaza. Cualquier otro número se trata como no válido.

export const TARJETAS_PRUEBA = {
  "4242424242424242": { marca: "Visa", resultado: "pagado" },
  "5555555555554444": { marca: "Mastercard", resultado: "pagado" },
  "4000000000000002": { marca: "Visa", resultado: "fallo" },
};

export const soloDigitos = (v) => String(v || "").replace(/\D/g, "");
export const formatearNumero = (v) => soloDigitos(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
export function formatearVence(v) {
  const d = soloDigitos(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

/** Valida los datos del campo de tarjeta simulado. */
export function validarTarjeta({ numero, vence, cvc }) {
  const n = soloDigitos(numero);
  if (n.length !== 16) return { ok: false, error: "Escribe los 16 dígitos de la tarjeta." };
  if (!TARJETAS_PRUEBA[n]) return { ok: false, error: "Usa una tarjeta de prueba de Stripe (4242 4242 4242 4242)." };
  const v = soloDigitos(vence);
  const mes = Number(v.slice(0, 2));
  if (v.length !== 4 || mes < 1 || mes > 12) return { ok: false, error: "Escribe la fecha de vencimiento como MM/AA." };
  if (soloDigitos(cvc).length < 3) return { ok: false, error: "Escribe los 3 dígitos de seguridad." };
  return { ok: true, marca: TARJETAS_PRUEBA[n].marca, ultimos4: n.slice(-4) };
}

/** Resultado del cobro según los últimos 4 dígitos (sirve también con el campo real de Stripe). */
export function resultadoCobro(ultimos4) {
  return ultimos4 === "0002" ? "fallo" : "pagado";
}

/** Estado de la cita según el estado del pago (RN-05: siempre se muestran por separado). */
export function estadoCitaTrasPago(estadoPago) {
  if (estadoPago === "pagado") return "confirmada";
  if (estadoPago === "en_proceso") return "por_confirmar";
  return "sin_apartar";
}
