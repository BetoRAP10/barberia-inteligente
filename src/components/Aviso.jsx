import { Text, View } from "react-native";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";

const TIPOS = {
  error: { fondo: "#FBEAEA", color: "#C62828", icono: "aviso" },
  aviso: { fondo: "#FBF1E0", color: "#A15C07", icono: "reloj" },
  info: { fondo: "#E8EDF8", color: "#1E3A8A", icono: "listo" },
  exito: { fondo: "#E8F3E9", color: "#2E7D32", icono: "listo" },
};

/** Recuadro de aviso con ícono + texto (como «Correo o contraseña incorrectos.»). */
export default function Aviso({ tipo = "error", children, icono, style }) {
  const t = TIPOS[tipo];
  return (
    <View
      style={[{ gap: 10, alignItems: "center", paddingTop: 12, paddingRight: 14, paddingBottom: 12, paddingLeft: 14, borderRadius: 12, backgroundColor: t.fondo, flexDirection: "row" }, style]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <Icon name={icono || t.icono} size={20} color={t.color} strokeWidth={2} />
      <Text style={{ flex: 1, color: t.color, fontSize: 14, fontFamily: F.s, lineHeight: 19.6 }}>{children}</Text>
    </View>
  );
}

/** Insignia «MODO PRUEBA» de Stripe. */
export function ModoPrueba() {
  return (
    <View style={{ alignItems: "center", gap: 6, paddingTop: 4, paddingRight: 10, paddingBottom: 4, paddingLeft: 10, borderRadius: 6, backgroundColor: "#FBF1E0", flexDirection: "row" }}>
      <Text style={{ color: "#A15C07", fontSize: 12, fontFamily: F.b, letterSpacing: 0.72 }}>MODO PRUEBA</Text>
    </View>
  );
}
