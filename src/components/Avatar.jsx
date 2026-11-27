import { Image, Text, View } from "react-native";
import { F } from "../theme/tipo";
import { iniciales } from "../lib/formato";
import { oculto } from "../lib/a11y";

/** Círculo con iniciales (o foto). Negro por defecto, como en el mockup. */
export default function Avatar({ nombre, texto, tam = 44, fondo = "#141414", color = "#FFFFFF", tamTexto, uri, style }) {
  return (
    <View
      style={[
        { width: tam, height: tam, flexGrow: 0, flexShrink: 0, borderRadius: 9999, backgroundColor: fondo, alignItems: "center", justifyContent: "center", flexDirection: "row", overflow: "hidden" },
        style,
      ]}
      {...oculto}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: tam, height: tam }} />
      ) : (
        <Text style={{ color, fontSize: tamTexto || Math.round(tam * 0.35), fontFamily: F.b, textAlign: "center" }}>{texto || iniciales(nombre)}</Text>
      )}
    </View>
  );
}
