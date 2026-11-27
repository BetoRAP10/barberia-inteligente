import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Pantalla, { Cuerpo } from "../../src/components/Pantalla";
import BottomNav from "../../src/components/BottomNav";
import Avatar from "../../src/components/Avatar";
import Card from "../../src/components/Card";
import Button from "../../src/components/Button";
import Aviso from "../../src/components/Aviso";
import StatusLabel, { EstadosCita } from "../../src/components/StatusLabel";
import { DiaSelector } from "../../src/components/Selectores";
import { Cargando, Consulta, Vacio } from "../../src/components/Estados";
import { Icon } from "../../src/theme/icons";
import { bebas, txt } from "../../src/theme/tipo";
import { useApi, useAccion } from "../../src/hooks/useApi";
import { useSesion } from "../../src/context/Sesion";
import { getAgendaBarbero, getDias, marcarTerminada } from "../../src/services/api";
import { hoy } from "../../src/lib/tiempo";

// B-Agenda: solo citas asignadas a este barbero. Ve si están pagadas, pero no importes ni fotos (D-03).
export default function BAgenda() {
  const { sesion } = useSesion();
  const dias = useApi(() => getDias({ cuantos: 5 }), []);
  const [fecha, setFecha] = useState(null);
  const [selId, setSelId] = useState(null);
  const dia = fecha || dias.datos?.[0] || hoy();
  const agenda = useApi(() => getAgendaBarbero(dia), [dia]);
  const terminar = useAccion(marcarTerminada);

  const datos = agenda.datos;
  const seleccion = datos?.items.find((i) => i.tipo === "cita" && i.id === selId) || datos?.siguiente;

  return (
    <Pantalla nav={<BottomNav tipo="barbero" activo="agenda" />}>
      <Cuerpo padding={[18, 20, 16, 20]} gap={16}>
        <View style={{ justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
          <View style={{ flexDirection: "column", flex: 1, minWidth: 0 }}>
            <Text style={bebas(40)} accessibilityRole="header">
              Mi agenda
            </Text>
            {datos?.sucursal ? <Text style={txt(14, "r", "#5F5A54")}>{`Sucursal ${datos.sucursal.nombre}`}</Text> : null}
          </View>
          <Avatar nombre={sesion?.nombre} tam={44} />
        </View>
        {dias.datos ? (
          <DiaSelector
            dias={dias.datos}
            valor={dia}
            compacto
            conHoy
            onCambio={(f) => {
              setFecha(f);
              setSelId(null);
            }}
          />
        ) : (
          <Cargando />
        )}
        <Consulta consulta={agenda}>
          {(d) => {
            const citas = d.items.filter((i) => i.tipo === "cita");
            if (citas.length === 0 && d.items.length === 0) return <Vacio icono="calendario" titulo="Sin citas este día" texto="Cuando alguien agende contigo, aparecerá aquí." />;
            return (
              <>
                {seleccion ? (
                  <Card padding={18} gap={10}>
                    <Text style={txt(12, "b", "#C62828", { letterSpacing: 1.2 })}>{`${seleccion.id === d.siguiente?.id ? "SIGUIENTE" : "CITA"} · ${seleccion.hora}`}</Text>
                    <View style={{ alignItems: "center", gap: 12, flexDirection: "row" }}>
                      <Avatar nombre={seleccion.cliente.nombre} tam={48} fondo="#EFEBE4" color="#1A1A1A" />
                      <View style={{ flexDirection: "column", gap: 2, flex: 1 }}>
                        <Text style={txt(18, "b")}>{seleccion.cliente.nombre}</Text>
                        <Text style={txt(14, "r", "#5F5A54")}>{`${seleccion.servicio.nombre} · ${seleccion.duracion} min`}</Text>
                      </View>
                    </View>
                    <EstadosCita cita={seleccion} tam="s" />
                    {seleccion.indicaciones ? (
                      <Text style={txt(15, "r", "#1A1A1A", { paddingTop: 12, paddingRight: 14, paddingBottom: 12, paddingLeft: 14, borderRadius: 12, backgroundColor: "#EFEBE4", lineHeight: 21 })}>
                        {`«${seleccion.indicaciones}»`}
                      </Text>
                    ) : null}
                    {seleccion.origen === "repetir" ? <StatusLabel tipo="info" icono="repetir" texto="Repite su último corte" tam="s" /> : null}
                    {terminar.error ? <Aviso tipo="error">{terminar.error.codigo === "SIN_CONEXION" ? "No hay conexión. Intenta de nuevo." : terminar.error.message}</Aviso> : null}
                    {seleccion.estado === "confirmada" ? (
                      <Button label="Marcar como terminada" variante="oscuro" alto={50} textoTam={16} icono="check" cargando={terminar.enviando} onPress={() => terminar.ejecutar(seleccion.id).catch(() => {})} />
                    ) : seleccion.estado === "por_confirmar" ? (
                      <Text style={txt(13, "r", "#5F5A54")}>Se podrá terminar cuando el pago quede confirmado.</Text>
                    ) : null}
                  </Card>
                ) : null}
                <View style={{ flexDirection: "column" }}>
                  {d.items
                    .filter((i) => i.id !== seleccion?.id)
                    .map((i) =>
                      i.tipo === "bloqueo" ? (
                        <View key={i.id} style={{ alignItems: "center", gap: 14, paddingTop: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: "#E6E1D9", flexDirection: "row" }}>
                          <Text style={txt(16, "b", "#1A1A1A", { width: 54, flexGrow: 0, flexShrink: 0 })}>{i.hora}</Text>
                          <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
                            <Text style={txt(16, "s")}>{i.motivo}</Text>
                            <Text style={txt(14, "r", "#5F5A54")}>{`Bloqueado hasta ${i.fin}`}</Text>
                          </View>
                          <StatusLabel tipo="bloqueado" tam="s" />
                        </View>
                      ) : (
                        <Pressable
                          key={i.id}
                          accessibilityRole="button"
                          accessibilityLabel={`${i.hora}, ${i.cliente.nombre}, ${i.servicio.nombre}`}
                          onPress={() => setSelId(i.id)}
                          style={{ alignItems: "center", gap: 14, paddingTop: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: "#E6E1D9", flexDirection: "row", opacity: i.estado === "terminada" ? 0.55 : 1 }}
                        >
                          <Text style={txt(16, "b", "#1A1A1A", { width: 54, flexGrow: 0, flexShrink: 0 })}>{i.hora}</Text>
                          <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
                            <Text style={txt(16, "s")}>{i.cliente.nombre}</Text>
                            <Text style={txt(14, "r", "#5F5A54")}>{i.servicio.nombre}</Text>
                          </View>
                          {i.estado === "terminada" ? (
                            <StatusLabel tipo="terminada" tam="s" />
                          ) : i.estado === "por_confirmar" ? (
                            <StatusLabel tipo="en_proceso" texto="Pago en proceso" tam="s" />
                          ) : (
                            <Icon name="siguiente" size={20} color="#5F5A54" />
                          )}
                        </Pressable>
                      ),
                    )}
                </View>
              </>
            );
          }}
        </Consulta>
      </Cuerpo>
    </Pantalla>
  );
}
