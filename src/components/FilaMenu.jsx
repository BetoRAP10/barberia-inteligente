import { Pressable, Text } from "react-native";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";

/** Fila de menú con borde superior («Cambiar contraseña ›», «Cerrar sesión»). */
export default function FilaMenu({ icono, texto, onPress, peligro = false }) {
  const color = peligro ? "#C62828" : "#1A1A1A";
  return (
    <Pressable
      accessibilityRole={peligro ? "button" : "link"}
      onPress={onPress}
      style={{ alignItems: "center", gap: 12, paddingTop: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: "#E6E1D9", flexDirection: "row" }}
    >
      <Icon name={icono} size={22} color={color} strokeWidth={1.8} />
      <Text style={{ flex: peligro ? 0 : 1, color, fontSize: 15, textDecorationLine: "none", fontFamily: peligro ? F.s : F.r }}>{texto}</Text>
      {!peligro && <Icon name="siguiente" size={20} color="#5F5A54" strokeWidth={1.8} />}
    </Pressable>
  );
}
