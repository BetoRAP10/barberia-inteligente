import { Image, Text, View } from "react-native";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";

/** Recuadro de la foto de la ficha (foto real o marcador «Tu foto»). */
export default function FotoFicha({ foto, ancho = 104, alto = 124, radio = 12, texto = "Tu foto" }) {
  return (
    <View
      style={{ width: ancho, height: alto, flexGrow: 0, flexShrink: 0, borderRadius: radio, backgroundColor: "#EFEBE4", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, overflow: "hidden" }}
      accessibilityLabel={foto?.uri ? "Foto de tu corte" : texto}
    >
      {foto?.uri ? (
        <Image source={{ uri: foto.uri }} style={{ width: ancho, height: alto }} resizeMode="cover" />
      ) : (
        <>
          <Icon name="camara" size={alto > 100 ? 28 : 26} color="#5F5A54" strokeWidth={1.6} />
          {texto ? <Text style={{ color: "#5F5A54", fontSize: 12, fontFamily: F.r }}>{texto}</Text> : null}
        </>
      )}
    </View>
  );
}
