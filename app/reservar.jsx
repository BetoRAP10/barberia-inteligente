import { useEffect, useRef } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Button, { Enlace } from "../src/components/Button";
import { BarberoSelector, DiaSelector, HoraGrid, SucursalSelector } from "../src/components/Selectores";
import { Cargando, ErrorConexion } from "../src/components/Estados";
import { Icon } from "../src/theme/icons";
import { bebas, txt } from "../src/theme/tipo";
import { useReserva } from "../src/context/Reserva";
import { useApi } from "../src/hooks/useApi";
import { getBarberos, getDias, getDisponibilidad, getServicios, getSucursales } from "../src/services/api";
import { dinero } from "../src/lib/formato";
import { etiquetaDia } from "../src/lib/tiempo";

function Seccion({ titulo, children }) {
  return (
    <View style={{ flexDirection: "column", gap: 10 }}>
      <Text style={bebas(26, { letterSpacing: 0.52 })} accessibilityRole="header">
        {titulo}
      </Text>
      {children}
    </View>
  );
}

// La sucursal elegida, o la de su última cita, o la primera donde alguien hace el servicio.
function sucursalInicial(lista, elegida) {
  if (!lista) return null;
  const aptas = lista.filter((s) => s.barberos > 0);
  return (aptas.find((s) => s.id === elegida) || aptas.find((s) => s.ultima) || aptas[0])?.id || null;
}

// M-Reservar · Paso 2 de 3: sucursal, barbero, día y hora. Solo se ofrecen horas donde cabe todo el servicio.
export default function MReservar() {
  const { reserva, actualizar } = useReserva();
  const servicios = useApi(() => getServicios(), []);
  const sucursales = useApi(() => getSucursales({ servicioId: reserva.servicioId }), [reserva.servicioId]);
  const sucursalId = sucursalInicial(sucursales.datos, reserva.sucursalId);
  const barberos = useApi(
    () => (sucursalId ? getBarberos({ servicioId: reserva.servicioId, sucursalId }) : Promise.resolve(null)),
    [reserva.servicioId, sucursalId],
  );
  const dias = useApi(() => (sucursalId ? getDias({ cuantos: 5, sucursalId }) : Promise.resolve(null)), [sucursalId]);
  // Si el barbero elegido no es de esta sucursal, vuelve a «Cualquiera».
  const barberoId = reserva.barberoId && barberos.datos?.some((b) => b.id === reserva.barberoId) ? reserva.barberoId : "cualquiera";
  const fecha = (dias.datos?.includes(reserva.fecha) && reserva.fecha) || dias.datos?.[0];
  const horas = useApi(
    () => (fecha && reserva.servicioId && sucursalId ? getDisponibilidad({ servicioId: reserva.servicioId, sucursalId, barberoId, fecha }) : Promise.resolve(null)),
    [fecha, barberoId, sucursalId, reserva.servicioId],
  );
  const servicio = servicios.datos?.find((s) => s.id === reserva.servicioId);

  // Guarda en la reserva lo que se eligió por omisión, para que el paso 3 use lo mismo.
  useEffect(() => {
    if (reserva.citaId || !sucursalId) return;
    if (reserva.sucursalId !== sucursalId) actualizar({ sucursalId });
  }, [sucursalId, reserva.sucursalId, reserva.citaId, actualizar]);

  // Sin servicio elegido no hay paso 2.
  const entrada = useRef(reserva.servicioId);
  useEffect(() => {
    if (!entrada.current) router.replace("/servicio");
  }, []);

  // Si la hora elegida ya no está libre (cambió barbero o día), se quita.
  useEffect(() => {
    // Si ya se creó la cita (paso 3), la hora la ocupa ella misma: no se toca.
    if (reserva.citaId) return;
    if (reserva.hora && horas.datos && !horas.datos.some((h) => h.hora === reserva.hora)) actualizar({ hora: null });
  }, [horas.datos, reserva.hora, reserva.citaId, actualizar]);

  const opcion = horas.datos?.find((h) => h.hora === reserva.hora);
  const conQuien = opcion ? barberos.datos?.find((b) => b.id === (barberoId === "cualquiera" ? opcion.barberos[0] : barberoId)) : null;

  const pie = (
    <>
      <View style={{ alignItems: "center", justifyContent: "space-between", flexDirection: "row" }}>
        {reserva.hora && fecha ? (
          <Text style={txt(15, "r", "#5F5A54")}>
            {`${etiquetaDia(fecha)} · `}
            <Text style={txt(15, "b")}>{reserva.hora}</Text>
            {conQuien ? ` con ${conQuien.corto}` : ""}
          </Text>
        ) : (
          <Text style={txt(15, "r", "#5F5A54")}>Elige día y hora</Text>
        )}
      </View>
      <Button label="Siguiente" rol="link" disabled={!reserva.hora} onPress={() => router.push("/confirmar")} />
    </>
  );

  return (
    <Pantalla pie={pie}>
      <Encabezado titulo="Agendar cita" volverA="/servicio" paso={2} />
      <Cuerpo padding={[14, 20, 12, 20]} gap={18}>
        <View style={{ alignItems: "center", gap: 12, paddingTop: 10, paddingRight: 14, paddingBottom: 10, paddingLeft: 14, borderRadius: 12, backgroundColor: "#FFFFFF", flexDirection: "row" }}>
          <Icon name={servicio?.icono || "tijeras"} size={22} color="#1A1A1A" strokeWidth={1.8} />
          <Text style={txt(15, "s", "#1A1A1A", { flex: 1 })}>{servicio ? `${servicio.nombre} · ${dinero(servicio.precio)}` : "…"}</Text>
          <Enlace label="Cambiar" onPress={() => router.push("/servicio")} />
        </View>

        {sucursales.error && !sucursales.datos ? (
          <ErrorConexion error={sucursales.error} onReintentar={sucursales.recargar} />
        ) : barberos.error && !barberos.datos ? (
          <ErrorConexion error={barberos.error} onReintentar={barberos.recargar} />
        ) : sucursales.datos && !sucursalId ? (
          <Text style={txt(15, "r", "#5F5A54", { lineHeight: 21.8 })}>Por ahora ninguna sucursal ofrece este servicio. Elige otro servicio.</Text>
        ) : (
          <>
            <Seccion titulo="¿En qué sucursal?">
              {sucursales.datos ? (
                <SucursalSelector
                  sucursales={sucursales.datos}
                  valor={sucursalId}
                  onCambio={(id) => {
                    // Otra sucursal = otros barberos: se reinicia barbero y hora.
                    if (id !== sucursalId) actualizar({ sucursalId: id, barberoId: "cualquiera", hora: null, citaId: null });
                  }}
                />
              ) : (
                <Cargando />
              )}
            </Seccion>

            <Seccion titulo="¿Con quién?">
              {barberos.datos ? (
                <BarberoSelector barberos={barberos.datos} valor={barberoId} onCambio={(id) => actualizar({ barberoId: id, citaId: null })} />
              ) : (
                <Cargando />
              )}
            </Seccion>

            <Seccion titulo="¿Qué día?">
              {dias.datos ? <DiaSelector dias={dias.datos} valor={fecha} onCambio={(f) => actualizar({ fecha: f, citaId: null })} /> : <Cargando />}
              <Text style={txt(13, "r", "#5F5A54")}>Los domingos está cerrado.</Text>
            </Seccion>

            <Seccion titulo="¿A qué hora?">
              {horas.error && !horas.datos ? (
                <ErrorConexion error={horas.error} onReintentar={horas.recargar} />
              ) : !horas.datos ? (
                <Cargando texto="Buscando horas libres…" />
              ) : horas.datos.length === 0 ? (
                <Text style={txt(15, "r", "#5F5A54", { lineHeight: 21.8 })}>No hay horas libres ese día. Prueba otro día, otro barbero u otra sucursal.</Text>
              ) : (
                <HoraGrid horas={horas.datos.map((h) => h.hora)} valor={reserva.hora} onCambio={(hora) => actualizar({ hora, fecha, sucursalId, barberoId, citaId: null })} />
              )}
            </Seccion>
          </>
        )}
      </Cuerpo>
    </Pantalla>
  );
}
