import { ActivityIndicator, Pressable, Text } from "react-native";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";

// Variantes del mockup. Solo debe haber UNA acción principal (roja) por pantalla.
const VARIANTES = {
  primario: { backgroundColor: "#C62828", color: "#FFFFFF" },
  oscuro: { backgroundColor: "#141414", color: "#FFFFFF" },
  contorno: { backgroundColor: "transparent", color: "#1A1A1A", borderWidth: 1, borderStyle: "solid", borderColor: "#E6E1D9" },
  contornoOscuro: { backgroundColor: "#FFFFFF", color: "#1A1A1A", borderWidth: 1.5, borderStyle: "solid", borderColor: "#1A1A1A" },
};

/** Botón de ancho completo (56 px por defecto, como en el mockup). */
export default function Button({
  label,
  variante = "primario",
  alto = 56,
  icono,
  iconoTam = 22,
  textoTam = 17,
  onPress,
  disabled = false,
  cargando = false,
  accessibilityLabel,
  rol = "button",
  style,
}) {
  const { color, ...fondo } = VARIANTES[variante];
  const inactivo = disabled || cargando;
  return (
    <Pressable
      accessibilityRole={rol}
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: inactivo, busy: cargando }}
      disabled={inactivo}
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: "100%",
          height: alto,
          paddingTop: 0,
          paddingRight: 20,
          paddingBottom: 0,
          paddingLeft: 20,
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          borderRadius: 12,
          borderWidth: 0,
          flexDirection: "row",
          ...fondo,
          opacity: disabled && !cargando ? 0.5 : pressed ? 0.88 : 1,
        },
        style,
      ]}
    >
      {cargando ? <ActivityIndicator color={color} /> : icono ? <Icon name={icono} size={iconoTam} color={color} strokeWidth={2} /> : null}
      <Text style={{ color, fontSize: textoTam, textDecorationLine: "none", fontFamily: F.s }}>{label}</Text>
    </Pressable>
  );
}

/** Botón pequeño gris de las tarjetas («Cambiar», «Cancelar»). */
export function BotonSuave({ label, onPress, color = "#1A1A1A", alto = 44, icono, rol = "button", style, accessibilityLabel }) {
  return (
    <Pressable
      accessibilityRole={rol}
      accessibilityLabel={accessibilityLabel || label}
      onPress={onPress}
      style={({ pressed }) => [
        { flex: 1, height: alto, borderWidth: 0, borderRadius: 10, backgroundColor: "#EFEBE4", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6, opacity: pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {icono && <Icon name={icono} size={18} color={color} strokeWidth={1.8} />}
      <Text style={{ color, fontSize: icono ? 14 : 15, textDecorationLine: "none", fontFamily: F.s }}>{label}</Text>
    </Pressable>
  );
}

/** Enlace azul subrayado («Cambiar», «Ver comprobante»). */
export function Enlace({ label, onPress, color = "#1E3A8A", tam = 14, style, padding = [8, 0, 8, 0] }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={{ paddingTop: padding[0], paddingRight: padding[1], paddingBottom: padding[2], paddingLeft: padding[3], ...style }}
    >
      <Text style={{ color, fontSize: tam, textDecorationLine: "underline", fontFamily: F.s }}>{label}</Text>
    </Pressable>
  );
}
