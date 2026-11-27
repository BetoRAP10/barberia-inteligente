// Sesión guardada en el dispositivo: AsyncStorage en el celular y localStorage en la web
// (la implementación web de AsyncStorage usa localStorage).
import AsyncStorage from "@react-native-async-storage/async-storage";

const CLAVE = "bi.session";
let actual = null;
const oyentes = new Set();

export const sesionActual = () => actual;

export async function cargarSesion() {
  try {
    const crudo = await AsyncStorage.getItem(CLAVE);
    actual = crudo ? JSON.parse(crudo) : null;
  } catch {
    actual = null;
  }
  return actual;
}

export async function guardarSesion(s) {
  actual = s;
  oyentes.forEach((fn) => fn(actual));
  if (s) await AsyncStorage.setItem(CLAVE, JSON.stringify(s)).catch(() => {});
  else await AsyncStorage.removeItem(CLAVE).catch(() => {});
}

export function alCambiarSesion(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

/** Solo para pruebas. */
export function _fijarSesion(s) {
  actual = s;
}
