import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { suscribir } from "../services/db";

/**
 * Llama a una función de api.js y devuelve { datos, cargando, error, recargar }.
 * Se vuelve a pedir en silencio cada vez que cambian los datos (estado compartido entre pantallas).
 */
export function useApi(fn, deps = []) {
  const [estado, setEstado] = useState({ cargando: true, error: null, datos: undefined });
  const fnRef = useRef(fn);
  useLayoutEffect(() => {
    fnRef.current = fn;
  });
  const turno = useRef(0);
  const vivo = useRef(true);

  const cargar = useCallback(async (silencioso = false) => {
    const mio = (turno.current += 1);
    if (!silencioso) setEstado((s) => ({ ...s, cargando: true, error: null }));
    try {
      const datos = await fnRef.current();
      if (vivo.current && mio === turno.current) setEstado({ cargando: false, error: null, datos });
    } catch (error) {
      if (vivo.current && mio === turno.current) setEstado((s) => ({ cargando: false, error, datos: silencioso ? s.datos : undefined }));
    }
    // Las dependencias las define quien llama (como en useEffect).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    vivo.current = true;
    cargar();
    const quitar = suscribir(() => cargar(true));
    return () => {
      vivo.current = false;
      quitar();
    };
  }, [cargar]);

  return { ...estado, recargar: () => cargar() };
}

/** Ejecuta una acción (mutación) con estado de envío y error. */
export function useAccion(fn) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const fnRef = useRef(fn);
  useLayoutEffect(() => {
    fnRef.current = fn;
  });
  const ejecutar = useCallback(async (...args) => {
    setEnviando(true);
    setError(null);
    try {
      return await fnRef.current(...args);
    } catch (e) {
      setError(e);
      throw e;
    } finally {
      setEnviando(false);
    }
  }, []);
  return { ejecutar, enviando, error, setError };
}
