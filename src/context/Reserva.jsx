import { createContext, useCallback, useContext, useMemo, useState } from "react";

// Reserva en curso: lo que el cliente va eligiendo en los 3 pasos de «Agendar cita».
const VACIA = {
  categoria: "cortes",
  servicioId: null,
  sucursalId: null, // sucursal donde se atenderá; define qué barberos se ofrecen
  barberoId: null, // id o "cualquiera" (cualquiera de esa sucursal)
  fecha: null,
  hora: null,
  indicaciones: "",
  origen: null, // "repetir" cuando viene de «Repetir mi último corte»
  fichaRefId: null,
  citaId: null, // cita ya creada (para reintentar el pago sin duplicarla)
  barberoAsignado: null,
  claveIdem: null,
};

const nuevaClave = () => `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const Ctx = createContext(null);

export function ProveedorReserva({ children }) {
  const [reserva, setReserva] = useState({ ...VACIA, claveIdem: nuevaClave() });
  const actualizar = useCallback((parcial) => setReserva((r) => ({ ...r, ...parcial })), []);
  const reiniciar = useCallback((inicial = {}) => setReserva({ ...VACIA, claveIdem: nuevaClave(), ...inicial }), []);
  const valor = useMemo(() => ({ reserva, actualizar, reiniciar }), [reserva, actualizar, reiniciar]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export const useReserva = () => useContext(Ctx);
