import { createContext, useContext, useEffect, useState } from "react";
import { cargarDb } from "../services/db";
import { cargarSesion, alCambiarSesion } from "../services/sesion";

const Ctx = createContext({ cargando: true, sesion: null });

export function ProveedorSesion({ children }) {
  const [estado, setEstado] = useState({ cargando: true, sesion: null });
  useEffect(() => {
    let vivo = true;
    Promise.all([cargarDb(), cargarSesion()]).then(([, sesion]) => vivo && setEstado({ cargando: false, sesion }));
    const quitar = alCambiarSesion((sesion) => setEstado({ cargando: false, sesion }));
    return () => {
      vivo = false;
      quitar();
    };
  }, []);
  return <Ctx.Provider value={estado}>{children}</Ctx.Provider>;
}

export const useSesion = () => useContext(Ctx);
