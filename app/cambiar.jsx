import { useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Avatar from "../src/components/Avatar";
import Button from "../src/components/Button";
import Aviso from "../src/components/Aviso";
import StatusLabel from "../src/components/StatusLabel";
import { DiaSelector, HoraGrid } from "../src/components/Selectores";
import { Cargando, Consulta, ErrorConexion } from "../src/components/Estados";
import { bebas, txt } from "../src/theme/tipo";
import { useApi, useAccion } from "../src/hooks/useApi";
import { cambiarCita, getCita, getDias, getDisponibilidad } from "../src/services/api";
import { etiquetaDia } from "../src/lib/tiempo";

// M-Cambiar: elegir una nueva hora libre. Si alguien la toma antes, la cita se queda como estaba (RF-M08).
export default function MCambiar() {
  const { id } = useLocalSearchParams();
  const cita = useApi(() => getCita(id), [id]);
  const c = cita.datos;
  // Días abiertos en la sucursal de la cita.
  const dias = useApi(() => (c ? getDias({ cuantos: 5, desdeManana: true, sucursalId: c.sucursalId }) : Promise.resolve(null)), [c?.sucursalId, !!c]);
  const [fecha, setFecha] = useState(null);
  const [horaElegida, setHora] = useState(null);
  const [resultado, setResultado] = useState(null);
  const guardar = useAccion(cambiarCita);
  const dia = fecha || dias.datos?.[0];
  const horas = useApi(
    () => (c && dia ? getDisponibilidad({ servicioId: c.servicioId, sucursalId: c.sucursalId, barberoId: c.barberoId, fecha: dia, excluirCitaId: c.id }) : Promise.resolve(null)),
    [c?.id, c?.servicioId, c?.barberoId, dia],
  );

  // Si la hora elegida ya no está libre, deja de estar elegida.
  const hora = horaElegida && horas.datos?.some((h) => h.hora === horaElegida) ? horaElegida : null;

  const enviar = async () => {
    setResultado(null);
    try {
      await guardar.ejecutar(c.id, { fecha: dia, hora });
      router.replace({ pathname: "/cita", params: { id: c.id } });
    } catch (e) {
      setResultado(e.codigo === "HORA_OCUPADA" ? "ocupada" : e.codigo === "SIN_CONEXION" ? "sin_conexion" : e.message);
      setHora(null);
      horas.recargar();
    }
  };

  const pie = (
    <>
      <Text style={txt(15, "r", "#5F5A54")}>
        {hora ? (
          <>
            {"Nueva: "}
            <Text style={txt(15, "b")}>{`${etiquetaDia(dia)} · ${hora}`}</Text>
            {c ? ` con ${c.barbero.corto}` : ""}
          </>
        ) : (
          "Elige día y hora nuevos"
        )}
      </Text>
      <Button label="Guardar cambio" disabled={!hora} cargando={guardar.enviando} onPress={enviar} />
    </>
  );

  return (
    <Pantalla pie={pie}>
      <Encabezado titulo="Cambiar cita" volverA="/citas" />
      <Consulta consulta={cita}>
        {(actual) => (
          <Cuerpo padding={[12, 20, 12, 20]} gap={16}>
            <View style={{ alignItems: "center", gap: 12, paddingTop: 12, paddingRight: 14, paddingBottom: 12, paddingLeft: 14, borderRadius: 12, backgroundColor: "#FFFFFF", flexDirection: "row" }}>
              <Avatar nombre={actual.barbero.nombre} tam={40} />
              <View style={{ flex: 1, flexDirection: "column" }}>
                <Text style={txt(13, "r", "#5F5A54")}>Ahora</Text>
                <Text style={txt(15, "b")}>{`${etiquetaDia(actual.fecha)} · ${actual.hora} · ${actual.servicio.nombre}`}</Text>
              </View>
            </View>
            {resultado === "ocupada" ? (
              <Aviso tipo="error">Alguien tomó esa hora antes que tú. Tu cita se quedó como estaba; elige otra hora.</Aviso>
            ) : resultado === "sin_conexion" ? (
              <Aviso tipo="error">No hay conexión. Tu cita no cambió; intenta de nuevo.</Aviso>
            ) : resultado ? (
              <Aviso tipo="error">{resultado}</Aviso>
            ) : null}
            <Text style={bebas(30)} accessibilityRole="header">
              ¿Para cuándo la cambias?
            </Text>
            {dias.datos ? (
              <DiaSelector
                dias={dias.datos}
                valor={dia}
                onCambio={(f) => {
                  setFecha(f);
                  setHora(null);
                }}
              />
            ) : (
              <Cargando />
            )}
            {horas.error && !horas.datos ? (
              <ErrorConexion error={horas.error} onReintentar={horas.recargar} />
            ) : !horas.datos ? (
              <Cargando texto="Buscando horas libres…" />
            ) : horas.datos.length === 0 ? (
              <Text style={txt(15, "r", "#5F5A54", { lineHeight: 21.8 })}>{`${actual.barbero.corto} no tiene horas libres ese día. Prueba otro.`}</Text>
            ) : (
              <HoraGrid horas={horas.datos.map((h) => h.hora)} valor={hora} onCambio={setHora} />
            )}
            {actual.estadoPago === "pagado" && <StatusLabel tipo="pagado" texto="Tu pago pasa a la nueva hora" />}
            {actual.sucursal ? (
              <Text style={txt(13, "r", "#5F5A54")}>{`Solo cambia el día y la hora: sigues con ${actual.barbero.corto} en ${actual.sucursal.nombre}.`}</Text>
            ) : null}
            <Text style={txt(13, "r", "#5F5A54")}>Si alguien toma esa hora antes que tú, tu cita se queda como estaba.</Text>
          </Cuerpo>
        )}
      </Consulta>
    </Pantalla>
  );
}
