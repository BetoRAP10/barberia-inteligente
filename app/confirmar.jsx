import { useEffect, useRef } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Card from "../src/components/Card";
import Field from "../src/components/Field";
import Button from "../src/components/Button";
import { PagoTarjeta, usePago, AvisoPago } from "../src/components/PagoTarjeta";
import FilaResumen from "../src/components/FilaResumen";
import { bebas, txt } from "../src/theme/tipo";
import { useReserva } from "../src/context/Reserva";
import { useApi } from "../src/hooks/useApi";
import { crearCita, getBarberos, getDisponibilidad, getServicios, getSucursales } from "../src/services/api";
import { dineroExacto, dinero } from "../src/lib/formato";
import { fechaMedia, sumarMin } from "../src/lib/tiempo";

// M-Confirmar · Paso 3 de 3: indicaciones opcionales y pago completo con tarjeta (Stripe, modo prueba).
export default function MConfirmar() {
  const { reserva, actualizar, reiniciar } = useReserva();
  const servicios = useApi(() => getServicios(), []);
  const barberos = useApi(() => getBarberos(), []);
  const sucursales = useApi(() => getSucursales(), []);
  const disp = useApi(
    () =>
      reserva.servicioId && reserva.fecha && reserva.hora
        ? getDisponibilidad({ servicioId: reserva.servicioId, sucursalId: reserva.sucursalId, barberoId: reserva.barberoId || "cualquiera", fecha: reserva.fecha })
        : Promise.resolve([]),
    [reserva.servicioId, reserva.sucursalId, reserva.barberoId, reserva.fecha],
  );
  const refTarjeta = useRef(null);
  const pago = usePago(refTarjeta);

  // Solo al entrar: sin servicio u hora no hay paso 3.
  const entrada = useRef(reserva);
  useEffect(() => {
    if (!entrada.current.servicioId || !entrada.current.hora) router.replace("/servicio");
  }, []);

  const servicio = servicios.datos?.find((s) => s.id === reserva.servicioId);
  const opcion = disp.datos?.find((h) => h.hora === reserva.hora);
  const barberoId = reserva.barberoAsignado || (reserva.barberoId && reserva.barberoId !== "cualquiera" ? reserva.barberoId : opcion?.barberos[0]);
  const barbero = barberos.datos?.find((b) => b.id === barberoId);
  const sucursal = sucursales.datos?.find((s) => s.id === (reserva.sucursalId || barbero?.sucursalId));

  const pagar = async () => {
    const cita = await pago.pagar(async () => {
      if (reserva.citaId) return reserva.citaId;
      const nueva = await crearCita({
        servicioId: reserva.servicioId,
        sucursalId: reserva.sucursalId || barbero?.sucursalId,
        barberoId: reserva.barberoId || "cualquiera",
        fecha: reserva.fecha,
        hora: reserva.hora,
        indicaciones: reserva.indicaciones,
        origen: reserva.origen,
        fichaRefId: reserva.fichaRefId,
        claveIdem: reserva.claveIdem,
      });
      actualizar({ citaId: nueva.id, barberoAsignado: nueva.barberoId });
      return nueva.id;
    });
    if (cita?.estadoPago === "pagado") {
      reiniciar();
      router.replace({ pathname: "/comprobante", params: { id: cita.id, nuevo: "1" } });
    }
  };

  const enProceso = pago.estado === "en_proceso";
  const total = servicio?.precio;
  const pie =
    pago.estado === "ocupada" ? (
      <>
        <Button label="Elegir otra hora" variante="primario" onPress={() => {
          actualizar({ hora: null, citaId: null });
          router.replace("/reservar");
        }} />
        <Text style={txt(13, "r", "#5F5A54", { alignSelf: "center" })}>No se te cobró nada.</Text>
      </>
    ) : (
      <>
        <Button
          label={enProceso ? "Procesando pago…" : pago.estado === "fallo" || pago.estado === "sin_conexion" ? "Reintentar pago" : `Pagar ${total ? dinero(total) : ""} y agendar`}
          icono="candado"
          cargando={enProceso}
          onPress={pagar}
        />
        <Text style={txt(13, "r", "#5F5A54", { alignSelf: "center" })}>La cita se aparta cuando el pago queda confirmado.</Text>
      </>
    );

  return (
    <Pantalla pie={pie}>
      <Encabezado titulo="Agendar cita" volverA="/reservar" paso={3} />
      <Cuerpo padding={[14, 20, 12, 20]} gap={16}>
        <Text style={bebas(34)} accessibilityRole="header">
          Revisa y paga
        </Text>
        <AvisoPago estado={pago.estado} />
        <Card padding={18} gap={12}>
          <FilaResumen icono={servicio?.icono || "tijeras"} etiqueta="Servicio" valor={servicio?.nombre || "…"} />
          <FilaResumen icono="tienda" etiqueta="Sucursal" valor={sucursal?.nombre || "…"} />
          <FilaResumen icono="barbero" etiqueta="Barbero" valor={barbero?.nombre || "…"} />
          <FilaResumen icono="calendario" etiqueta="Día" valor={reserva.fecha ? fechaMedia(reserva.fecha) : "…"} />
          <FilaResumen icono="reloj" etiqueta="Hora" valor={reserva.hora && servicio ? `${reserva.hora} – ${sumarMin(reserva.hora, servicio.duracion)}` : "…"} />
          <View style={{ height: 1, backgroundColor: "#E6E1D9" }} />
          <View style={{ justifyContent: "space-between", alignItems: "baseline", flexDirection: "row" }}>
            <Text style={txt(16, "s")}>Total a pagar</Text>
            <Text style={bebas(34)}>{total != null ? dineroExacto(total) : "…"}</Text>
          </View>
        </Card>
        <Field
          label="¿Algo que deba saber tu barbero? (opcional)"
          value={reserva.indicaciones}
          onChangeText={(indicaciones) => actualizar({ indicaciones })}
          placeholder="Ej. mantener el largo de arriba"
          editable={!enProceso && !reserva.citaId}
        />
        <PagoTarjeta ref={refTarjeta} error={pago.errorTarjeta} onCambio={pago.limpiarError} />
      </Cuerpo>
    </Pantalla>
  );
}
