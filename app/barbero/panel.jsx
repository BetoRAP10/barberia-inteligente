import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../../src/components/Pantalla";
import BottomNav from "../../src/components/BottomNav";
import Avatar from "../../src/components/Avatar";
import Card from "../../src/components/Card";
import IconBox from "../../src/components/IconBox";
import { Consulta } from "../../src/components/Estados";
import { Icon } from "../../src/theme/icons";
import { bebas, txt } from "../../src/theme/tipo";
import { useApi } from "../../src/hooks/useApi";
import { getPanelBarbero } from "../../src/services/api";
import { estrellasTexto, primerNombre, unDecimal } from "../../src/lib/formato";
import { fechaCortaMayus, fechaDe } from "../../src/lib/tiempo";

function Dato({ icono, color, valor, texto }) {
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <Card padding={20} gap={6}>
        <Icon name={icono} size={26} color={color} strokeWidth={1.8} />
        <Text style={bebas(48)}>{valor}</Text>
        <Text style={txt(14, "r", "#5F5A54")}>{texto}</Text>
      </Card>
    </View>
  );
}

// B-Panel: indicadores solo de sus servicios; sin ingresos de la barbería (RF-M20).
export default function BPanel() {
  const consulta = useApi(getPanelBarbero);
  return (
    <Pantalla nav={<BottomNav tipo="barbero" activo="panel" />}>
      <Consulta consulta={consulta}>
        {(p) => (
          <Cuerpo padding={[18, 20, 16, 20]} gap={18}>
            <View style={{ justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
              <View style={{ flexDirection: "column", gap: 4 }}>
                <Text style={bebas(44)} accessibilityRole="header">{`Hola, ${primerNombre(p.barbero.nombre)}`}</Text>
                <Text style={txt(16, "r", "#5F5A54", { lineHeight: 23.2 })}>Así va tu semana.</Text>
              </View>
              <Avatar nombre={p.barbero.nombre} tam={48} />
            </View>
            <Pressable
              accessibilityRole="link"
              style={{ alignItems: "center", gap: 16, paddingTop: 22, paddingRight: 20, paddingBottom: 22, paddingLeft: 20, borderRadius: 18, backgroundColor: "#C62828", flexDirection: "row" }}
              onPress={() => router.push("/barbero/agenda")}
            >
              <IconBox icono="calendario" tam={56} circulo fondo="rgba(255,255,255,0.16)" color="#FFFFFF" iconoTam={28} />
              <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
                <Text style={bebas(32, { color: "#FFFFFF", espaciado: false })}>{p.citasHoy === 1 ? "1 cita hoy" : `${p.citasHoy} citas hoy`}</Text>
                <Text style={txt(14, "r", "#FFFFFF", { opacity: 0.9 })}>{p.siguiente ? `La siguiente: ${p.siguiente.hora} · ${primerNombre(p.siguiente.cliente)}` : "Ya no tienes más citas hoy"}</Text>
              </View>
              <Icon name="siguiente" size={26} color="#FFFFFF" strokeWidth={2.2} />
            </Pressable>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <Dato icono="tijeras" color="#1A1A1A" valor={String(p.cortesSemana)} texto="cortes esta semana" />
              <Dato icono="estrella" color="#C4880F" valor={p.promedio == null ? "—" : unDecimal(p.promedio)} texto={p.promedio == null ? "sin calificaciones" : "tu calificación"} />
            </View>
            <Card padding={20} gap={8}>
              {p.ultimo ? (
                <>
                  <Text style={txt(12, "b", "#5F5A54", { letterSpacing: 1.2 })}>{`ÚLTIMO COMENTARIO · ${fechaCortaMayus(fechaDe(p.ultimo.fecha))}`}</Text>
                  <Text style={txt(20, "r", "#C4880F", { letterSpacing: 3 })} accessibilityLabel={`${p.ultimo.estrellas} de 5 estrellas`}>
                    {estrellasTexto(p.ultimo.estrellas)}
                  </Text>
                  <Text style={txt(16, "r", "#1A1A1A", { lineHeight: 23.2 })}>{p.ultimo.comentario ? `«${p.ultimo.comentario}»` : "Sin comentario."}</Text>
                </>
              ) : (
                <Text style={txt(15, "r", "#5F5A54")}>Aún no tienes calificaciones. Sin datos.</Text>
              )}
            </Card>
          </Cuerpo>
        )}
      </Consulta>
    </Pantalla>
  );
}
