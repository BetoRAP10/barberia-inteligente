// Datos de prueba: citas, pagos, calificaciones, fichas y mensajes.
// Las citas del mockup están escritas a mano; el resto del historial se genera de forma
// determinista para que los totales del panel cuadren (p. ej. $14,410 cobrados del 1 al 12 de nov).
import { servicios, horarios } from "./catalogo";
import { clientes } from "./personas";
import { aMin, deMin, diaSemana, sumarDias } from "../lib/tiempo";

const S = Object.fromEntries(servicios.map((s) => [s.id, s]));
let folio = 300;
let ref = 0;
const REFS = "AbCdEfGhJkLmNpQrStUvWxYz23456789";
const refStripe = () => {
  ref += 1;
  let n = ref * 7919;
  let out = "";
  for (let i = 0; i < 4; i += 1) {
    out += REFS[n % REFS.length];
    n = Math.floor(n / REFS.length) + i * 13;
  }
  return `pi_3Q${out}${ref}`;
};
const pago = (citaId, monto, estado, fecha, tarjeta = "Visa 4242", extra = {}) => {
  const [marca, ultimos4] = tarjeta.split(" ");
  return {
    id: `p${citaId}-${estado}`,
    citaId,
    monto,
    estado,
    marca,
    ultimos4,
    fecha,
    folio: estado === "pagado" ? `CP-2026-${String((folio += 1)).padStart(5, "0")}` : null,
    refStripe: refStripe(),
    ...extra,
  };
};
const cita = (id, clienteId, barberoId, servicioId, fecha, hora, estado, extra = {}) => ({
  id,
  clienteId,
  barberoId,
  servicioId,
  fecha,
  hora,
  duracion: S[servicioId].duracion,
  precio: S[servicioId].precio,
  indicaciones: "",
  estado,
  origen: null,
  fichaRefId: null,
  creada: `${sumarDias(fecha, -1)}T12:00`,
  ...extra,
});

// ---------- Citas del mockup ----------
const citasFijas = [
  // Historial de Luis (9 citas)
  cita(612, "c1", "b1", "s1", "2026-03-19", "17:00", "terminada", { precio: 170 }),
  cita(655, "c1", "b2", "s1", "2026-04-16", "12:00", "terminada", { precio: 170 }),
  cita(701, "c1", "b1", "s2", "2026-05-21", "18:00", "terminada", { precio: 200 }),
  cita(748, "c1", "b1", "s2", "2026-06-25", "11:00", "terminada", { precio: 200 }),
  cita(803, "c1", "b3", "s1", "2026-07-30", "10:00", "cancelada", { precio: 170 }),
  cita(851, "c1", "b1", "s2", "2026-08-27", "16:30", "terminada", { precio: 200 }),
  cita(902, "c1", "b2", "s2", "2026-09-24", "13:00", "terminada", { precio: 200 }),
  cita(988, "c1", "b1", "s7", "2026-10-22", "11:00", "terminada", { precio: 310 }),
  cita(1042, "c1", "b1", "s7", "2026-11-12", "10:30", "confirmada", {
    indicaciones: "Bajar costados con 1.5 y dejar volumen arriba",
    origen: "repetir",
    fichaRefId: "f988",
    creada: "2026-11-12T10:01",
  }),
  // Otras citas del día (jueves 12 de noviembre)
  cita(1040, "c2", "b1", "s2", "2026-11-12", "09:00", "terminada"),
  cita(1044, "c3", "b2", "s1", "2026-11-12", "11:00", "confirmada"),
  cita(1051, "c4", "b3", "s6", "2026-11-12", "12:30", "sin_apartar"),
  cita(1046, "c7", "b2", "s5", "2026-11-12", "13:00", "confirmada"),
  cita(1039, "c9", "b3", "s1", "2026-11-12", "15:00", "confirmada"),
  cita(1048, "c6", "b1", "s2", "2026-11-12", "16:00", "por_confirmar"),
  cita(1037, "c8", "b2", "s7", "2026-11-12", "17:00", "confirmada"),
  // Sucursal Norte (Rafael) el mismo día
  cita(1060, "c5", "b5", "s7", "2026-11-12", "11:30", "confirmada"),
  cita(1061, "c10", "b5", "s5", "2026-11-12", "16:30", "confirmada"),
  // Viernes 13: chocan con el bloqueo de Diego (16:00 a 18:00) y quedan por revisar
  cita(1053, "c10", "b1", "s2", "2026-11-13", "16:00", "confirmada", { porRevisar: true }),
  cita(1054, "c11", "b1", "s1", "2026-11-13", "17:00", "por_confirmar", { porRevisar: true }),
  // Sábado 14: Marco tiene la mañana parcialmente ocupada
  cita(1055, "c12", "b2", "s1", "2026-11-14", "10:00", "confirmada"),
  cita(1056, "c13", "b2", "s1", "2026-11-14", "10:30", "confirmada"),
  cita(1057, "c14", "b2", "s1", "2026-11-14", "12:00", "confirmada"),
  cita(1058, "c15", "b2", "s1", "2026-11-14", "12:30", "confirmada"),
  // Citas calificadas que aparecen en el panel
  cita(985, "c7", "b2", "s5", "2026-10-20", "12:00", "terminada"),
  cita(981, "c3", "b2", "s1", "2026-10-18", "10:00", "terminada"),
  cita(976, "c6", "b3", "s2", "2026-10-15", "17:00", "terminada", { precio: 200 }),
  cita(940, "c4", "b3", "s6", "2026-11-05", "11:00", "terminada"),
  cita(820, "c5", "b2", "s1", "2026-09-03", "13:00", "terminada", { precio: 170 }),
];

const pagosFijos = [
  pago(612, 170, "pagado", "2026-03-18T20:10"),
  pago(655, 170, "pagado", "2026-04-15T09:30"),
  pago(701, 200, "pagado", "2026-05-20T19:05"),
  pago(748, 200, "pagado", "2026-06-24T21:00"),
  pago(803, 170, "pagado", "2026-07-29T18:00"),
  pago(851, 200, "pagado", "2026-08-26T08:15"),
  pago(902, 200, "pagado", "2026-09-23T10:44"),
  pago(988, 310, "pagado", "2026-10-21T19:20"),
  pago(1042, 330, "pagado", "2026-11-12T10:02"),
  pago(1040, 220, "pagado", "2026-11-12T09:41"),
  pago(1051, 200, "fallo", "2026-11-12T09:15", "Visa 0002"),
  pago(1044, 180, "pagado", "2026-11-11T18:40", "Mastercard 4444"),
  pago(1046, 150, "pagado", "2026-11-11T16:20"),
  pago(1048, 220, "en_proceso", "2026-11-11T12:10"),
  pago(1037, 330, "pagado", "2026-11-10T19:00"),
  pago(1060, 330, "pagado", "2026-11-11T20:15"),
  pago(1061, 150, "pagado", "2026-11-10T09:40", "Mastercard 4444"),
  pago(1039, 180, "pagado", "2026-11-09T13:00"),
  pago(1053, 220, "pagado", "2026-11-10T11:00"),
  pago(1054, 180, "en_proceso", "2026-11-10T20:00"),
  pago(1055, 180, "pagado", "2026-11-06T10:00"),
  pago(1056, 180, "pagado", "2026-11-06T10:05"),
  pago(1057, 180, "pagado", "2026-11-07T17:30"),
  pago(1058, 180, "pagado", "2026-11-07T17:40"),
  pago(985, 150, "pagado", "2026-10-19T12:00"),
  pago(981, 180, "pagado", "2026-10-17T12:00"),
  pago(976, 200, "pagado", "2026-10-14T12:00"),
  pago(940, 200, "pagado", "2026-10-31T12:00"),
  pago(820, 170, "pagado", "2026-09-02T12:00"),
];

const calificacionesFijas = [
  { id: "r988", citaId: 988, clienteId: "c1", barberoId: "b1", estrellas: 4, comentario: "Muy buen degradado, respetó lo que pedí.", fecha: "2026-10-22T18:00" },
  { id: "r985", citaId: 985, clienteId: "c7", barberoId: "b2", estrellas: 5, comentario: "Rápido y muy limpio con la navaja.", fecha: "2026-10-20T15:00" },
  { id: "r981", citaId: 981, clienteId: "c3", barberoId: "b2", estrellas: 5, comentario: "", fecha: "2026-10-18T13:00" },
  { id: "r976", citaId: 976, clienteId: "c6", barberoId: "b3", estrellas: 3, comentario: "Bien, pero esperé 20 minutos.", fecha: "2026-10-15T19:00" },
  { id: "r902", citaId: 902, clienteId: "c1", barberoId: "b2", estrellas: 5, comentario: "", fecha: "2026-09-24T16:00" },
  { id: "r748", citaId: 748, clienteId: "c1", barberoId: "b1", estrellas: 5, comentario: "", fecha: "2026-06-25T15:00" },
  { id: "r701", citaId: 701, clienteId: "c1", barberoId: "b1", estrellas: 5, comentario: "", fecha: "2026-05-21T20:00" },
  { id: "r655", citaId: 655, clienteId: "c1", barberoId: "b2", estrellas: 5, comentario: "", fecha: "2026-04-16T15:00" },
];

export const fichas = [
  {
    id: "f988",
    citaId: 988,
    clienteId: "c1",
    notas: "Degradado bajo con 1.5 a los lados; 3 cm arriba a tijera. Barba perfilada.",
    resumen: "Degradado bajo 1.5, 3 cm arriba, barba perfilada.",
    preferencias: ["Degradado bajo", "Tijera arriba", "Barba perfilada", "Sin gel"],
    foto: { autorizada: true, autorizadaEn: "2026-10-22T12:41", uri: null, demo: true },
    autor: "Ana Paredes",
    fecha: "2026-10-22T12:45",
  },
  {
    id: "f902",
    citaId: 902,
    clienteId: "c1",
    notas: "Fade medio con raya marcada del lado izquierdo.",
    resumen: "Fade medio, raya marcada.",
    preferencias: ["Raya marcada"],
    foto: { autorizada: false, autorizadaEn: null, uri: null },
    autor: "Ana Paredes",
    fecha: "2026-09-24T14:00",
  },
];

export const mensajes = [
  { id: "m1", clienteId: "c1", texto: "¿Abren el domingo 22?", fecha: "2026-11-12T09:12", leido: false },
  { id: "m2", clienteId: "c4", texto: "No pude pagar mi cita", fecha: "2026-11-11T18:40", leido: false },
  { id: "m3", clienteId: "c3", texto: "¿Tienen estacionamiento?", fecha: "2026-11-11T12:05", leido: false },
  { id: "m4", clienteId: "c2", texto: "Gracias por el corte", fecha: "2026-11-10T19:30", leido: true },
];

// ---------- Historial generado ----------
function prng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const azar = prng(20261112);
const ocupado = {}; // "b1|2026-11-03" -> [[ini, fin], ...]
for (const c of citasFijas) {
  const k = `${c.barberoId}|${c.fecha}`;
  (ocupado[k] ||= []).push([aMin(c.hora), aMin(c.hora) + c.duracion]);
}
// Rafael (b5, Norte) también hace cortes, barba y paquetes.
const BARBEROS_POR_ESP = { cortes: ["b1", "b2", "b3", "b5"], paquetes: ["b1", "b5"], barba: ["b1", "b5"], afeitado: ["b3"], diseno: ["b2"] };

function ubicar(servicioId, dias, barberoFijo) {
  const s = S[servicioId];
  const candidatos = barberoFijo ? [barberoFijo] : BARBEROS_POR_ESP[s.especialidad];
  for (let intento = 0; intento < 400; intento += 1) {
    const dia = dias[Math.floor(azar() * dias.length)];
    const b = candidatos[Math.floor(azar() * candidatos.length)];
    const h = horarios[b][diaSemana(dia)];
    if (!h.abre) continue;
    const ini = aMin(h.entra) + 30 * Math.floor(azar() * ((aMin(h.sale) - aMin(h.entra)) / 30));
    const fin = ini + s.duracion;
    if (fin > aMin(h.sale)) continue;
    if (h.descanso && ini < aMin(h.descanso[1]) && aMin(h.descanso[0]) < fin) continue;
    const k = `${b}|${dia}`;
    const lista = (ocupado[k] ||= []);
    if (lista.some(([a, z]) => ini < z && a < fin)) continue;
    lista.push([ini, fin]);
    return { barberoId: b, fecha: dia, hora: deMin(ini) };
  }
  throw new Error("No se pudo ubicar una cita de prueba");
}

const clientesRelleno = clientes.slice(15).map((c) => c.id);
let siguienteId = 100;
const citasGen = [];
const pagosGen = [];
const calificacionesGen = [];

// 1) Pagos confirmados del 1 al 11 de noviembre. Con las citas fijas suman 62 pagos y $14,410
//    (s7 y s5 llevan una menos porque Rafael ya tiene una de cada una en las citas fijas).
const diasNov = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-09", "2026-11-10", "2026-11-11"];
const RELLENO_NOV = { s7: 14, s2: 18, s1: 4, s6: 7, s5: 6 };
for (const [sid, n] of Object.entries(RELLENO_NOV)) {
  for (let i = 0; i < n; i += 1) {
    const u = ubicar(sid, diasNov);
    const id = (siguienteId += 1);
    const c = cita(id, clientesRelleno[(id * 7) % clientesRelleno.length], u.barberoId, sid, u.fecha, u.hora, "terminada");
    citasGen.push(c);
    const fechaPago = u.fecha === "2026-11-02" ? "2026-11-01" : sumarDias(u.fecha, -1);
    pagosGen.push(pago(id, c.precio, "pagado", `${fechaPago}T${deMin(9 * 60 + Math.floor(azar() * 600))}`, azar() < 0.8 ? "Visa 4242" : "Mastercard 4444"));
  }
}
// Dos pagos fallidos más en noviembre (la cita quedó cancelada; no se apartó el horario).
for (const [sid, dia] of [["s2", "2026-11-03"], ["s1", "2026-11-06"]]) {
  const u = ubicar(sid, [dia]);
  const id = (siguienteId += 1);
  citasGen.push(cita(id, clientesRelleno[(id * 5) % clientesRelleno.length], u.barberoId, sid, u.fecha, u.hora, "cancelada"));
  pagosGen.push(pago(id, S[sid].precio, "fallo", `${sumarDias(u.fecha, -1)}T13:20`, "Visa 0002"));
}

// 2) Calificaciones anteriores al 15 de octubre para que los promedios sean 4.8 / 4.7 / 4.3 (4.6 en total, 38 en total).
const diasSepOct = [];
for (let f = "2026-09-01"; f <= "2026-10-13"; f = sumarDias(f, 1)) if (diaSemana(f) !== 0) diasSepOct.push(f);
const RELLENO_CAL = {
  b1: { servicios: ["s2", "s7", "s1"], estrellas: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 4, 4] },
  b2: { servicios: ["s1", "s2", "s3"], estrellas: [5, 5, 5, 5, 4, 4, 4, 4] },
  b3: { servicios: ["s1", "s6", "s2"], estrellas: [5, 5, 5, 5, 4, 4, 4, 4, 4] },
};
const COMENTARIOS = ["Excelente, como siempre.", "Muy limpio el corte.", "", "Buen trato y puntual.", "", "Quedé muy bien.", ""];
for (const [b, { servicios: lista, estrellas }] of Object.entries(RELLENO_CAL)) {
  estrellas.forEach((e, i) => {
    const sid = lista[i % lista.length];
    const u = ubicar(sid, diasSepOct, b);
    const id = (siguienteId += 1);
    const cliente = clientesRelleno[(id * 3) % clientesRelleno.length];
    citasGen.push(cita(id, cliente, b, sid, u.fecha, u.hora, "terminada"));
    pagosGen.push(pago(id, S[sid].precio, "pagado", `${sumarDias(u.fecha, -1)}T18:00`));
    calificacionesGen.push({ id: `r${id}`, citaId: id, clienteId: cliente, barberoId: b, estrellas: e, comentario: COMENTARIOS[i % COMENTARIOS.length], fecha: `${u.fecha}T20:00` });
  });
}

export const citas = [...citasFijas, ...citasGen];
export const pagos = [...pagosFijos, ...pagosGen];
export const calificaciones = [...calificacionesFijas, ...calificacionesGen];
