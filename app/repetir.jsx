import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Card from "../src/components/Card";
import Button, { Enlace } from "../src/components/Button";
import StatusLabel from "../src/components/StatusLabel";
import FotoFicha from "../src/components/FotoFicha";
import { HoraGrid } from "../src/components/Selectores";
import { Cargando, Consulta, ErrorConexion, Vacio } from "../src/components/Estados";
import { F, bebas, txt } from "../src/theme/tipo";
import { useApi } from "../src/hooks/useApi";
import { useReserva } from "../src/context/Reserva";
import { getPrimerDiaLibre, getUltimoCorte } from "../src/services/api";
import { dinero, iniciales } from "../src/lib/formato";
import { etiquetaDia, fechaMedia, nombreDia, numDia, sumarDias, sumarMin } from "../src/lib/tiempo";

const may = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// M-Repetir: toma la ficha del último corte, muestra el precio actual y pide horario (RF-M14, RN-10).
export default function MRepetir() {
  const ultimo = useApi(getUltimoCorte);
  const { reiniciar } = useReserva();
  const d = ultimo.datos;
  const [servicioElegido, setServicioId] = useState(null);
  const [barberoElegido, setBarberoId] = useState(null);
  const [desde, setDesde] = useState(null);
  const [hora, setHora] = useState(null);

  // Si el servicio o el barbero ya no están activos, hay que elegir una alternativa.
  const servicioId = servicioElegido || (d?.servicioActivo ? d.servicio.id : null);
  const barberoId = barberoElegido || (d?.barberoActivo ? d.barbero.id : null);

  const servicio = d && (d.alternativasServicio.find((s) => s.id === servicioId) || (servicioId === d.servicio.id ? d.servicio : null));
  const barbero = d && d.alternativasBarbero.find((b) => b.id === barberoId);
  // Se agenda en la sucursal donde atiende hoy el barbero.
  const sucursalId = barbero?.sucursalId || (barberoId === d?.barbero.id ? d.barbero.sucursalId : null);

  const dia = useApi(
    () => (servicioId && barberoId ? getPrimerDiaLibre({ servicioId, barberoId, sucursalId, desde: desde || undefined }) : Promise.resolve(null)),
    [servicioId, barberoId, sucursalId, desde],
  );

  const continuar = () => {
    reiniciar({
      categoria: servicio.categoria,
      servicioId,
      sucursalId,
      barberoId,
      fecha: dia.datos.fecha,
      hora,
      origen: "repetir",
      fichaRefId: d.ficha.id,
      indicaciones: d.ficha.resumen,
    });
    router.push("/confirmar");
  };

  const pie =
    d && hora && dia.datos?.fecha ? (
      <>
        <Text style={txt(15, "r", "#5F5A54")}>
          {`${etiquetaDia(dia.datos.fecha)} · `}
          <Text style={txt(15, "b")}>{`${hora} – ${sumarMin(hora, servicio.duracion)}`}</Text>
          {` · ${dinero(servicio.precio)}`}
        </Text>
        <Button label="Siguiente" rol="link" onPress={continuar} />
      </>
    ) : null;

  return (
    <Pantalla pie={pie}>
      <Encabezado titulo="Repetir mi último corte" volverA="/inicio" />
      <Consulta consulta={ultimo}>
        {(datos) =>
          !datos ? (
            <Vacio icono="repetir" titulo="Aún no hay un corte para repetir" texto="Cuando termine tu primera cita y la barbería guarde tu ficha, podrás repetirlo aquí.">
              <Button label="Agendar cita" alto={50} onPress={() => router.replace("/servicio")} style={{ marginTop: 6 }} />
            </Vacio>
          ) : (
            <Cuerpo padding={[14, 20, 12, 20]} gap={16}>
              <Card padding={14} gap={10}>
                <View style={{ gap: 14, alignItems: "center", flexDirection: "row" }}>
                  <FotoFicha foto={datos.ficha.foto?.autorizada ? datos.ficha.foto : null} ancho={72} alto={84} radio={10} texto="" />
                  <View style={{ flex: 1, flexDirection: "column", gap: 3 }}>
                    <Text style={txt(17, "b")}>{`${datos.servicio.nombre} con ${datos.barbero.corto}`}</Text>
                    {datos.sucursalAntes ? <Text style={txt(13, "r", "#5F5A54")}>{`Sucursal ${datos.sucursalAntes.nombre}`}</Text> : null}
                    <Text style={txt(14, "r", "#5F5A54", { lineHeight: 19.6 })}>{datos.ficha.resumen}</Text>
                  </View>
                </View>
              </Card>

              <View style={{ flexDirection: "column", gap: 8 }}>
                {!datos.servicioActivo ? (
                  <StatusLabel tipo="fallo" icono="aviso" texto={`${datos.servicio.nombre} ya no se ofrece: elige otro`} tam="l" />
                ) : null}
                {!datos.barberoActivo ? (
                  <StatusLabel tipo="fallo" icono="aviso" texto={`${datos.barbero.corto} ya no atiende: elige otro barbero`} tam="l" />
                ) : barbero && barberoId === datos.barbero.id && datos.cambioSucursal ? (
                  <StatusLabel tipo="por_confirmar" texto={`${datos.barbero.corto} ahora atiende en ${datos.barbero.sucursal}`} tam="l" />
                ) : barbero && barberoId === datos.barbero.id ? (
                  <StatusLabel tipo="confirmada" texto={`${datos.barbero.corto} está disponible en ${datos.barbero.sucursal}`} tam="l" />
                ) : barbero ? (
                  <StatusLabel tipo="confirmada" texto={`Con ${barbero.corto} en ${barbero.sucursal}`} tam="l" />
                ) : null}
                {servicio ? (
                  <StatusLabel
                    tipo={servicio.precio !== datos.precioAntes ? "por_confirmar" : "confirmada"}
                    texto={servicio.precio !== datos.precioAntes ? `Precio actual: ${dinero(servicio.precio)} (antes ${dinero(datos.precioAntes)})` : `Precio actual: ${dinero(servicio.precio)}`}
                    tam="l"
                  />
                ) : null}
                <StatusLabel tipo="pagado" texto="Pagas el total con tarjeta al confirmar" tam="l" />
              </View>

              {!servicioId && (
                <Alternativas
                  titulo="Elige otro servicio"
                  opciones={datos.alternativasServicio.map((s) => ({ id: s.id, texto: `${s.nombre} · ${dinero(s.precio)}` }))}
                  onElegir={setServicioId}
                />
              )}
              {servicioId && !barberoId && (
                <Alternativas
                  titulo="Elige otro barbero"
                  opciones={datos.alternativasBarbero.map((b) => ({ id: b.id, texto: `${b.nombre} · ${b.sucursal}`, iniciales: iniciales(b.nombre) }))}
                  onElegir={setBarberoId}
                />
              )}

              {servicioId && barberoId && (
                <View style={{ flexDirection: "column", gap: 10 }}>
                  {dia.error && !dia.datos ? (
                    <ErrorConexion error={dia.error} onReintentar={dia.recargar} />
                  ) : !dia.datos ? (
                    <Cargando texto="Buscando horas libres…" />
                  ) : !dia.datos.fecha ? (
                    <Text style={txt(15, "r", "#5F5A54")}>No hay horas libres en las próximas semanas con este barbero.</Text>
                  ) : (
                    <>
                      <Text style={bebas(26, { letterSpacing: 0.52 })} accessibilityRole="header">{`${may(nombreDia(dia.datos.fecha))} ${numDia(dia.datos.fecha)} · elige hora`}</Text>
                      <HoraGrid horas={dia.datos.horas.map((h) => h.hora)} valor={hora} onCambio={setHora} />
                      <View style={{ justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
                        <Text style={txt(13, "r", "#5F5A54", { flex: 1 })}>{`Primer día con espacio: ${fechaMedia(dia.datos.fecha)}.`}</Text>
                        <Enlace
                          label="Otro día"
                          onPress={() => {
                            setHora(null);
                            setDesde(sumarDias(dia.datos.fecha, 1));
                          }}
                        />
                      </View>
                    </>
                  )}
                </View>
              )}
            </Cuerpo>
          )
        }
      </Consulta>
    </Pantalla>
  );
}

function Alternativas({ titulo, opciones, onElegir }) {
  return (
    <View style={{ flexDirection: "column", gap: 8 }}>
      <Text style={bebas(26, { letterSpacing: 0.52 })}>{titulo}</Text>
      {opciones.length === 0 ? (
        <Text style={txt(15, "r", "#5F5A54")}>No hay alternativas disponibles por ahora.</Text>
      ) : (
        opciones.map((o) => (
          <Pressable
            key={o.id}
            accessibilityRole="button"
            onPress={() => onElegir(o.id)}
            style={{ height: 52, paddingLeft: 14, paddingRight: 14, borderRadius: 12, backgroundColor: "#FFFFFF", alignItems: "center", flexDirection: "row" }}
          >
            <Text style={{ color: "#1A1A1A", fontSize: 16, fontFamily: F.s }}>{o.texto}</Text>
          </Pressable>
        ))
      )}
    </View>
  );
}
