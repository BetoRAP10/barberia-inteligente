import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";

/** Fila «‹ Título» con barra de pasos opcional (Paso 1 de 3). */
export default function Encabezado({ titulo, volverA = "/inicio", paso, total = 3, onVolver }) {
  const volver = () => {
    if (onVolver) return onVolver();
    if (router.canGoBack()) router.back();
    else router.replace(volverA);
  };
  return (
    <View style={{ flexDirection: "column", gap: 14, paddingTop: 14, paddingRight: 20, paddingBottom: 4, paddingLeft: 20 }}>
      <View style={{ alignItems: "center", gap: 8, flexDirection: "row" }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Regresar"
          style={{ width: 44, height: 44, marginLeft: -10, alignItems: "center", justifyContent: "center", borderRadius: 9999, flexDirection: "row" }}
          onPress={volver}
        >
          <Icon name="atras" size={26} color="#1A1A1A" strokeWidth={2} />
        </Pressable>
        <Text style={{ color: "#1A1A1A", fontSize: 16, fontFamily: F.s }} accessibilityRole="header">
          {titulo}
        </Text>
      </View>
      {paso ? (
        <View style={{ flexDirection: "column", gap: 8 }} accessible accessibilityLabel={`Paso ${paso} de ${total}`}>
          <Text style={{ color: "#5F5A54", fontSize: 13, fontFamily: F.s }}>{`Paso ${paso} de ${total}`}</Text>
          <View style={{ gap: 6, flexDirection: "row" }}>
            {Array.from({ length: total }, (_, i) => (
              <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i < paso ? "#C62828" : "#E6E1D9" }} />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}
