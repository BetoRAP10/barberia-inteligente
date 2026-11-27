// «Base de datos» de prueba en memoria. Se guarda en AsyncStorage (en la web, AsyncStorage usa
// localStorage), así que los cambios sobreviven a recargar la app y se comparten entre pestañas.
// Cuando exista el backend, este archivo desaparece: solo api.js habla con él.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { sucursales, servicios, barberos, horarios, bloqueos, barberia } from "../mocks/catalogo";
import { clientes, cuentas } from "../mocks/personas";
import { citas, pagos, calificaciones, fichas, mensajes } from "../mocks/historial";

// v2: se agregaron sucursales. Al cambiar la clave, los datos viejos guardados se reemplazan por los nuevos.
const CLAVE = "bi.db.v2";

export function semilla() {
  const db = JSON.parse(
    JSON.stringify({ sucursales, servicios, barberos, horarios, bloqueos, barberia, clientes, cuentas, citas, pagos, calificaciones, fichas, mensajes, idem: {} }),
  );
  // Cada cita guarda la sucursal donde se agendó (la del barbero en ese momento).
  const sucursalDe = Object.fromEntries(db.barberos.map((b) => [b.id, b.sucursalId]));
  db.citas.forEach((c) => {
    c.sucursalId ||= sucursalDe[c.barberoId];
  });
  return db;
}

let estado = semilla();
let cargada = false;
const suscriptores = new Set();
let temporizador = null;

export const leer = () => estado;

export async function cargarDb() {
  if (cargada) return estado;
  try {
    const crudo = await AsyncStorage.getItem(CLAVE);
    if (crudo) estado = { ...semilla(), ...JSON.parse(crudo) };
  } catch {
    // Si el almacenamiento falla, se usan los datos de prueba sin persistir.
  }
  cargada = true;
  if (typeof window !== "undefined" && window.addEventListener) {
    // Otra pestaña del navegador guardó cambios: recargamos y avisamos a las pantallas.
    window.addEventListener("storage", (e) => {
      if (e.key !== CLAVE || !e.newValue) return;
      try {
        estado = { ...semilla(), ...JSON.parse(e.newValue) };
        avisar();
      } catch {
        // ignorar
      }
    });
  }
  return estado;
}

function persistir() {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    AsyncStorage.setItem(CLAVE, JSON.stringify(estado)).catch(() => {});
  }, 120);
}

function avisar() {
  for (const fn of suscriptores) fn();
}

/** Aplica un cambio, lo guarda y avisa a todas las pantallas suscritas. */
export function escribir(cambio) {
  const resultado = cambio(estado);
  persistir();
  avisar();
  return resultado;
}

export function suscribir(fn) {
  suscriptores.add(fn);
  return () => suscriptores.delete(fn);
}

/** Vuelve a los datos de prueba originales. */
export async function reiniciarDemo() {
  estado = semilla();
  await AsyncStorage.removeItem(CLAVE).catch(() => {});
  avisar();
}

/** Solo para pruebas: reemplaza el estado en memoria. */
export function _fijarEstado(nuevo) {
  estado = nuevo;
  cargada = true;
}
