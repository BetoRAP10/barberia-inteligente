import { colors } from "./tokens";

// Familias de fuente cargadas en app/_layout.jsx
export const F = {
  r: "Inter_400Regular",
  m: "Inter_500Medium",
  s: "Inter_600SemiBold",
  b: "Inter_700Bold",
  bebas: "BebasNeue_400Regular",
  logo: "Yellowtail_400Regular",
};

/** Estilo de texto Inter: txt(15, "s", colors.gris) */
export const txt = (fontSize, peso = "r", color = colors.tinta, extra = {}) => ({ color, fontSize, fontFamily: F[peso], ...extra });

/** Título Bebas Neue con el espaciado del mockup (2 % del tamaño). */
export const bebas = (fontSize, { color = colors.tinta, espaciado = true, ...extra } = {}) => ({
  color,
  fontSize,
  fontFamily: F.bebas,
  lineHeight: fontSize,
  ...(espaciado ? { letterSpacing: Math.round(fontSize * 0.02 * 100) / 100 } : {}),
  ...extra,
});

export const sombra = {
  shadowColor: "#1A1A1A",
  shadowOffset: { width: 0, height: 1 },
  shadowRadius: 2,
  shadowOpacity: 0.06,
  elevation: 1,
};

export const fila = { flexDirection: "row", alignItems: "center" };
