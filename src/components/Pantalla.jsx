import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Stripe from "./Stripe";

/**
 * Estructura común de cada pantalla móvil: franja de poste, contenido con scroll,
 * pie fijo opcional (botón principal), barra inferior opcional y capa encima (hojas).
 */
export default function Pantalla({ children, pie, nav, encima, scrollRef }) {
  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: "#F6F3EE" }}>
      <View style={{ backgroundColor: "#F6F3EE", flexDirection: "column", overflow: "hidden", position: "relative", flex: 1 }}>
        <Stripe height={6} />
        <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        {pie ? <Pie>{pie}</Pie> : null}
        {nav}
        {encima}
      </View>
    </SafeAreaView>
  );
}

/** Pie blanco con el botón principal. */
export function Pie({ children }) {
  return (
    <View
      style={{
        flexGrow: 0,
        flexShrink: 0,
        paddingTop: 14,
        paddingRight: 20,
        paddingBottom: 22,
        paddingLeft: 20,
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#E6E1D9",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {children}
    </View>
  );
}

/** Contenedor del cuerpo con el padding del mockup. */
export function Cuerpo({ children, padding = [18, 20, 20, 20], gap = 14, flex = true, centrado = false, style }) {
  return (
    <View
      style={[
        { paddingTop: padding[0], paddingRight: padding[1], paddingBottom: padding[2], paddingLeft: padding[3], flexDirection: "column", gap },
        flex && { flex: 1 },
        centrado && { alignItems: "center" },
        style,
      ]}
    >
      {children}
    </View>
  );
}
