// Protección de rutas por rol (RF-C02, RF-M02). El servidor real repetirá estas reglas:
// ocultar botones o redirigir en el front no sustituye la validación del backend.

export const ROLES = { cliente: "cliente", barbero: "barbero", superadmin: "superadmin" };

const PUBLICAS_APP = ["/", "/registro", "/olvide"];
const PUBLICAS_ADMIN = ["/admin", "/admin/sin-acceso"];
const COMPARTIDAS_APP = ["/contrasena"]; // cliente y barbero

export function inicioDe(rol) {
  if (rol === ROLES.cliente) return "/inicio";
  if (rol === ROLES.barbero) return "/barbero/agenda";
  if (rol === ROLES.superadmin) return "/admin/inicio";
  return "/";
}

const normalizar = (ruta) => {
  const r = (ruta || "/").split("?")[0].replace(/\/+$/, "");
  return r === "" ? "/" : r;
};

/**
 * Devuelve la ruta a la que hay que mandar al usuario, o null si puede quedarse.
 * @param {string|null} rol rol de la sesión (null = sin sesión)
 * @param {string} ruta pathname actual
 */
export function redireccionPara(rol, rutaCruda) {
  const ruta = normalizar(rutaCruda);
  const esAdmin = ruta === "/admin" || ruta.startsWith("/admin/");
  const esBarbero = ruta === "/barbero" || ruta.startsWith("/barbero/");

  if (esAdmin) {
    if (PUBLICAS_ADMIN.includes(ruta)) {
      if (ruta === "/admin" && rol === ROLES.superadmin) return "/admin/inicio";
      return null;
    }
    if (!rol) return "/admin";
    if (rol !== ROLES.superadmin) return "/admin/sin-acceso";
    return null;
  }

  if (PUBLICAS_APP.includes(ruta)) return rol ? inicioDe(rol) : null;
  if (!rol) return "/";
  if (rol === ROLES.superadmin) return "/admin/inicio";
  if (COMPARTIDAS_APP.includes(ruta)) return null;
  if (esBarbero) return rol === ROLES.barbero ? null : inicioDe(rol);
  return rol === ROLES.cliente ? null : inicioDe(rol);
}

export const puedeEntrar = (rol, ruta) => redireccionPara(rol, ruta) === null;
