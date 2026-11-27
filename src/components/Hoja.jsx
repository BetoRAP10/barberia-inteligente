import { Pressable, View } from "react-native";

/** Hoja inferior sobre un fondo oscuro (confirmaciones). Tocar fuera la cierra. */
export default function Hoja({ visible, onCerrar, etiqueta, children }) {
  if (!visible) return null;
  return (
    <View style={{ position: "absolute", left: 0, bottom: 0, right: 0, top: 0, flexDirection: "column", justifyContent: "flex-end" }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
        onPress={onCerrar}
        style={{ position: "absolute", left: 0, bottom: 0, right: 0, top: 0, backgroundColor: "rgba(20,20,20,0.55)" }}
      />
      <View
        style={{ backgroundColor: "#FFFFFF", borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingTop: 12, paddingRight: 22, paddingBottom: 30, paddingLeft: 22, flexDirection: "column", gap: 14 }}
        accessibilityLabel={etiqueta}
        accessibilityViewIsModal
        aria-modal
        role="dialog"
      >
        <View style={{ alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: "#E6E1D9" }} />
        {children}
      </View>
    </View>
  );
}
