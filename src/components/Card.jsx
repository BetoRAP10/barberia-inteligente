import { View } from "react-native";
import { sombra } from "../theme/tipo";

/** Tarjeta blanca con la sombra suave del mockup. */
export default function Card({ children, padding = 20, gap = 14, radio = 16, conSombra = true, style, ...resto }) {
  return (
    <View
      style={[
        { backgroundColor: "#FFFFFF", borderRadius: radio, paddingTop: padding, paddingRight: padding, paddingBottom: padding, paddingLeft: padding, flexDirection: "column", gap },
        conSombra && sombra,
        style,
      ]}
      {...resto}
    >
      {children}
    </View>
  );
}
