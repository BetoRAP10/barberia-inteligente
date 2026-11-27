import { View, Text } from "react-native";
import { Icon } from "../theme/icons";

// Aviso para quien abra una ruta del superadmin desde el celular
export default function SoloWeb() {
  return (
    <View style={{ flex: 1, backgroundColor: "#F6F3EE", alignItems: "center", justifyContent: "center", padding: 32, gap: 14 }}>
      <Icon name="candado" size={48} color="#C62828" />
      <Text style={{ fontFamily: "BebasNeue_400Regular", fontSize: 34, color: "#1A1A1A", textAlign: "center" }}>
        Este panel es solo del superadmin
      </Text>
      <Text style={{ fontFamily: "Inter_400Regular", fontSize: 16, color: "#5F5A54", textAlign: "center" }}>
        El panel de administración se abre en el navegador de una computadora.
      </Text>
    </View>
  );
}
