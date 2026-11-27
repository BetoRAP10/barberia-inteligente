// Reglas de disponibilidad (RN-02, RN-03, RN-04).
// Una cita ocupa el intervalo [inicio, fin). Dos intervalos chocan si A.inicio < B.fin y B.inicio < A.fin.
import { aMin, deMin, diaSemana } from "../lib/tiempo";

export const chocan = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;

/** Estados de cita que apartan el horario. «Sin apartar» (pago falló) y «Cancelada» lo liberan. */
export const ESTADOS_QUE_OCUPAN = ["por_confirmar", "confirmada", "terminada"];
export const ocupa = (cita) => ESTADOS_QUE_OCUPAN.includes(cita.estado);

export function barberoPuede(barbero, servicio) {
  return !!barbero && !!servicio && barbero.activo && servicio.activo && barbero.especialidades.includes(servicio.especialidad);
}

/** Intervalos [ini, fin) en minutos que el barbero NO puede usar ese día. */
export function intervalosOcupados({ fecha, barberoId, citas = [], bloqueos = [], horario, excluirCitaId }) {
  const out = [];
  const dia = horario?.[diaSemana(fecha)];
  if (dia?.descanso) out.push([aMin(dia.descanso[0]), aMin(dia.descanso[1])]);
  for (const b of bloqueos) if (b.barberoId === barberoId && b.fecha === fecha) out.push([aMin(b.desde), aMin(b.hasta)]);
  for (const c of citas) {
    if (c.barberoId !== barberoId || c.fecha !== fecha || c.id === excluirCitaId || !ocupa(c)) continue;
    out.push([aMin(c.hora), aMin(c.hora) + c.duracion]);
  }
  return out;
}

/**
 * Horas de inicio libres para un barbero: todo el servicio debe caber dentro del horario,
 * fuera del descanso, de los bloqueos y de otras citas; si es hoy, solo horas futuras.
 */
export function horasLibres({ fecha, duracion, barberoId, horario, citas, bloqueos, ahora, paso = 30, excluirCitaId }) {
  const dia = horario?.[diaSemana(fecha)];
  if (!dia || !dia.abre || !duracion || duracion <= 0) return [];
  const ocupados = intervalosOcupados({ fecha, barberoId, citas, bloqueos, horario, excluirCitaId });
  const entra = aMin(dia.entra);
  const sale = aMin(dia.sale);
  const minimo = ahora && ahora.fecha === fecha ? aMin(ahora.hora) + 1 : ahora && ahora.fecha > fecha ? Infinity : -Infinity;
  const out = [];
  for (let ini = entra; ini + duracion <= sale; ini += paso) {
    if (ini < minimo) continue;
    const fin = ini + duracion;
    if (ocupados.some(([a, z]) => chocan(ini, fin, a, z))) continue;
    out.push(deMin(ini));
  }
  return out;
}

/**
 * Horas libres considerando a varios barberos («Cualquiera»).
 * Devuelve [{ hora, barberos: [ids] }] ordenado por hora.
 */
export function horasLibresVarios({ barberos, ...resto }) {
  const mapa = new Map();
  for (const b of barberos) {
    for (const h of horasLibres({ ...resto, barberoId: b.id, horario: resto.horarios[b.id] })) {
      if (!mapa.has(h)) mapa.set(h, []);
      mapa.get(h).push(b.id);
    }
  }
  return [...mapa.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([hora, ids]) => ({ hora, barberos: ids }));
}

/** ¿El horario sigue libre? (se revalida al guardar, RN-04) */
export function sigueLibre({ fecha, hora, duracion, barberoId, horario, citas, bloqueos, ahora, excluirCitaId }) {
  return horasLibres({ fecha, duracion, barberoId, horario, citas, bloqueos, ahora, paso: 1, excluirCitaId }).includes(hora);
}

/** Citas que chocan con un bloqueo (no se borran solas: quedan por revisar). */
export function citasQueChocan({ barberoId, fecha, desde, hasta, citas }) {
  if (!desde || !hasta || aMin(hasta) <= aMin(desde)) return [];
  return citas.filter(
    (c) =>
      c.barberoId === barberoId &&
      c.fecha === fecha &&
      ["por_confirmar", "confirmada"].includes(c.estado) &&
      chocan(aMin(c.hora), aMin(c.hora) + c.duracion, aMin(desde), aMin(hasta)),
  );
}

/** Próximos días abiertos (para algún barbero), empezando en `desde`. */
export function proximosDiasAbiertos({ desde, cuantos, horarios, sumarDias }) {
  const out = [];
  let f = desde;
  for (let i = 0; out.length < cuantos && i < 60; i += 1) {
    const abre = Object.values(horarios).some((h) => h[diaSemana(f)]?.abre);
    if (abre) out.push(f);
    f = sumarDias(f, 1);
  }
  return out;
}
