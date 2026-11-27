import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Card from "../src/components/Card";
import Avatar from "../src/components/Avatar";
import Button, { BotonSuave } from "../src/components/Button";
import FilaResumen from "../src/components/FilaResumen";
import { EstadosCita } from "../src/components/StatusLabel";
import HojaCancelar from "../src/components/HojaCancelar";
import { PagoTarjeta, usePago, AvisoPago } from "../src/components/PagoTarjeta";
import { Consulta, Vacio } from "../src/components/Estados";
import { bebas, txt } from "../src/theme/tipo";
import { useApi, useAccion } from "../src/hooks/useApi";
import { cancelarCita, getCita } from "../src/services/api";
import { dinero, dineroExacto } from "../src/lib/formato";
import { etiquetaDia, fechaMedia } from "../src/lib/tiempo";

// Detalle de una cita propia, con pago pendiente (si el anterior falló), cambio, cancelación y calificación.
export default function MCita() {
  const { id } = useLocalSearchParams();
  const consulta = useApi(() => getCita(id), [id]);
  const [hoja, setHoja] = useState(false);
  const cancelar = useAccion(cancelarCita);
  const refTarjeta = useRef(null);
  const pago = usePago(refTarjeta);
  const c = consulta.datos;

  const pagar = async () => {
    const r = await pago.pagar(async () => c.id);
    if (r?.estadoPago === "pagado") router.replace({ pathname: "/comprobante", params: { id: r.id, nuevo: "1" } });
  };

  let pie = null;
  if (c?.estado === "sin_apartar" && pago.estado !== "ocupada") {
    pie = (
      <>
        <Button
          label={pago.estado === "en_proceso" ? "Procesando pago…" : `Pagar ${dinero(c.precio)} y apartar`}
          icono="candado"
          cargando={pago.estado === "en_proceso"}
          onPress={pagar}
        />
        <Text style={txt(13, "r", "#5F5A54", { alignSelf: "center" })}>La cita se aparta cuando el pago queda confirmado.</Text>
      </>
    );
  } else if (c?.estado === "terminada" && !c.calificacion) {
    pie = <Button label="Calificar" icono="estrella" rol="link" onPress={() => router.push({ pathname: "/evaluar", params: { id: c.id } })} />;
  } else if (c?.estado === "terminada" && c.ficha) {
    pie = <Button label="Repetir este corte" icono="repetir" rol="link" onPress={() => router.push("/repetir")} />;
  }

  return (
    <Pantalla
      pie={pie}
      encima={
        <HojaCancelar
          cita={hoja ? c : null}
          enviando={cancelar.enviando}
          error={cancelar.error ? cancelar.error.message : null}
          onCerrar={() => setHoja(false)}
          onCancelar={async () => {
            try {
              await cancelar.ejecutar(c.id);
              setHoja(false);
            } catch {
              // se muestra en la hoja
            }
          }}
        />
      }
    >
      <Encabezado titulo="Detalle de cita" volverA="/citas" />
      <Consulta consulta={consulta}>
        {(cita) =>
          !cita ? (
            <Vacio icono="calendario" titulo="No encontramos la cita" />
          ) : (
            <Cuerpo padding={[12, 20, 20, 20]} gap={16}>
              <Card padding={18} gap={14}>
                <View style={{ alignItems: "center", gap: 14, flexDirection: "row" }}>
                  <Avatar nombre={cita.barbero.nombre} tam={52} />
                  <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
                    <Text style={bebas(32, { letterSpacing: 0.64 })} accessibilityRole="header">{`${etiquetaDia(cita.fecha)} · ${cita.hora}`}</Text>
                    <Text style={txt(15, "r", "#5F5A54")}>{`${cita.servicio.nombre} con ${cita.barbero.corto}${cita.sucursal ? ` · ${cita.sucursal.nombre}` : ""}`}</Text>
                  </View>
                </View>
                <EstadosCita cita={cita} />
                <View style={{ height: 1, backgroundColor: "#E6E1D9" }} />
                <FilaResumen icono={cita.servicio.icono} etiqueta="Servicio" valor={`${cita.servicio.nombre} · ${cita.duracion} min`} />
                {cita.sucursal ? <FilaResumen icono="tienda" etiqueta="Sucursal" valor={cita.sucursal.nombre} /> : null}
                <FilaResumen icono="barbero" etiqueta="Barbero" valor={cita.barbero.nombre} />
                <FilaResumen icono="calendario" etiqueta="Día" valor={fechaMedia(cita.fecha)} />
                <FilaResumen icono="reloj" etiqueta="Hora" valor={`${cita.hora} – ${cita.fin}`} />
                {cita.pago && <FilaResumen icono="tarjeta" etiqueta="Tarjeta" valor={`${cita.pago.marca} •••• ${cita.pago.ultimos4}`} />}
                <View style={{ justifyContent: "space-between", alignItems: "baseline", flexDirection: "row" }}>
                  <Text style={txt(16, "s")}>{cita.estadoPago === "pagado" ? "Pagado" : "Total"}</Text>
                  <Text style={bebas(30)}>{dineroExacto(cita.precio)}</Text>
                </View>
              </Card>

              {cita.indicaciones ? (
                <Text style={txt(15, "r", "#1A1A1A", { paddingTop: 12, paddingRight: 14, paddingBottom: 12, paddingLeft: 14, borderRadius: 12, backgroundColor: "#EFEBE4", lineHeight: 21 })}>
                  {`«${cita.indicaciones}»`}
                </Text>
              ) : null}

              {cita.estado === "sin_apartar" && (
                <>
                  {pago.estado === "inicial" && cita.estadoPago === "fallo" ? <AvisoPago estado="fallo" /> : <AvisoPago estado={pago.estado} />}
                  {pago.estado === "ocupada" ? (
                    <Button label="Agendar otra hora" variante="oscuro" onPress={() => router.replace("/servicio")} />
                  ) : (
                    <PagoTarjeta ref={refTarjeta} error={pago.errorTarjeta} onCambio={pago.limpiarError} />
                  )}
                </>
              )}

              {cita.estadoPago === "pagado" && (
                <Button label="Ver comprobante" variante="contorno" alto={48} icono="recibo" rol="link" onPress={() => router.push({ pathname: "/comprobante", params: { id: cita.id } })} />
              )}

              {["confirmada", "por_confirmar", "sin_apartar"].includes(cita.estado) && (
                <View style={{ gap: 8, flexDirection: "row" }}>
                  {cita.estado !== "sin_apartar" && <BotonSuave label="Cambiar" rol="link" onPress={() => router.push({ pathname: "/cambiar", params: { id: cita.id } })} />}
                  <BotonSuave label="Cancelar" color="#C62828" onPress={() => setHoja(true)} />
                </View>
              )}
              {cita.calificacion ? (
                <Text style={txt(14, "s", "#1E3A8A")}>{`Tu calificación: ${cita.calificacion.estrellas} ★`}</Text>
              ) : null}
            </Cuerpo>
          )
        }
      </Consulta>
    </Pantalla>
  );
}
