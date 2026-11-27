import { Text, View } from "react-native";
import { Icon } from "../theme/icons";
import { txt } from "../theme/tipo";

/** Fila «ícono · etiqueta ······ valor» del resumen de la cita. */
export default function FilaResumen({ icono, etiqueta, valor }) {
  return (
    <View style={{ alignItems: "center", gap: 12, flexDirection: "row" }}>
      <Icon name={icono} size={22} color="#5F5A54" strokeWidth={1.8} />
      <Text style={txt(15, "r", "#5F5A54", { flex: 1 })}>{etiqueta}</Text>
      <Text style={txt(15, "s", "#1A1A1A", { flexShrink: 1, textAlign: "right" })}>{valor}</Text>
    </View>
  );
}
