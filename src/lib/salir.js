import { router } from "expo-router";
import { logout } from "../services/api";

/** Cierra sesión, borra el historial de navegación y regresa a Entrar. */
export async function cerrarSesion(destino = "/") {
  await logout();
  try {
    if (router.canDismiss()) router.dismissAll();
  } catch {
    // en la web no hay pila que descartar
  }
  router.replace(destino);
}
