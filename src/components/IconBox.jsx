import { View } from "react-native";
import { Icon } from "../theme/icons";

/** Ícono dentro de un cuadro o círculo de color. */
export default function IconBox({ icono, tam = 44, radio = 12, fondo = "#EFEBE4", color = "#1A1A1A", iconoTam, grosor = 1.8, circulo = false, style }) {
  return (
    <View
      style={[
        { width: tam, height: tam, flexGrow: 0, flexShrink: 0, borderRadius: circulo ? 9999 : radio, backgroundColor: fondo, alignItems: "center", justifyContent: "center", flexDirection: "row" },
        style,
      ]}
    >
      <Icon name={icono} size={iconoTam || Math.round(tam / 2)} color={color} strokeWidth={grosor} />
    </View>
  );
}
