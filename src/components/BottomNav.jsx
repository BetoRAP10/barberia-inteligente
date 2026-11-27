import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";

const MENUS = {
  cliente: [
    { clave: "inicio", ruta: "/inicio", icono: "inicio", texto: "Inicio" },
    { clave: "citas", ruta: "/citas", icono: "calendario", texto: "Mis citas" },
    { clave: "historial", ruta: "/historial", icono: "tijeras", texto: "Historial" },
    { clave: "barberia", ruta: "/barberia", icono: "tienda", texto: "Barbería" },
  ],
  barbero: [
    { clave: "agenda", ruta: "/barbero/agenda", icono: "calendario", texto: "Agenda" },
    { clave: "panel", ruta: "/barbero/panel", icono: "grafica", texto: "Mi panel" },
    { clave: "perfil", ruta: "/barbero/perfil", icono: "usuario", texto: "Perfil" },
  ],
};

/** Barra inferior de la app: cliente (4 secciones) o barbero (3). */
export default function BottomNav({ tipo = "cliente", activo }) {
  return (
    <View
      style={{ flexGrow: 0, flexShrink: 0, backgroundColor: "#FFFFFF", borderTopWidth: 1, borderTopColor: "#E6E1D9", paddingTop: 4, paddingRight: 8, paddingBottom: 14, paddingLeft: 8, flexDirection: "row" }}
      accessibilityLabel="Menú"
      accessibilityRole="tablist"
    >
      {MENUS[tipo].map((m) => {
        const sel = m.clave === activo;
        const color = sel ? "#C62828" : "#5F5A54";
        return (
          <Pressable
            key={m.clave}
            accessibilityRole="tab"
            accessibilityState={{ selected: sel }}
            accessibilityLabel={m.texto}
            style={{ flex: 1, height: 64, flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}
            onPress={() => (sel ? router.replace(m.ruta) : router.push(m.ruta))}
          >
            <Icon name={m.icono} size={26} color={color} strokeWidth={sel ? 2 : 1.7} />
            <Text style={{ color, fontSize: 12, textDecorationLine: "none", fontFamily: sel ? F.b : F.m }}>{m.texto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
