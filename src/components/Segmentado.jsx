import { Pressable, Text, View } from "react-native";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";

/** Selector segmentado gris (Entrar / Crear cuenta, Cortes / Barba / Paquetes, Próximas / Pasadas). */
export default function Segmentado({ opciones, valor, onCambio, alto = 44, pesoInactivo = "m", etiqueta, style }) {
  return (
    <View
      style={[{ backgroundColor: "#EFEBE4", borderRadius: 12, paddingTop: 4, paddingRight: 4, paddingBottom: 4, paddingLeft: 4, flexDirection: "row" }, style]}
      accessibilityLabel={etiqueta}
      accessibilityRole="tablist"
    >
      {opciones.map((o) => {
        const sel = o.valor === valor;
        const color = sel ? "#1A1A1A" : "#5F5A54";
        return (
          <Pressable
            key={o.valor}
            accessibilityRole="tab"
            accessibilityState={{ selected: sel }}
            onPress={() => onCambio(o.valor)}
            style={{ flex: 1, height: alto, borderWidth: 0, borderRadius: 9, backgroundColor: sel ? "#FFFFFF" : "transparent", alignItems: "center", justifyContent: "center", gap: 6, flexDirection: "row" }}
          >
            {o.icono ? <Icon name={o.icono} size={18} color={color} strokeWidth={1.8} /> : null}
            <Text style={{ color, fontSize: 15, fontFamily: sel ? F.b : F[pesoInactivo] }}>{o.etiqueta}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
