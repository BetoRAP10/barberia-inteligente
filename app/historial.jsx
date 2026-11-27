import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import BottomNav from "../src/components/BottomNav";
import Card from "../src/components/Card";
import Button, { Enlace } from "../src/components/Button";
import StatusLabel from "../src/components/StatusLabel";
import FotoFicha from "../src/components/FotoFicha";
import { Consulta, Vacio } from "../src/components/Estados";
import { Icon } from "../src/theme/icons";
import { bebas, txt } from "../src/theme/tipo";
import { useApi } from "../src/hooks/useApi";
import { getHistorial } from "../src/services/api";
import { dinero } from "../src/lib/formato";
import { fechaCorta, fechaCortaMayus } from "../src/lib/tiempo";

function FilaCita({ cita }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${cita.servicio.nombre}, ${fechaCorta(cita.fecha)} con ${cita.barbero.corto}`}
      onPress={() => router.push({ pathname: "/cita", params: { id: cita.id } })}
      style={{ alignItems: "center", gap: 14, paddingTop: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: "#E6E1D9", flexDirection: "row" }}
    >
      <View style={{ flex: 1, flexDirection: "column", gap: 3 }}>
        <Text style={txt(16, "s")}>{cita.servicio.nombre}</Text>
        <Text style={txt(14, "r", "#5F5A54")}>{`${fechaCorta(cita.fecha)} · ${cita.barbero.corto}${cita.sucursal ? ` · ${cita.sucursal.nombre}` : ""}`}</Text>
      </View>
      {cita.estado === "cancelada" ? (
        <StatusLabel tipo="cancelada" />
      ) : cita.calificacion ? (
        <StatusLabel tipo="confirmada" texto={`${cita.calificacion.estrellas} ★`} />
      ) : (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Calificar ${cita.servicio.nombre} del ${fechaCorta(cita.fecha)}`}
          onPress={() => router.push({ pathname: "/evaluar", params: { id: cita.id } })}
          style={{ height: 40, paddingRight: 14, paddingLeft: 14, borderRadius: 10, backgroundColor: "#EFEBE4", alignItems: "center", gap: 6, flexDirection: "row" }}
        >
          <Icon name="estrella" size={18} color="#1A1A1A" strokeWidth={1.8} />
          <Text style={txt(14, "s")}>Calificar</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

// M-Historial: último corte con su ficha y citas pasadas (RF-M13).
export default function MHistorial() {
  const consulta = useApi(getHistorial);
  return (
    <Pantalla nav={<BottomNav tipo="cliente" activo="historial" />}>
      <Cuerpo padding={[18, 20, 20, 20]} gap={14}>
        <Text style={bebas(40)} accessibilityRole="header">
          Mi historial
        </Text>
        <Consulta consulta={consulta}>
          {({ ultimo, pasadas }) => (
            <>
              {ultimo ? (
                <Card padding={16} gap={14}>
                  <View style={{ gap: 14, flexDirection: "row" }}>
                    <FotoFicha foto={ultimo.ficha.foto?.autorizada ? ultimo.ficha.foto : null} />
                    <View style={{ flex: 1, flexDirection: "column", gap: 6 }}>
                      <Text style={txt(13, "b", "#5F5A54", { letterSpacing: 0.78 })}>{`ÚLTIMO CORTE · ${fechaCortaMayus(ultimo.fecha)}`}</Text>
                      <Text style={txt(17, "b")}>{ultimo.servicio.nombre}</Text>
                      <Text style={txt(14, "r", "#5F5A54")}>{`Con ${ultimo.barbero.corto} · ${dinero(ultimo.precio)}`}</Text>
                      <Text style={txt(14, "r", "#1A1A1A", { lineHeight: 19.6 })}>{ultimo.ficha.resumen}</Text>
                    </View>
                  </View>
                  <Button label="Repetir este corte" alto={50} icono="repetir" rol="link" onPress={() => router.push("/repetir")} />
                  <View style={{ justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
                    <Enlace label="Ver comprobante" tam={13.5} onPress={() => router.push({ pathname: "/comprobante", params: { id: ultimo.id } })} />
                    <Enlace
                      label={ultimo.ficha.foto?.autorizada ? (ultimo.ficha.foto?.uri || ultimo.ficha.foto?.demo ? "Borrar foto" : "Subir foto") : "Autorizar foto"}
                      color={ultimo.ficha.foto?.autorizada && (ultimo.ficha.foto?.uri || ultimo.ficha.foto?.demo) ? "#C62828" : "#1E3A8A"}
                      tam={13.5}
                      onPress={() => router.push({ pathname: "/ficha", params: { id: ultimo.ficha.id } })}
                    />
                  </View>
                </Card>
              ) : (
                <Vacio icono="tijeras" titulo="Aún no hay cortes registrados" texto="Cuando termine tu primera cita, aquí verás tu ficha con notas y foto." />
              )}
              {pasadas.length > 0 && (
                <View style={{ flexDirection: "column" }}>
                  {pasadas.map((c) => (
                    <FilaCita key={c.id} cita={c} />
                  ))}
                </View>
              )}
            </>
          )}
        </Consulta>
      </Cuerpo>
    </Pantalla>
  );
}
