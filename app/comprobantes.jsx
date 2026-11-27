import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import IconBox from "../src/components/IconBox";
import { Consulta, Vacio } from "../src/components/Estados";
import { Icon } from "../src/theme/icons";
import { txt } from "../src/theme/tipo";
import { useApi } from "../src/hooks/useApi";
import { getComprobantes } from "../src/services/api";
import { dinero } from "../src/lib/formato";
import { fechaCorta, fechaDe } from "../src/lib/tiempo";

// Lista de mis comprobantes: solo los propios (RF-M10).
export default function MComprobantes() {
  const consulta = useApi(getComprobantes);
  return (
    <Pantalla>
      <Encabezado titulo="Mis comprobantes" volverA="/perfil" />
      <Cuerpo padding={[8, 20, 20, 20]} gap={0}>
        <Consulta consulta={consulta}>
          {(lista) =>
            lista.length === 0 ? (
              <Vacio icono="recibo" titulo="Aún no tienes comprobantes" texto="Cuando pagues una cita, aquí aparece su comprobante." />
            ) : (
              lista.map((p) => (
                <Pressable
                  key={p.id}
                  accessibilityRole="link"
                  accessibilityLabel={`${p.cita.servicio.nombre}, ${dinero(p.monto)}, folio ${p.folio}`}
                  onPress={() => router.push({ pathname: "/comprobante", params: { id: p.citaId } })}
                  style={{ alignItems: "center", gap: 14, paddingTop: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: "#E6E1D9", flexDirection: "row" }}
                >
                  <IconBox icono="recibo" tam={44} />
                  <View style={{ flex: 1, flexDirection: "column", gap: 3 }}>
                    <Text style={txt(16, "s")}>{p.cita.servicio.nombre}</Text>
                    <Text style={txt(14, "r", "#5F5A54")}>{`Pagado el ${fechaCorta(fechaDe(p.fecha))} · ${p.folio}`}</Text>
                  </View>
                  <Text style={txt(16, "b")}>{dinero(p.monto)}</Text>
                  <Icon name="siguiente" size={20} color="#5F5A54" />
                </Pressable>
              ))
            )
          }
        </Consulta>
      </Cuerpo>
    </Pantalla>
  );
}
