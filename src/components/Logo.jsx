import { Text, View } from "react-native";
import { Icon } from "../theme/icons";
import { F, sombra } from "../theme/tipo";

/** Marca «Barbería INTELIGENTE» en sus tres tamaños del mockup. */
export default function Logo({ variante = "mini" }) {
  if (variante === "grande") {
    return (
      <View style={{ flexDirection: "column", alignItems: "center", gap: 14, paddingTop: 8 }} accessible accessibilityRole="header" accessibilityLabel="Barbería Inteligente">
        <View style={{ width: 88, height: 88, borderRadius: 9999, backgroundColor: "#FFFFFF", ...sombra, shadowRadius: 3, shadowOpacity: 0.1, alignItems: "center", justifyContent: "center", flexDirection: "row" }}>
          <Icon name="poste" size={50} color="#C62828" strokeWidth={1.6} />
        </View>
        <View style={{ flexDirection: "column", alignItems: "center" }}>
          <Text style={{ color: "#1A1A1A", textAlign: "center", fontSize: 46, fontFamily: F.logo, lineHeight: 41.4 }}>Barbería</Text>
          <Text style={{ color: "#C62828", textAlign: "center", fontSize: 22, fontFamily: F.bebas, letterSpacing: 7.04, lineHeight: 19.8 }}>INTELIGENTE</Text>
        </View>
      </View>
    );
  }
  const medio = variante === "medio";
  return (
    <View style={{ alignItems: "center", gap: medio ? 9 : 7, flexDirection: "row" }} accessible accessibilityLabel="Barbería Inteligente">
      <Icon name="poste" size={medio ? 31 : 23} color="#C62828" strokeWidth={1.8} />
      <View style={{ flexDirection: "column" }}>
        <Text style={{ color: "#1A1A1A", fontSize: medio ? 28 : 21, fontFamily: F.logo, lineHeight: medio ? 25.2 : 18.9 }}>Barbería</Text>
        <Text style={{ color: "#C62828", fontSize: medio ? 16 : 12, fontFamily: F.bebas, letterSpacing: medio ? 4.48 : 3.36, lineHeight: medio ? 14.4 : 10.8 }}>INTELIGENTE</Text>
      </View>
    </View>
  );
}
