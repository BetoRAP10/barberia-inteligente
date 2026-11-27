// Sucursal que el superadmin está viendo en el panel ("todas" o un id).
// Se recuerda en este navegador para no tener que elegirla en cada página.
import { useSyncExternalStore } from "react";

const CLAVE = "bi.admin.sucursal";
const oyentes = new Set();

let actual = "todas";
try {
  actual = window.localStorage.getItem(CLAVE) || "todas";
} catch {
  // Sin almacenamiento: se usa «todas».
}

export function fijarSucursal(id) {
  actual = id || "todas";
  try {
    window.localStorage.setItem(CLAVE, actual);
  } catch {
    // ignorar
  }
  oyentes.forEach((fn) => fn());
}

const suscribir = (fn) => {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
};

/** [sucursalId, fijarSucursal] */
export function useSucursalAdmin() {
  const valor = useSyncExternalStore(suscribir, () => actual, () => "todas");
  return [valor, fijarSucursal];
}
