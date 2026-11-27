// Validación de formularios (RF-C03). Los mensajes son los del mockup.

export const MSG = {
  requerido: "Este dato es obligatorio.",
  nombre: "Escribe tu nombre.",
  correo: "Escribe un correo válido.",
  correoRepetido: "Ya hay una cuenta con este correo.",
  contrasena: "Mínimo 8 caracteres.",
  contrasenasDistintas: "Las contraseñas no coinciden.",
  duracion: "Pon más de 0 minutos.",
  precio: "El precio no puede ser negativo.",
  precioVacio: "Escribe un precio.",
  mensajeVacio: "Escribe tu mensaje.",
  fecha: "Escribe la fecha como dd/mm/aaaa.",
  hora: "Escribe la hora como hh:mm.",
  rango: "La hora final debe ser después de la inicial.",
  sucursal: "Elige una sucursal.",
  sucursalRepetida: "Ya hay una sucursal con ese nombre.",
};

export const vacio = (v) => v == null || String(v).trim() === "";
export const correoValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim());
export const horaValida = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || "").trim());
export const normalizarCorreo = (v) => String(v || "").trim().toLowerCase();

/** Convierte "$220", "220.50" o "220" a número; null si no es número. */
export function aNumero(v) {
  const limpio = String(v ?? "").replace(/[$,\s]/g, "");
  if (limpio === "" || !/^-?\d+(\.\d+)?$/.test(limpio)) return null;
  return Number(limpio);
}

export function validarRegistro({ nombre, correo, contrasena }, correoExiste) {
  const e = {};
  if (vacio(nombre)) e.nombre = MSG.nombre;
  if (!correoValido(correo)) e.correo = MSG.correo;
  else if (correoExiste?.(normalizarCorreo(correo))) e.correo = MSG.correoRepetido;
  if (String(contrasena || "").length < 8) e.contrasena = MSG.contrasena;
  return e;
}

export function validarPerfil({ nombre, correo }, correoExiste) {
  const e = {};
  if (vacio(nombre)) e.nombre = MSG.nombre;
  if (correo !== undefined) {
    if (!correoValido(correo)) e.correo = MSG.correo;
    else if (correoExiste?.(normalizarCorreo(correo))) e.correo = MSG.correoRepetido;
  }
  return e;
}

export function validarCambioContrasena({ actual, nueva, repetir }) {
  const e = {};
  if (vacio(actual)) e.actual = MSG.requerido;
  if (String(nueva || "").length < 8) e.nueva = MSG.contrasena;
  if (nueva !== repetir) e.repetir = MSG.contrasenasDistintas;
  return e;
}

export function validarServicio({ nombre, duracion, precio }) {
  const e = {};
  if (vacio(nombre)) e.nombre = MSG.requerido;
  const d = aNumero(duracion);
  if (d == null || d <= 0 || !Number.isInteger(d)) e.duracion = MSG.duracion;
  const p = aNumero(precio);
  if (p == null) e.precio = MSG.precioVacio;
  else if (p < 0) e.precio = MSG.precio;
  return e;
}

// La sucursal es opcional: un barbero sin sucursal existe, pero no aparece al agendar.
export function validarBarbero({ nombre, correo, especialidades }, correoExiste) {
  const e = {};
  if (vacio(nombre)) e.nombre = MSG.requerido;
  if (!correoValido(correo)) e.correo = MSG.correo;
  else if (correoExiste?.(normalizarCorreo(correo))) e.correo = MSG.correoRepetido;
  if (!especialidades || especialidades.length === 0) e.especialidades = "Elige al menos un servicio.";
  return e;
}

export function validarSucursal({ nombre, direccion, telefono }, nombreExiste) {
  const e = {};
  if (vacio(nombre)) e.nombre = MSG.requerido;
  else if (nombreExiste?.(String(nombre).trim().toLowerCase())) e.nombre = MSG.sucursalRepetida;
  if (vacio(direccion)) e.direccion = MSG.requerido;
  if (vacio(telefono)) e.telefono = MSG.requerido;
  return e;
}

export function validarCuenta({ nombre, correo, contrasena }, correoExiste) {
  const e = validarRegistro({ nombre, correo, contrasena }, correoExiste);
  if (e.nombre) e.nombre = MSG.requerido;
  return e;
}

export function validarBloqueo({ fecha, desde, hasta }) {
  const e = {};
  if (!fecha) e.fecha = MSG.fecha;
  if (!horaValida(desde)) e.desde = MSG.hora;
  if (!horaValida(hasta)) e.hasta = MSG.hora;
  if (!e.desde && !e.hasta && hasta <= desde) e.hasta = MSG.rango;
  return e;
}

/** Foto de ficha: JPEG o PNG de hasta 5 MiB (RNF-13). */
export const MSG_FOTO = "La foto debe ser JPEG o PNG de hasta 5 MiB.";
export function validarFoto({ tipo, bytes }, max = 5 * 1024 * 1024) {
  const t = String(tipo || "").toLowerCase();
  if (!["image/jpeg", "image/jpg", "image/png"].includes(t)) return MSG_FOTO;
  if (!bytes || bytes > max) return MSG_FOTO;
  return null;
}

export const sinErrores = (e) => Object.keys(e).length === 0;
