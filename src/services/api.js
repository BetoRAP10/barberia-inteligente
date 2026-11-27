// Única puerta de entrada a los datos. Hoy responde con los datos de prueba (src/mocks) y una
// pequeña demora; cuando exista el backend (Node + Express), se reemplaza el cuerpo de cada
// función por un fetch a la API REST sin tocar las pantallas.
// Cada función repite las reglas que hará cumplir el servidor: rol, propiedad, disponibilidad.
import { DEMORA_API, DEMORA_PAGO, PASO_HORAS, TAM_PAGINA } from "../config";
import { leer, escribir, reiniciarDemo } from "./db";
import { sesionActual, guardarSesion } from "./sesion";
import { ahora, hoy, ahoraISO, sumarDias, sumarMin, diaSemana, inicioSemana, fechaDe, rangoFechas } from "../lib/tiempo";
import { horasLibresVarios, sigueLibre, barberoPuede, citasQueChocan, proximosDiasAbiertos, ocupa } from "../logic/disponibilidad";
import { resultadoCobro, estadoCitaTrasPago } from "../logic/pagos";
import { MSG, normalizarCorreo, validarRegistro, validarPerfil, validarCambioContrasena, validarServicio, validarBarbero, validarCuenta, validarBloqueo, validarSucursal, sinErrores, aNumero, vacio } from "../logic/validaciones";
import { promedio } from "../lib/formato";

// ---------- Infraestructura ----------
export class ApiError extends Error {
  constructor(codigo, mensaje, extra = {}) {
    super(mensaje);
    this.codigo = codigo;
    Object.assign(this, extra);
  }
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const copia = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

// Simulación de «sin conexión» (RNF-15). En la web se activa con ?sinconexion=1;
// en el celular, arrancando con EXPO_PUBLIC_SIN_CONEXION=1.
let sinConexion =
  process.env.EXPO_PUBLIC_SIN_CONEXION === "1" ||
  (typeof window !== "undefined" && typeof window.location?.search === "string" && /[?&]sinconexion=1/.test(window.location.search));
export const setSinConexion = (v) => {
  sinConexion = !!v;
};
export const estaSinConexion = () => sinConexion;

async function llamada(rol, fn, demora = DEMORA_API) {
  await espera(demora);
  if (sinConexion) throw new ApiError("SIN_CONEXION", "No hay conexión con el servidor.");
  const s = sesionActual();
  if (rol) {
    const permitidos = [].concat(rol);
    if (!s || !permitidos.includes(s.rol)) throw new ApiError("NO_AUTORIZADO", "No tienes permiso para ver esto.");
  }
  return copia(fn(leer(), s));
}

const ahoraHM = () => ({ fecha: hoy(), hora: ahora().format("HH:mm") });
const porId = (lista, id) => lista.find((x) => x.id === id);
const pagoDe = (db, citaId) =>
  db.pagos
    .filter((p) => p.citaId === citaId)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .pop() || null;
const siguienteIdCita = (db) => db.citas.reduce((m, c) => Math.max(m, c.id), 1000) + 1;
const correoUsado = (db, correo, excepto) =>
  db.cuentas.some((u) => u.id !== excepto && (normalizarCorreo(u.correo) === correo || normalizarCorreo(u.alias) === correo)) ||
  db.clientes.some((c) => c.id !== excepto && normalizarCorreo(c.correo) === correo);

function vistaCita(db, c, { conImportes = true } = {}) {
  const pago = pagoDe(db, c.id);
  const v = {
    ...c,
    fin: sumarMin(c.hora, c.duracion),
    servicio: porId(db.servicios, c.servicioId),
    barbero: porId(db.barberos, c.barberoId),
    sucursal: porId(db.sucursales, c.sucursalId) || null,
    cliente: porId(db.clientes, c.clienteId),
    pago,
    estadoPago: pago?.estado ?? null,
    calificacion: db.calificaciones.find((r) => r.citaId === c.id) || null,
    ficha: db.fichas.find((f) => f.citaId === c.id) || null,
  };
  if (!conImportes) {
    // D-03: el barbero ve si está pagada, pero no importes, tarjetas ni fotos.
    delete v.precio;
    v.pago = pago ? { estado: pago.estado } : null;
    v.servicio = v.servicio && { ...v.servicio, precio: undefined };
    v.ficha = v.ficha && { ...v.ficha, foto: undefined };
  }
  return v;
}
const ordenCita = (a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`);
const esFutura = (c) => `${c.fecha}T${c.hora}` >= ahoraISO();

function paginar(lista, pagina = 1, tam = TAM_PAGINA) {
  const total = lista.length;
  const paginas = Math.max(1, Math.ceil(total / tam));
  const p = Math.min(Math.max(1, pagina), paginas);
  return { items: lista.slice((p - 1) * tam, p * tam), total, pagina: p, paginas, desde: total ? (p - 1) * tam + 1 : 0, hasta: Math.min(p * tam, total) };
}

// ---------- Sesión (RF-C01, RF-M01, RF-M02) ----------
export async function login(correo, contrasena, { canal = "app" } = {}) {
  await espera(DEMORA_API);
  if (sinConexion) throw new ApiError("SIN_CONEXION", "No hay conexión con el servidor.");
  const db = leer();
  const c = normalizarCorreo(correo);
  const cuenta = db.cuentas.find((u) => normalizarCorreo(u.correo) === c || normalizarCorreo(u.alias) === c);
  // Mismo mensaje si el correo no existe, la contraseña no coincide o la cuenta está inactiva.
  if (!cuenta || cuenta.contrasena !== contrasena || !cuenta.activo) throw new ApiError("CREDENCIALES", "Correo o contraseña incorrectos.");
  if (canal === "app" && cuenta.rol === "superadmin") throw new ApiError("SOLO_WEB", "Esta cuenta es del panel web de la barbería.");
  let nombre = cuenta.nombre;
  if (cuenta.rol === "cliente") nombre = porId(db.clientes, cuenta.refId)?.nombre;
  if (cuenta.rol === "barbero") nombre = porId(db.barberos, cuenta.refId)?.nombre;
  const sesion = { cuentaId: cuenta.id, rol: cuenta.rol, refId: cuenta.refId || null, nombre, desde: ahoraISO() };
  escribir((d) => {
    const u = porId(d.cuentas, cuenta.id);
    if (u) u.ultimoAcceso = ahoraISO();
  });
  await guardarSesion(sesion);
  return sesion;
}

export async function logout() {
  await guardarSesion(null);
}

export async function registrar({ nombre, correo, telefono, contrasena }) {
  await espera(DEMORA_API);
  if (sinConexion) throw new ApiError("SIN_CONEXION", "No hay conexión con el servidor.");
  const db = leer();
  const errores = validarRegistro({ nombre, correo, contrasena }, (c) => correoUsado(db, c));
  if (!sinErrores(errores)) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: errores });
  const id = `c${db.clientes.length + 1}-${Date.now() % 100000}`;
  escribir((d) => {
    d.clientes.push({ id, nombre: nombre.trim(), correo: normalizarCorreo(correo), telefono: telefono?.trim() || "", desde: hoy(), activo: true });
    // Siempre se registra como cliente: el rol lo decide el servidor (RN-01).
    d.cuentas.push({ id: `u-${id}`, rol: "cliente", correo: normalizarCorreo(correo), contrasena, refId: id, activo: true });
  });
  return login(correo, contrasena);
}

/** Olvidé mi contraseña: siempre responde igual, exista o no el correo. */
export async function recuperarContrasena(correo) {
  await espera(DEMORA_API);
  if (sinConexion) throw new ApiError("SIN_CONEXION", "No hay conexión con el servidor.");
  return { ok: true, correo: normalizarCorreo(correo) };
}

export const cambiarContrasena = (datos) =>
  llamada(["cliente", "barbero", "superadmin"], (db, s) => {
    const errores = validarCambioContrasena(datos);
    if (!sinErrores(errores)) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: errores });
    const cuenta = porId(db.cuentas, s.cuentaId);
    if (!cuenta || cuenta.contrasena !== datos.actual) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: { actual: "La contraseña actual no es correcta." } });
    escribir(() => {
      cuenta.contrasena = datos.nueva;
    });
    return { ok: true };
  });

// ---------- Sucursales ----------
const ordenSucursal = (a, b) => (a.orden ?? 99) - (b.orden ?? 99);
const sucursalActiva = (db, id) => !!porId(db.sucursales, id)?.activa;
/** Barberos activos de una sucursal (o de todas si no se indica). */
const barberosDe = (db, sucursalId) => db.barberos.filter((b) => b.activo && (!sucursalId || sucursalId === "todas" || b.sucursalId === sucursalId));
/** Filtro de citas por sucursal para el panel ("todas" o un id). */
const enSucursal = (sucursalId) => (c) => !sucursalId || sucursalId === "todas" || c?.sucursalId === sucursalId;

/**
 * Sucursales abiertas al público. Con `servicioId`, cuántos barberos de cada una lo hacen.
 * Para el cliente marca `ultima`: la sucursal de su cita más reciente (se preselecciona al agendar).
 */
export const getSucursales = ({ servicioId } = {}) =>
  llamada(null, (db, s) => {
    const servicio = servicioId && porId(db.servicios, servicioId);
    const ultima = s?.rol === "cliente" ? db.citas.filter((c) => c.clienteId === s.refId && c.estado !== "cancelada").sort(ordenCita).pop()?.sucursalId : null;
    return db.sucursales
      .filter((x) => x.activa)
      .sort(ordenSucursal)
      .map((x) => ({ ...x, ultima: x.id === ultima, barberos: barberosDe(db, x.id).filter((b) => !servicio || barberoPuede(b, servicio)).length }));
  });

// ---------- Catálogo y disponibilidad ----------
export const getServicios = ({ categoria } = {}) =>
  llamada("cliente", (db) =>
    db.servicios.filter((s) => s.activo && (!categoria || s.categoria === categoria)).sort((a, b) => a.ordenApp - b.ordenApp),
  );

export const getBarberos = ({ servicioId, sucursalId } = {}) =>
  llamada(["cliente", "superadmin"], (db) => {
    const servicio = servicioId && porId(db.servicios, servicioId);
    return barberosDe(db, sucursalId).filter((b) => !servicio || barberoPuede(b, servicio));
  });

/** Próximos días abiertos. `desdeManana` se usa al cambiar una cita. */
export const getDias = ({ cuantos = 5, desdeManana = false, sucursalId } = {}) =>
  llamada(null, (db) => {
    // Solo cuentan los horarios de los barberos de esa sucursal.
    const ids = new Set(barberosDe(db, sucursalId).map((b) => b.id));
    const horarios = Object.fromEntries(Object.entries(db.horarios).filter(([id]) => ids.has(id)));
    return proximosDiasAbiertos({ desde: desdeManana ? sumarDias(hoy(), 1) : hoy(), cuantos, horarios, sumarDias });
  });

function calcularHoras(db, { servicioId, barberoId, fecha, excluirCitaId, sucursalId }) {
  const servicio = porId(db.servicios, servicioId);
  if (!servicio) return [];
  if (sucursalId && !sucursalActiva(db, sucursalId)) return [];
  // «Cualquiera» = cualquier barbero de la sucursal elegida.
  const barberos = barberoId && barberoId !== "cualquiera" ? [porId(db.barberos, barberoId)].filter(Boolean) : barberosDe(db, sucursalId);
  const aptos = barberos.filter((b) => barberoPuede(b, servicio) && (!sucursalId || b.sucursalId === sucursalId));
  return horasLibresVarios({ barberos: aptos, fecha, duracion: servicio.duracion, horarios: db.horarios, citas: db.citas, bloqueos: db.bloqueos, ahora: ahoraHM(), paso: PASO_HORAS, excluirCitaId });
}

/** Solo horas libres donde cabe todo el servicio: [{ hora, barberos: [ids] }] */
export const getDisponibilidad = (params) => llamada(["cliente", "superadmin"], (db) => calcularHoras(db, params));

/** Primer día (desde hoy) con horas libres, para «Repetir mi último corte». */
export const getPrimerDiaLibre = ({ servicioId, barberoId, sucursalId, desde }) =>
  llamada("cliente", (db) => {
    let f = desde || hoy();
    for (let i = 0; i < 30; i += 1, f = sumarDias(f, 1)) {
      const horas = calcularHoras(db, { servicioId, barberoId, sucursalId, fecha: f });
      if (horas.length) return { fecha: f, horas };
    }
    return { fecha: null, horas: [] };
  });

// ---------- Citas del cliente ----------
function validarHorarioLibre(db, { servicio, barberoId, sucursalId, fecha, hora, excluirCitaId }) {
  let elegido = barberoId;
  if (!barberoId || barberoId === "cualquiera") {
    const op = calcularHoras(db, { servicioId: servicio.id, barberoId: "cualquiera", sucursalId, fecha, excluirCitaId }).find((h) => h.hora === hora);
    elegido = op?.barberos[0];
  } else {
    const b = porId(db.barberos, barberoId);
    // El barbero debe seguir en la sucursal de la cita (pudo cambiarse de sucursal).
    const libre = b && barberoPuede(b, servicio) && (!sucursalId || b.sucursalId === sucursalId) && sigueLibre({ fecha, hora, duracion: servicio.duracion, barberoId, horario: db.horarios[barberoId], citas: db.citas, bloqueos: db.bloqueos, ahora: ahoraHM(), excluirCitaId });
    if (!libre) elegido = null;
  }
  if (!elegido) throw new ApiError("HORA_OCUPADA", "Esa hora ya no está disponible. Elige otra.");
  return elegido;
}

/** Crea la cita (todavía sin apartar). Se aparta al iniciar el pago. Idempotente por `claveIdem`. */
export const crearCita = ({ servicioId, sucursalId, barberoId, fecha, hora, indicaciones = "", origen = null, fichaRefId = null, claveIdem, clienteId }) =>
  llamada(["cliente", "superadmin"], (db, s) => {
    if (claveIdem && db.idem[claveIdem]) return vistaCita(db, porId(db.citas, db.idem[claveIdem]));
    const servicio = porId(db.servicios, servicioId);
    if (!servicio || !servicio.activo) throw new ApiError("NO_DISPONIBLE", "Ese servicio ya no está disponible.");
    // Sin sucursal explícita se toma la del barbero elegido; con «Cualquiera» es obligatoria.
    const sucursal = sucursalId || (barberoId && barberoId !== "cualquiera" ? porId(db.barberos, barberoId)?.sucursalId : null);
    if (!sucursal) throw new ApiError("VALIDACION", MSG.sucursal);
    if (!sucursalActiva(db, sucursal)) throw new ApiError("NO_DISPONIBLE", "Esa sucursal ya no está disponible.");
    const elegido = validarHorarioLibre(db, { servicio, barberoId, sucursalId: sucursal, fecha, hora });
    const nueva = {
      id: siguienteIdCita(db),
      clienteId: s.rol === "cliente" ? s.refId : clienteId,
      sucursalId: sucursal,
      barberoId: elegido,
      servicioId,
      fecha,
      hora,
      duracion: servicio.duracion,
      precio: servicio.precio, // precio pactado (RN-07)
      indicaciones: indicaciones.trim(),
      estado: "sin_apartar",
      origen,
      fichaRefId,
      creada: ahoraISO(),
    };
    escribir((d) => {
      d.citas.push(nueva);
      if (claveIdem) d.idem[claveIdem] = nueva.id;
    });
    return vistaCita(leer(), nueva);
  });

function citaPropia(db, s, id) {
  const c = porId(db.citas, Number(id));
  if (!c || (s.rol === "cliente" && c.clienteId !== s.refId)) throw new ApiError("NO_ENCONTRADO", "No encontramos esa cita.");
  return c;
}

/**
 * Cobra la cita completa con Stripe (modo prueba). Primero la aparta (pago «En proceso»),
 * espera la confirmación y termina en «Pagado» o «Falló». Nunca cobra dos veces.
 */
export async function pagarCita(citaId, { marca, ultimos4 }) {
  const inicio = await llamada(["cliente", "superadmin"], (db, s) => {
    const c = citaPropia(db, s, citaId);
    const actual = pagoDe(db, c.id);
    if (actual?.estado === "pagado") return { listo: vistaCita(db, c) };
    if (actual?.estado === "en_proceso") throw new ApiError("EN_PROCESO", "Ya estamos procesando este pago.");
    if (c.estado === "cancelada" || c.estado === "terminada") throw new ApiError("NO_DISPONIBLE", "Esta cita ya no se puede pagar.");
    validarHorarioLibre(db, { servicio: porId(db.servicios, c.servicioId), barberoId: c.barberoId, sucursalId: c.sucursalId, fecha: c.fecha, hora: c.hora, excluirCitaId: c.id });
    const pago = { id: `p${c.id}-${Date.now()}`, citaId: c.id, monto: c.precio, estado: "en_proceso", marca, ultimos4, fecha: ahoraISO(), folio: null, refStripe: `pi_test_${Date.now().toString(36)}` };
    escribir((d) => {
      d.pagos.push(pago);
      porId(d.citas, c.id).estado = "por_confirmar";
    });
    return { pagoId: pago.id };
  });
  if (inicio.listo) return inicio.listo;
  await espera(DEMORA_PAGO);
  const resultado = resultadoCobro(ultimos4);
  return escribir((d) => {
    const pago = porId(d.pagos, inicio.pagoId);
    pago.estado = resultado;
    if (resultado === "pagado") pago.folio = `CP-2026-${String(d.pagos.filter((p) => p.folio).length + 100).padStart(5, "0")}`;
    const c = porId(d.citas, Number(citaId));
    c.estado = estadoCitaTrasPago(resultado);
    return copia(vistaCita(d, c));
  });
}

export const getCitas = () =>
  llamada("cliente", (db, s) => {
    const mias = db.citas.filter((c) => c.clienteId === s.refId).map((c) => vistaCita(db, c));
    return {
      proximas: mias.filter((c) => ["confirmada", "por_confirmar", "sin_apartar"].includes(c.estado) && esFutura({ fecha: c.fecha, hora: c.fin })).sort(ordenCita),
      pasadas: mias.filter((c) => !["confirmada", "por_confirmar", "sin_apartar"].includes(c.estado) || !esFutura({ fecha: c.fecha, hora: c.fin })).sort(ordenCita).reverse(),
    };
  });

export const getCita = (id) => llamada(["cliente", "superadmin"], (db, s) => vistaCita(db, citaPropia(db, s, id)));

/** Cambia día y hora. Si la nueva hora ya se ocupó, la cita se queda como estaba (RF-M08). */
export const cambiarCita = (id, { fecha, hora }) =>
  llamada(["cliente", "superadmin"], (db, s) => {
    const c = citaPropia(db, s, id);
    if (!["confirmada", "por_confirmar"].includes(c.estado)) throw new ApiError("NO_DISPONIBLE", "Esta cita ya no se puede cambiar.");
    // Cambiar solo mueve día y hora: la sucursal y el barbero se quedan igual.
    validarHorarioLibre(db, { servicio: porId(db.servicios, c.servicioId), barberoId: c.barberoId, sucursalId: c.sucursalId, fecha, hora, excluirCitaId: c.id });
    escribir(() => {
      c.fecha = fecha;
      c.hora = hora;
      c.porRevisar = false;
    });
    return vistaCita(leer(), c);
  });

/** Cancela sin reembolso automático (RF-M08, RN-05). */
export const cancelarCita = (id) =>
  llamada(["cliente", "superadmin"], (db, s) => {
    const c = citaPropia(db, s, id);
    if (["terminada", "cancelada"].includes(c.estado)) throw new ApiError("NO_DISPONIBLE", "Esta cita ya no se puede cancelar.");
    escribir(() => {
      c.estado = "cancelada";
      c.porRevisar = false;
    });
    return vistaCita(leer(), c);
  });

/** Una calificación por cita terminada, de 1 a 5 estrellas (RN-08). */
export const calificar = (citaId, { estrellas, comentario = "" }) =>
  llamada("cliente", (db, s) => {
    const c = citaPropia(db, s, citaId);
    if (c.estado !== "terminada") throw new ApiError("NO_DISPONIBLE", "Solo puedes calificar citas terminadas.");
    if (db.calificaciones.some((r) => r.citaId === c.id)) throw new ApiError("YA_CALIFICADA", "Ya calificaste esta cita.");
    if (!Number.isInteger(estrellas) || estrellas < 1 || estrellas > 5) throw new ApiError("VALIDACION", "Elige de 1 a 5 estrellas.");
    const r = { id: `r${c.id}`, citaId: c.id, clienteId: s.refId, barberoId: c.barberoId, estrellas, comentario: comentario.trim(), fecha: ahoraISO() };
    escribir((d) => d.calificaciones.push(r));
    return r;
  });

function ultimoCorteDe(db, clienteId) {
  const conFicha = db.citas
    .filter((c) => c.clienteId === clienteId && c.estado === "terminada" && db.fichas.some((f) => f.citaId === c.id))
    .sort(ordenCita)
    .pop();
  return conFicha ? vistaCita(db, conFicha) : null;
}

export const getHistorial = () =>
  llamada("cliente", (db, s) => {
    const ultimo = ultimoCorteDe(db, s.refId);
    const pasadas = db.citas
      .filter((c) => c.clienteId === s.refId && (c.estado === "terminada" || (c.estado === "cancelada" && !esFutura(c))) && c.id !== ultimo?.id)
      .map((c) => vistaCita(db, c))
      .sort(ordenCita)
      .reverse();
    return { ultimo, pasadas };
  });

/** Datos para «Repetir mi último corte»: ficha, precio actual y si el servicio/barbero siguen activos. */
export const getUltimoCorte = () =>
  llamada("cliente", (db, s) => {
    const ultimo = ultimoCorteDe(db, s.refId);
    if (!ultimo) return null;
    const servicio = porId(db.servicios, ultimo.servicioId);
    const barbero = porId(db.barberos, ultimo.barberoId);
    const nombreSuc = (id) => porId(db.sucursales, id)?.nombre;
    // Se repite con el mismo barbero donde atienda hoy; si cambió de sucursal, se avisa.
    const barberoActivo = barberoPuede(barbero, servicio) && sucursalActiva(db, barbero.sucursalId);
    const alternativas = db.barberos
      .filter((b) => barberoPuede(b, servicio) && sucursalActiva(db, b.sucursalId))
      .map((b) => ({ ...b, sucursal: nombreSuc(b.sucursalId) }))
      // Primero los de la sucursal donde fue la última vez.
      .sort((a, b) => Number(b.sucursalId === ultimo.sucursalId) - Number(a.sucursalId === ultimo.sucursalId));
    return {
      cita: ultimo,
      ficha: ultimo.ficha,
      servicio,
      barbero: { ...barbero, sucursal: nombreSuc(barbero.sucursalId) },
      sucursalAntes: ultimo.sucursal,
      cambioSucursal: barberoActivo && barbero.sucursalId !== ultimo.sucursalId,
      precioAntes: ultimo.precio,
      precioActual: servicio.precio,
      servicioActivo: servicio.activo,
      barberoActivo,
      alternativasBarbero: alternativas,
      alternativasServicio: db.servicios.filter((x) => x.activo && x.categoria === servicio.categoria),
    };
  });

export const getComprobantes = () =>
  llamada("cliente", (db, s) =>
    db.pagos
      .filter((p) => p.estado === "pagado" && porId(db.citas, p.citaId)?.clienteId === s.refId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .map((p) => ({ ...p, cita: vistaCita(db, porId(db.citas, p.citaId)) })),
  );

/** Comprobante de una cita; sin id, el del último pago confirmado. */
export const getComprobante = (citaId) =>
  llamada(["cliente", "superadmin"], (db, s) => {
    let cita;
    if (citaId) cita = citaPropia(db, s, citaId);
    else {
      const p = db.pagos.filter((x) => x.estado === "pagado" && porId(db.citas, x.citaId)?.clienteId === s.refId).sort((a, b) => a.fecha.localeCompare(b.fecha)).pop();
      cita = p && porId(db.citas, p.citaId);
    }
    if (!cita) return null;
    return vistaCita(db, cita);
  });

// ---------- Ficha y foto (RF-W12, RF-W13, RF-M13) ----------
function fichaPropia(db, s, fichaId) {
  const f = porId(db.fichas, fichaId);
  if (!f || (s.rol === "cliente" && f.clienteId !== s.refId)) throw new ApiError("NO_ENCONTRADO", "No encontramos esa ficha.");
  return f;
}

export const getFicha = (fichaId) =>
  llamada(["cliente", "superadmin"], (db, s) => {
    const f = fichaPropia(db, s, fichaId);
    return { ...f, cita: vistaCita(db, porId(db.citas, f.citaId)) };
  });

export const autorizarFoto = (fichaId, autorizada) =>
  llamada("cliente", (db, s) => {
    const f = fichaPropia(db, s, fichaId);
    escribir(() => {
      f.foto = autorizada ? { ...f.foto, autorizada: true, autorizadaEn: ahoraISO() } : { autorizada: false, autorizadaEn: null, uri: null };
    });
    return f;
  });

export const borrarFoto = (fichaId) =>
  llamada(["cliente", "superadmin"], (db, s) => {
    const f = fichaPropia(db, s, fichaId);
    escribir(() => {
      f.foto = { ...f.foto, uri: null, demo: false, borradaEn: ahoraISO() };
    });
    return f;
  });

export const subirFoto = (fichaId, { uri, tipo, bytes }) =>
  llamada(["cliente", "superadmin"], (db, s) => {
    const f = fichaPropia(db, s, fichaId);
    if (!f.foto?.autorizada) throw new ApiError("SIN_AUTORIZACION", "El cliente no ha autorizado la foto.");
    escribir(() => {
      f.foto = { ...f.foto, uri, tipo, bytes, demo: false, subidaEn: ahoraISO() };
    });
    return f;
  });

// ---------- Perfil del cliente ----------
export const getPerfil = () =>
  llamada("cliente", (db, s) => {
    const c = porId(db.clientes, s.refId);
    const cuenta = porId(db.cuentas, s.cuentaId);
    return { ...c, correoCuenta: cuenta?.correo };
  });

export const actualizarPerfil = ({ nombre, correo, telefono }) =>
  llamada("cliente", (db, s) => {
    const errores = validarPerfil({ nombre, correo }, (x) => correoUsado(db, x, s.refId) && normalizarCorreo(porId(db.clientes, s.refId).correo) !== x);
    if (!sinErrores(errores)) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: errores });
    escribir((d) => {
      const c = porId(d.clientes, s.refId);
      c.nombre = nombre.trim();
      c.correo = normalizarCorreo(correo);
      c.telefono = (telefono || "").trim();
    });
    guardarSesion({ ...s, nombre: nombre.trim() });
    return porId(leer().clientes, s.refId);
  });

// ---------- La barbería y buzón ----------
export const getBarberia = () => llamada(null, (db) => ({ ...db.barberia, sucursales: db.sucursales.filter((x) => x.activa).sort(ordenSucursal) }));

export const enviarMensaje = (texto) =>
  llamada("cliente", (db, s) => {
    if (vacio(texto)) throw new ApiError("VALIDACION", MSG.mensajeVacio);
    const m = { id: `m${Date.now()}`, clienteId: s.refId, texto: texto.trim(), fecha: ahoraISO(), leido: false };
    escribir((d) => d.mensajes.unshift(m));
    return m;
  });

// ---------- Barbero (RF-M17 a RF-M20) ----------
function itemsAgenda(db, barberoId, fecha) {
  const dia = db.horarios[barberoId]?.[diaSemana(fecha)];
  const items = db.citas
    .filter((c) => c.barberoId === barberoId && c.fecha === fecha && ocupa(c))
    .map((c) => ({ tipo: "cita", ...vistaCita(db, c, { conImportes: false }) }));
  if (dia?.descanso) items.push({ tipo: "bloqueo", id: `d-${fecha}`, hora: dia.descanso[0], fin: dia.descanso[1], motivo: "Comida" });
  db.bloqueos.filter((b) => b.barberoId === barberoId && b.fecha === fecha).forEach((b) => items.push({ tipo: "bloqueo", id: b.id, hora: b.desde, fin: b.hasta, motivo: b.motivo }));
  return items.sort((a, b) => a.hora.localeCompare(b.hora));
}

export const getAgendaBarbero = (fecha) =>
  llamada("barbero", (db, s) => {
    const items = itemsAgenda(db, s.refId, fecha);
    const pendientes = items.filter((i) => i.tipo === "cita" && ["confirmada", "por_confirmar"].includes(i.estado));
    const siguiente = fecha === hoy() ? pendientes.find((i) => i.fin > ahora().format("HH:mm")) : pendientes[0];
    const barbero = porId(db.barberos, s.refId);
    return { fecha, items, siguiente: siguiente || null, barbero, sucursal: porId(db.sucursales, barbero?.sucursalId) || null };
  });

export const marcarTerminada = (citaId) =>
  llamada(["barbero", "superadmin"], (db, s) => {
    const c = porId(db.citas, Number(citaId));
    if (!c || (s.rol === "barbero" && c.barberoId !== s.refId)) throw new ApiError("NO_ENCONTRADO", "No encontramos esa cita.");
    if (c.estado !== "confirmada") throw new ApiError("NO_DISPONIBLE", "Solo se terminan citas confirmadas y pagadas.");
    escribir(() => {
      c.estado = "terminada";
    });
    return vistaCita(leer(), c, { conImportes: s.rol !== "barbero" });
  });

export const getPanelBarbero = () =>
  llamada("barbero", (db, s) => {
    const lunes = inicioSemana(hoy());
    const domingo = sumarDias(lunes, 6);
    const mias = db.citas.filter((c) => c.barberoId === s.refId);
    const deHoy = mias.filter((c) => c.fecha === hoy() && ocupa(c)).sort(ordenCita);
    const siguiente = deHoy.find((c) => ["confirmada", "por_confirmar"].includes(c.estado) && sumarMin(c.hora, c.duracion) > ahora().format("HH:mm"));
    const califs = db.calificaciones.filter((r) => r.barberoId === s.refId).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const barbero = porId(db.barberos, s.refId);
    return {
      barbero,
      sucursal: porId(db.sucursales, barbero?.sucursalId) || null,
      citasHoy: deHoy.length,
      siguiente: siguiente ? { hora: siguiente.hora, cliente: porId(db.clientes, siguiente.clienteId)?.nombre } : null,
      cortesSemana: mias.filter((c) => c.fecha >= lunes && c.fecha <= domingo && ocupa(c)).length,
      promedio: promedio(califs.map((r) => r.estrellas)),
      ultimo: califs[0] || null,
    };
  });

export const getPerfilBarbero = () =>
  llamada("barbero", (db, s) => {
    const b = porId(db.barberos, s.refId);
    // La sucursal la asigna el superadmin; el barbero solo la ve.
    return { ...b, sucursal: porId(db.sucursales, b?.sucursalId) || null };
  });

export const actualizarPerfilBarbero = ({ nombre, telefono, presentacion }) =>
  llamada("barbero", (db, s) => {
    if (vacio(nombre)) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: { nombre: MSG.nombre } });
    escribir((d) => {
      const b = porId(d.barberos, s.refId);
      // El barbero no puede cambiar su rol, servicios ni horario (RF-M17).
      b.nombre = nombre.trim();
      b.telefono = (telefono || "").trim();
      b.presentacion = (presentacion || "").trim();
    });
    guardarSesion({ ...s, nombre: nombre.trim() });
    return porId(leer().barberos, s.refId);
  });

// ---------- Superadmin (solo web) ----------
const ADMIN = "superadmin";

function rangoPeriodo(periodo) {
  const h = hoy();
  if (periodo === "hoy") return [h, h];
  if (periodo === "semana") return [inicioSemana(h), h];
  return [`${h.slice(0, 8)}01`, h];
}

export const getResumen = ({ periodo = "mes", sucursalId = "todas" } = {}) =>
  llamada(ADMIN, (db) => {
    const [desde, hasta] = rangoPeriodo(periodo);
    const deSuc = enSucursal(sucursalId);
    const citas = db.citas.filter(deSuc);
    const citasHoy = citas.filter((c) => c.fecha === hoy() && c.estado !== "cancelada").sort(ordenCita).map((c) => vistaCita(db, c));
    const pagados = db.pagos.filter((p) => p.estado === "pagado" && fechaDe(p.fecha) >= desde && fechaDe(p.fecha) <= hasta && deSuc(porId(db.citas, p.citaId)));
    const conteo = {};
    citas.filter((c) => c.fecha >= desde && c.fecha <= hasta && c.estado !== "cancelada").forEach((c) => {
      conteo[c.servicioId] = (conteo[c.servicioId] || 0) + 1;
    });
    const top = Object.entries(conteo).sort((a, b) => b[1] - a[1])[0];
    const choques = citas.filter((c) => c.porRevisar && ["confirmada", "por_confirmar"].includes(c.estado));
    const fallidos = citas.filter((c) => c.estado === "sin_apartar" && pagoDe(db, c.id)?.estado === "fallo" && esFutura(c)).map((c) => vistaCita(db, c));
    const sinLeer = db.mensajes.filter((m) => !m.leido).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const bloqueoChoque = choques.length ? db.bloqueos.find((b) => citasQueChocan({ ...b, citas: choques }).length) : null;
    return {
      periodo,
      citasHoy,
      cobrado: pagados.reduce((a, p) => a + p.monto, 0),
      masPedido: top ? porId(db.servicios, top[0])?.nombre : null,
      promedio: promedio(db.calificaciones.filter((r) => deSuc(porId(db.citas, r.citaId))).map((r) => r.estrellas)),
      // Comparativo por sucursal (se muestra con «Todas las sucursales»).
      porSucursal: db.sucursales
        .filter((x) => x.activa)
        .sort(ordenSucursal)
        .map((x) => ({
          sucursal: x,
          citasHoy: db.citas.filter((c) => c.sucursalId === x.id && c.fecha === hoy() && c.estado !== "cancelada").length,
          cobrado: db.pagos.filter((p) => p.estado === "pagado" && fechaDe(p.fecha) >= desde && fechaDe(p.fecha) <= hasta && porId(db.citas, p.citaId)?.sucursalId === x.id).reduce((a, p) => a + p.monto, 0),
          barberos: barberosDe(db, x.id).length,
        })),
      pendientes: {
        choques: choques.length ? { cuantas: choques.length, bloqueo: bloqueoChoque, barbero: bloqueoChoque && porId(db.barberos, bloqueoChoque.barberoId) } : null,
        fallidos,
        sinLeer: sinLeer.length,
        ultimoMensaje: sinLeer[0] || null,
      },
    };
  });

/** Agenda del superadmin. vista: "dia" | "semana" | "lista". */
export const getAgendaAdmin = ({ fecha = hoy(), vista = "dia", sucursalId = "todas", barberoId = "todos", clienteId = "todos", estado = "activas", estadoPago = "todos", pagina = 1 } = {}) =>
  llamada(ADMIN, (db) => {
    const deSuc = enSucursal(sucursalId);
    const filtra = (c) =>
      deSuc(c) &&
      (barberoId === "todos" || c.barberoId === barberoId) &&
      (clienteId === "todos" || c.clienteId === clienteId) &&
      (estado === "todas" ? true : estado === "activas" ? c.estado !== "cancelada" : c.estado === estado) &&
      (estadoPago === "todos" || (pagoDe(db, c.id)?.estado ?? "sin_pago") === estadoPago);
    const barberos = barberosDe(db, sucursalId).filter((b) => barberoId === "todos" || b.id === barberoId);
    const base = { fecha, vista, barberos, barberosSucursal: barberosDe(db, sucursalId), clientes: db.clientes.filter((c) => db.citas.some((x) => x.clienteId === c.id && x.fecha >= sumarDias(hoy(), -30))) };
    if (vista === "dia") {
      return {
        ...base,
        columnas: barberos.map((b) => {
          const dia = db.horarios[b.id][diaSemana(fecha)];
          const bloqueos = db.bloqueos.filter((x) => x.barberoId === b.id && x.fecha === fecha).map((x) => ({ id: x.id, hora: x.desde, fin: x.hasta, motivo: x.motivo }));
          if (dia?.descanso) bloqueos.push({ id: `d-${b.id}`, hora: dia.descanso[0], fin: dia.descanso[1], motivo: "Comida" });
          return {
            barbero: b,
            // Con «Todas las sucursales» cada columna dice de qué sucursal es.
            sucursal: sucursalId === "todas" ? porId(db.sucursales, b.sucursalId)?.nombre : null,
            abre: !!dia?.abre,
            citas: db.citas.filter((c) => c.barberoId === b.id && c.fecha === fecha && filtra(c)).map((c) => vistaCita(db, c)).sort(ordenCita),
            bloqueos,
          };
        }),
      };
    }
    if (vista === "semana") {
      const lunes = inicioSemana(fecha);
      return {
        ...base,
        dias: rangoFechas(lunes, sumarDias(lunes, 6)).map((f) => ({
          fecha: f,
          citas: db.citas.filter((c) => c.fecha === f && barberos.some((b) => b.id === c.barberoId) && filtra(c)).map((c) => vistaCita(db, c)).sort(ordenCita),
        })),
      };
    }
    const lista = db.citas.filter((c) => c.fecha >= fecha && filtra(c)).sort(ordenCita).map((c) => vistaCita(db, c));
    return { ...base, ...paginar(lista, pagina, 8) };
  });

export const getCitaAdmin = (id) => llamada(ADMIN, (db) => vistaCita(db, porId(db.citas, Number(id))));

export const getClientesBusqueda = (texto) =>
  llamada(ADMIN, (db) => {
    const t = normalizarCorreo(texto);
    return db.clientes.filter((c) => c.activo && (!t || c.nombre.toLowerCase().includes(t) || c.correo.includes(t))).slice(0, 8);
  });

/** Nueva cita desde el panel: el cliente paga desde su app; la cita queda sin apartar hasta el pago. */
export const crearCitaAdmin = (datos) => crearCita(datos);
export const cambiarCitaAdmin = (id, datos) => cambiarCita(id, datos);
export const cancelarCitaAdmin = (id) => cancelarCita(id);

// Horarios y bloqueos (RF-W05)
export const getHorarios = (barberoId) =>
  llamada(ADMIN, (db) => ({
    barberos: db.barberos.map((b) => ({ ...b, sucursal: porId(db.sucursales, b.sucursalId)?.nombre })),
    semana: db.horarios[barberoId],
    bloqueos: db.bloqueos.filter((b) => b.barberoId === barberoId && b.fecha >= hoy()).sort((a, b) => `${a.fecha}${a.desde}`.localeCompare(`${b.fecha}${b.desde}`)),
  }));

export const guardarHorario = (barberoId, semana) =>
  llamada(ADMIN, (db) => {
    for (const d of Object.values(semana)) {
      if (d.abre && (!d.entra || !d.sale || d.sale <= d.entra)) throw new ApiError("VALIDACION", "Revisa las horas: la salida debe ser después de la entrada.");
    }
    escribir((d) => {
      d.horarios[barberoId] = semana;
    });
    // Citas futuras que ya no caben: se avisan, no se borran.
    const fuera = db.citas.filter((c) => c.barberoId === barberoId && esFutura(c) && ["confirmada", "por_confirmar"].includes(c.estado) && !semana[diaSemana(c.fecha)]?.abre);
    return { afectadas: fuera.length };
  });

export const previsualizarBloqueo = ({ barberoId, fecha, desde, hasta }) =>
  llamada(ADMIN, (db) => citasQueChocan({ barberoId, fecha, desde, hasta, citas: db.citas }).map((c) => vistaCita(db, c)));

export const crearBloqueo = ({ barberoId, fecha, desde, hasta, motivo }) =>
  llamada(ADMIN, (db) => {
    const errores = validarBloqueo({ fecha, desde, hasta });
    if (!sinErrores(errores)) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: errores });
    const choques = citasQueChocan({ barberoId, fecha, desde, hasta, citas: db.citas });
    const b = { id: `bl${Date.now()}`, barberoId, fecha, desde, hasta, motivo: (motivo || "").trim() || "Bloqueo" };
    escribir((d) => {
      d.bloqueos.push(b);
      choques.forEach((c) => {
        porId(d.citas, c.id).porRevisar = true;
      });
    });
    return { bloqueo: b, choques: choques.length };
  });

export const borrarBloqueo = (id) =>
  llamada(ADMIN, () => {
    escribir((d) => {
      d.bloqueos = d.bloqueos.filter((b) => b.id !== id);
    });
    return { ok: true };
  });

// Servicios (RF-W04)
export const getServiciosAdmin = () => llamada(ADMIN, (db) => db.servicios);

export const guardarServicio = (datos) =>
  llamada(ADMIN, (db) => {
    const errores = validarServicio(datos);
    if (!sinErrores(errores)) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: errores });
    const valores = { nombre: datos.nombre.trim(), descripcion: (datos.descripcion || "").trim(), duracion: aNumero(datos.duracion), precio: aNumero(datos.precio), activo: !!datos.activo, categoria: datos.categoria, icono: datos.icono || "tijeras", especialidad: datos.especialidad || (datos.categoria === "cortes" ? "cortes" : datos.categoria) };
    return escribir((d) => {
      if (datos.id) {
        const s = porId(d.servicios, datos.id);
        // Cambiar el precio no altera citas ya agendadas: cada cita guarda su precio (RN-07).
        Object.assign(s, valores);
        return copia(s);
      }
      const nuevo = { id: `s${Date.now()}`, ordenApp: 99, resumen: valores.descripcion.replace(/\.$/, "").toLowerCase(), ...valores };
      d.servicios.push(nuevo);
      return copia(nuevo);
    });
  });

// Barberos (RF-W03)
export const getBarberosAdmin = () =>
  llamada(ADMIN, (db) => {
    const lunes = inicioSemana(hoy());
    return db.barberos.map((b) => {
      const cal = db.calificaciones.filter((r) => r.barberoId === b.id).map((r) => r.estrellas);
      return {
        ...b,
        sucursal: porId(db.sucursales, b.sucursalId)?.nombre || null,
        promedio: promedio(cal),
        citasSemana: db.citas.filter((c) => c.barberoId === b.id && c.fecha >= lunes && c.fecha <= sumarDias(lunes, 6) && ocupa(c)).length,
        citasFuturas: db.citas.filter((c) => c.barberoId === b.id && esFutura(c) && ["confirmada", "por_confirmar"].includes(c.estado)).length,
      };
    });
  });

/**
 * ¿Se puede poner a este barbero en `destinoId` (o dejarlo sin sucursal con null)?
 * Devuelve el motivo si no se puede. No se mueve a quien tiene citas próximas: el cliente las agendó en su sucursal.
 */
function problemaAlMover(db, barbero, destinoId, recibeCitas = true, nueva = null) {
  // `nueva`: sucursal que se está creando (todavía no existe en la base).
  const destino = nueva || (destinoId ? porId(db.sucursales, destinoId) : null);
  if (destinoId && !destino) return MSG.sucursal;
  if (destino && !destino.activa && recibeCitas) return `${destino.nombre} está cerrada. Elige una sucursal abierta.`;
  if (!barbero || (barbero.sucursalId || null) === (destinoId || null)) return null;
  const pendientes = db.citas.filter((c) => c.barberoId === barbero.id && esFutura(c) && ["confirmada", "por_confirmar", "sin_apartar"].includes(c.estado));
  if (!pendientes.length) return null;
  const origen = porId(db.sucursales, barbero.sucursalId)?.nombre || "su sucursal";
  const cuantas = `${pendientes.length} ${pendientes.length === 1 ? "cita próxima" : "citas próximas"}`;
  const accion = destino ? `moverlo a ${destino.nombre}` : `quitarlo de ${origen}`;
  return `${barbero.corto} tiene ${cuantas} en ${origen}. Cancélalas o espera a que pasen antes de ${accion}.`;
}

/** Pone a un barbero en una sucursal (o lo quita con null: deja de aparecer al agendar). Solo superadmin. */
export const asignarBarberoSucursal = (barberoId, sucursalId) =>
  llamada(ADMIN, (db) => {
    const b = porId(db.barberos, barberoId);
    if (!b) throw new ApiError("NO_ENCONTRADO", "No encontramos a ese barbero.");
    const problema = problemaAlMover(db, b, sucursalId || null);
    if (problema) throw new ApiError("NO_SE_PUEDE_MOVER", problema);
    return escribir((d) => {
      const x = porId(d.barberos, barberoId);
      x.sucursalId = sucursalId || null;
      return copia({ ...x, sucursal: porId(d.sucursales, x.sucursalId)?.nombre || null });
    });
  });

export const guardarBarbero = (datos) =>
  llamada(ADMIN, (db) => {
    const cuenta = datos.id ? db.cuentas.find((u) => u.refId === datos.id) : null;
    const errores = validarBarbero(datos, (c) => correoUsado(db, c, cuenta?.id) && (!datos.id || normalizarCorreo(porId(db.barberos, datos.id)?.correo) !== c));
    if (!sinErrores(errores)) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: errores });
    const sucursalId = datos.sucursalId || null;
    const actual = datos.id && porId(db.barberos, datos.id);
    const problema = problemaAlMover(db, actual, sucursalId, datos.activo !== false);
    if (problema) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: { sucursalId: problema } });
    return escribir((d) => {
      if (datos.id) {
        const b = porId(d.barberos, datos.id);
        Object.assign(b, { nombre: datos.nombre.trim(), correo: normalizarCorreo(datos.correo), especialidades: datos.especialidades, sucursalId, activo: !!datos.activo, corto: datos.nombre.trim().split(" ")[0] });
        const u = d.cuentas.find((x) => x.refId === b.id);
        if (u) Object.assign(u, { correo: b.correo, activo: b.activo });
        return copia(b);
      }
      const id = `b${Date.now()}`;
      const b = { id, nombre: datos.nombre.trim(), corto: datos.nombre.trim().split(" ")[0], correo: normalizarCorreo(datos.correo), telefono: "", presentacion: "", especialidades: datos.especialidades, sucursalId, activo: true };
      d.barberos.push(b);
      d.horarios[id] = JSON.parse(JSON.stringify(d.horarios.b1));
      d.cuentas.push({ id: `u-${id}`, rol: "barbero", correo: b.correo, contrasena: datos.contrasena || "demo1234", refId: id, activo: true });
      return copia(b);
    });
  });

// Clientes (RF-W02)
export const getClientes = ({ buscar = "", pagina = 1 } = {}) =>
  llamada(ADMIN, (db) => {
    const t = buscar.trim().toLowerCase();
    const lista = db.clientes
      .filter((c) => !t || c.nombre.toLowerCase().includes(t) || c.correo.toLowerCase().includes(t))
      .map((c) => {
        const suyas = db.citas.filter((x) => x.clienteId === c.id);
        const visitas = suyas.filter((x) => x.estado !== "cancelada" && x.fecha <= hoy()).sort(ordenCita);
        return { ...c, citas: suyas.length, ultimaVisita: visitas.length ? visitas[visitas.length - 1].fecha : null };
      });
    return { ...paginar(lista, pagina), totalRegistrados: db.clientes.length };
  });

export const guardarCliente = ({ id, telefono, activo }) =>
  llamada(ADMIN, () =>
    escribir((d) => {
      const c = porId(d.clientes, id);
      c.telefono = (telefono || "").trim();
      c.activo = !!activo;
      // Quitar el acceso no borra sus citas, pagos ni fichas (RN-11).
      const u = d.cuentas.find((x) => x.refId === id);
      if (u) u.activo = !!activo;
      return copia(c);
    }),
  );

// Fichas (RF-W12, RF-W13)
export const getFichasCliente = (clienteId) =>
  llamada(ADMIN, (db) => {
    const cliente = porId(db.clientes, clienteId);
    if (!cliente) throw new ApiError("NO_ENCONTRADO", "No encontramos ese cliente.");
    const visitas = db.citas.filter((c) => c.clienteId === clienteId).map((c) => vistaCita(db, c)).sort(ordenCita).reverse();
    const cal = db.calificaciones.filter((r) => r.clienteId === clienteId).map((r) => r.estrellas);
    return { cliente, visitas, promedio: promedio(cal) };
  });

export const guardarFicha = ({ id, citaId, notas, preferencias }) =>
  llamada(ADMIN, (db, s) =>
    escribir((d) => {
      if (id) {
        const f = porId(d.fichas, id);
        f.notas = notas.trim();
        f.preferencias = preferencias;
        f.resumen = f.resumen || notas.trim();
        return copia(f);
      }
      const c = porId(d.citas, Number(citaId));
      if (!c || c.estado !== "terminada") throw new ApiError("NO_DISPONIBLE", "La ficha se registra al terminar la cita.");
      const cuenta = porId(db.cuentas, s.cuentaId);
      const f = { id: `f${c.id}`, citaId: c.id, clienteId: c.clienteId, notas: notas.trim(), resumen: notas.trim(), preferencias, foto: { autorizada: false, autorizadaEn: null, uri: null }, autor: cuenta?.nombre || "Superadmin", fecha: ahoraISO() };
      d.fichas.push(f);
      return copia(f);
    }),
  );

// Pagos (RF-W08, RF-W10)
export const getPagos = ({ pagina = 1, periodo = "mes", sucursalId = "todas" } = {}) =>
  llamada(ADMIN, (db) => {
    const [desde, hasta] = rangoPeriodo(periodo);
    const deSuc = enSucursal(sucursalId);
    const delPeriodo = db.pagos.filter((p) => fechaDe(p.fecha) >= desde && fechaDe(p.fecha) <= hasta && deSuc(porId(db.citas, p.citaId))).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const pagados = delPeriodo.filter((p) => p.estado === "pagado");
    const total = pagados.reduce((a, p) => a + p.monto, 0);
    const porServicio = {};
    pagados.forEach((p) => {
      const sid = porId(db.citas, p.citaId)?.servicioId;
      porServicio[sid] ||= { servicio: porId(db.servicios, sid)?.nombre, cantidad: 0, total: 0 };
      porServicio[sid].cantidad += 1;
      porServicio[sid].total += p.monto;
    });
    const composicion = Object.values(porServicio).sort((a, b) => b.total - a.total);
    const filas = delPeriodo.map((p) => {
      const c = porId(db.citas, p.citaId);
      return { ...p, cliente: porId(db.clientes, c?.clienteId)?.nombre, servicio: porId(db.servicios, c?.servicioId)?.nombre, sucursal: porId(db.sucursales, c?.sucursalId)?.nombre };
    });
    return {
      periodoDesde: desde,
      periodoHasta: hasta,
      totalCobrado: total,
      cantidadPagados: pagados.length,
      ticket: pagados.length ? total / pagados.length : 0,
      enProceso: delPeriodo.filter((p) => p.estado === "en_proceso").length,
      fallidos: delPeriodo.filter((p) => p.estado === "fallo").length,
      composicion,
      ...paginar(filas, pagina, 6),
    };
  });

// Calificaciones (RF-W11)
export const getCalificaciones = ({ barberoId = "todos", sucursalId = "todas", pagina = 1 } = {}) =>
  llamada(ADMIN, (db) => {
    const deSuc = enSucursal(sucursalId);
    const lista = db.calificaciones.filter((r) => (barberoId === "todos" || r.barberoId === barberoId) && deSuc(porId(db.citas, r.citaId))).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const sinCalificar = db.citas.filter((c) => c.estado === "terminada" && deSuc(c) && !db.calificaciones.some((r) => r.citaId === c.id) && c.fecha >= sumarDias(hoy(), -30) && (barberoId === "todos" || c.barberoId === barberoId)).length;
    const barberos = barberosDe(db, sucursalId);
    return {
      promedio: promedio(lista.map((r) => r.estrellas)),
      total: lista.length,
      sinCalificar,
      porBarbero: barberos.map((b) => ({ barbero: b, promedio: promedio(db.calificaciones.filter((r) => r.barberoId === b.id).map((r) => r.estrellas)) })),
      barberos,
      ...paginar(
        lista.map((r) => {
          const c = porId(db.citas, r.citaId);
          return { ...r, cliente: porId(db.clientes, r.clienteId), servicio: porId(db.servicios, c?.servicioId), barbero: porId(db.barberos, r.barberoId), sucursal: porId(db.sucursales, c?.sucursalId)?.nombre, fechaCita: c?.fecha };
        }),
        pagina,
        4,
      ),
    };
  });

// Buzón (RF-W15)
export const getMensajes = ({ filtro = "sin_leer" } = {}) =>
  llamada(ADMIN, (db) => ({
    sinLeer: db.mensajes.filter((m) => !m.leido).length,
    items: db.mensajes
      .filter((m) => filtro === "todos" || !m.leido)
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .map((m) => ({ ...m, cliente: porId(db.clientes, m.clienteId) })),
  }));

export const marcarLeido = (id, leido = true) =>
  llamada(ADMIN, () =>
    escribir((d) => {
      const m = porId(d.mensajes, id);
      m.leido = leido;
      return copia(m);
    }),
  );

export const guardarBarberia = ({ quienesSomos, correo }) =>
  llamada(ADMIN, () =>
    escribir((d) => {
      d.barberia = { ...d.barberia, quienesSomos: (quienesSomos || "").trim(), correo: (correo || "").trim() };
      return copia(d.barberia);
    }),
  );

// Sucursales (cambio de alcance: la barbería tiene varias sucursales)
const pendientesDe = (db, sucursalId) => db.citas.filter((c) => c.sucursalId === sucursalId && esFutura(c) && ["confirmada", "por_confirmar", "sin_apartar"].includes(c.estado));

export const getSucursalesAdmin = () =>
  llamada(ADMIN, (db) => {
    const lunes = inicioSemana(hoy());
    return [...db.sucursales].sort(ordenSucursal).map((x) => ({
      ...x,
      barberos: db.barberos.filter((b) => b.sucursalId === x.id && b.activo).map((b) => ({ id: b.id, nombre: b.nombre, corto: b.corto })),
      citasProximas: pendientesDe(db, x.id).length,
      citasSemana: db.citas.filter((c) => c.sucursalId === x.id && c.fecha >= lunes && c.fecha <= sumarDias(lunes, 6) && ocupa(c)).length,
    }));
  });

export const guardarSucursal = (datos) =>
  llamada(ADMIN, (db) => {
    const errores = validarSucursal(datos, (n) => db.sucursales.some((x) => x.id !== datos.id && x.nombre.trim().toLowerCase() === n));
    if (!sinErrores(errores)) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: errores });
    const actual = datos.id && porId(db.sucursales, datos.id);
    const activa = datos.activa ?? true;
    if (actual?.activa && !activa) {
      // Para cerrar una sucursal: que no queden barberos activos ni citas próximas, y que quede otra abierta.
      if (db.sucursales.filter((x) => x.activa).length <= 1) throw new ApiError("ULTIMA_SUCURSAL", "Debe quedar al menos una sucursal activa.");
      const barberos = db.barberos.filter((b) => b.sucursalId === actual.id && b.activo).length;
      const citas = pendientesDe(db, actual.id).length;
      if (barberos || citas) {
        const partes = [barberos && `${barberos} ${barberos === 1 ? "barbero activo" : "barberos activos"}`, citas && `${citas} ${citas === 1 ? "cita próxima" : "citas próximas"}`].filter(Boolean).join(" y ");
        throw new ApiError("SUCURSAL_OCUPADA", `${actual.nombre} todavía tiene ${partes}. Mueve a los barberos y atiende o cancela esas citas antes de cerrarla.`);
      }
    }
    const valores = {
      nombre: datos.nombre.trim(),
      direccion: datos.direccion.trim(),
      telefono: datos.telefono.trim(),
      ubicacion: (datos.ubicacion || "").trim(),
      horarioTexto: (datos.horarioTexto || "").trim(),
      activa,
    };
    // Al crearla se pueden elegir los barberos que atenderán ahí (se mueven de su sucursal actual).
    const ids = actual ? [] : [...new Set(datos.barberos || [])];
    const nuevaId = `su${Date.now()}`;
    const motivos = ids.map((id) => problemaAlMover(db, porId(db.barberos, id), nuevaId, true, { ...valores, id: nuevaId })).filter(Boolean);
    if (motivos.length) throw new ApiError("NO_SE_PUEDE_MOVER", motivos.join(" "));
    return escribir((d) => {
      if (actual) {
        const x = porId(d.sucursales, actual.id);
        Object.assign(x, valores);
        return copia(x);
      }
      const nueva = { id: nuevaId, orden: d.sucursales.reduce((m, x) => Math.max(m, x.orden ?? 0), 0) + 1, ...valores };
      d.sucursales.push(nueva);
      ids.forEach((id) => {
        const b = porId(d.barberos, id);
        if (b) b.sucursalId = nuevaId;
      });
      return copia(nueva);
    });
  });

// Cuentas admin (RF-W01, D-07)
export const getCuentas = () => llamada(ADMIN, (db) => db.cuentas.filter((u) => u.rol === ADMIN).map(({ contrasena, ...u }) => u));

export const crearCuenta = ({ nombre, correo, contrasena }) =>
  llamada(ADMIN, (db) => {
    const errores = validarCuenta({ nombre, correo, contrasena }, (c) => correoUsado(db, c));
    if (!sinErrores(errores)) throw new ApiError("VALIDACION", "Revisa los datos.", { campos: errores });
    const u = { id: `u-a${Date.now()}`, rol: ADMIN, nombre: nombre.trim(), correo: normalizarCorreo(correo), contrasena, ultimoAcceso: null, activo: true };
    escribir((d) => d.cuentas.push(u));
    const { contrasena: _c, ...sinClave } = u;
    return sinClave;
  });

export const cambiarEstadoCuenta = (id, activo) =>
  llamada(ADMIN, (db, s) => {
    const activos = db.cuentas.filter((u) => u.rol === ADMIN && u.activo);
    if (!activo && activos.length <= 1) throw new ApiError("ULTIMO_ADMIN", "No puedes desactivar al último superadmin activo.");
    if (!activo && id === s.cuentaId) throw new ApiError("VALIDACION", "No puedes desactivar tu propia cuenta.");
    escribir((d) => {
      porId(d.cuentas, id).activo = !!activo;
    });
    return { ok: true };
  });

export { reiniciarDemo };
