import { forwardRef, useCallback, useRef, useState } from "react";
import { Text, View } from "react-native";
import CampoTarjeta from "./CampoTarjeta";
import Aviso, { ModoPrueba } from "./Aviso";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";
import { pagarCita } from "../services/api";

/** Etiqueta «Tarjeta · MODO PRUEBA», campo de tarjeta y nota de seguridad. */
export const PagoTarjeta = forwardRef(function PagoTarjeta({ error, onCambio }, ref) {
  return (
    <View style={{ flexDirection: "column", gap: 8 }}>
      <View style={{ justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
        <Text style={{ color: "#1A1A1A", fontSize: 14, fontFamily: F.s }}>Tarjeta</Text>
        <ModoPrueba />
      </View>
      <CampoTarjeta ref={ref} error={!!error} onCambio={onCambio} />
      {error ? (
        <View style={{ alignItems: "center", gap: 6, flexDirection: "row" }}>
          <Icon name="aviso" size={16} color="#C62828" strokeWidth={2} />
          <Text style={{ flexShrink: 1, color: "#C62828", fontSize: 13.5, fontFamily: F.s }}>{error}</Text>
        </View>
      ) : null}
      <View style={{ alignItems: "center", gap: 6, flexDirection: "row" }}>
        <Icon name="candado" size={15} color="#5F5A54" strokeWidth={1.8} />
        <Text style={{ color: "#5F5A54", fontSize: 13, fontFamily: F.r }}>Stripe protege tu tarjeta. La barbería no la guarda.</Text>
      </View>
    </View>
  );
});

/**
 * Estado del cobro: "inicial" → "en_proceso" → "pagado" | "fallo".
 * También "ocupada" (la hora se tomó antes de pagar) y "sin_conexion".
 * El botón se bloquea mientras el pago está en proceso: no hay doble cobro.
 */
export function usePago(tarjeta) {
  const [estado, setEstado] = useState("inicial");
  const [errorTarjeta, setErrorTarjeta] = useState(null);
  const enCurso = useRef(false);

  const pagar = useCallback(async (obtenerCitaId) => {
    if (enCurso.current) return null;
    const datos = await tarjeta.current?.obtener();
    if (!datos?.ok) {
      setErrorTarjeta(datos?.error || "Revisa los datos de la tarjeta.");
      return null;
    }
    enCurso.current = true;
    setErrorTarjeta(null);
    setEstado("en_proceso");
    try {
      const citaId = await obtenerCitaId();
      const cita = await pagarCita(citaId, { marca: datos.marca, ultimos4: datos.ultimos4 });
      setEstado(cita.estadoPago === "pagado" ? "pagado" : "fallo");
      return cita;
    } catch (e) {
      setEstado(e.codigo === "HORA_OCUPADA" ? "ocupada" : e.codigo === "SIN_CONEXION" ? "sin_conexion" : e.codigo === "EN_PROCESO" ? "en_proceso" : "fallo");
      return null;
    } finally {
      enCurso.current = false;
    }
  }, [tarjeta]);

  return { estado, setEstado, errorTarjeta, limpiarError: () => setErrorTarjeta(null), pagar };
}

/** Mensaje según el estado real del pago. */
export function AvisoPago({ estado }) {
  if (estado === "en_proceso") return <Aviso tipo="aviso">Pago en proceso. Estamos confirmando con Stripe; no cierres la app.</Aviso>;
  if (estado === "fallo") return <Aviso tipo="error">El pago falló: tu banco rechazó la tarjeta. No se te cobró nada y la hora no se apartó.</Aviso>;
  if (estado === "ocupada") return <Aviso tipo="error">Alguien tomó esa hora antes que tú. No se te cobró nada; elige otra hora.</Aviso>;
  if (estado === "sin_conexion") return <Aviso tipo="error">No hay conexión. El pago no se procesó; intenta de nuevo.</Aviso>;
  return null;
}
