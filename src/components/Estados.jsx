import { ActivityIndicator, Text, View } from "react-native";
import IconBox from "./IconBox";
import Button from "./Button";
import { F, bebas } from "../theme/tipo";

/** Cargando… */
export function Cargando({ texto = "Cargando…" }) {
  return (
    <View style={{ flex: 1, minHeight: 220, alignItems: "center", justifyContent: "center", gap: 12, paddingTop: 40, paddingBottom: 40 }} accessibilityLiveRegion="polite" accessibilityLabel={texto}>
      <ActivityIndicator size="large" color="#C62828" />
      <Text style={{ color: "#5F5A54", fontSize: 15, fontFamily: F.r }}>{texto}</Text>
    </View>
  );
}

/** Sin conexión con reintentar (RNF-15). No muestra SQL ni trazas. */
export function ErrorConexion({ error, onReintentar }) {
  const sinRed = !error || error.codigo === "SIN_CONEXION";
  return (
    <View style={{ flex: 1, minHeight: 280, alignItems: "center", justifyContent: "center", gap: 12, paddingTop: 32, paddingRight: 24, paddingBottom: 32, paddingLeft: 24 }} accessibilityLiveRegion="assertive">
      <IconBox icono="aviso" tam={64} circulo fondo="#FBEAEA" color="#C62828" iconoTam={32} />
      <Text style={bebas(30, { textAlign: "center" })} accessibilityRole="header">
        {sinRed ? "Sin conexión" : "Algo salió mal"}
      </Text>
      <Text style={{ color: "#5F5A54", fontSize: 15, fontFamily: F.r, textAlign: "center", lineHeight: 21.8 }}>
        {sinRed ? "No pudimos hablar con la barbería. Revisa tu internet; no se perdió nada." : error.message}
      </Text>
      {onReintentar ? <Button label="Reintentar" variante="oscuro" alto={50} icono="repetir" onPress={onReintentar} style={{ marginTop: 6 }} /> : null}
    </View>
  );
}

/** Estado vacío («Aún no tienes citas»). */
export function Vacio({ icono = "calendario", titulo, texto, children }) {
  return (
    <View style={{ alignItems: "center", gap: 12, paddingTop: 36, paddingRight: 16, paddingBottom: 24, paddingLeft: 16 }}>
      <IconBox icono={icono} tam={64} circulo fondo="#EFEBE4" color="#5F5A54" iconoTam={30} />
      <Text style={bebas(28, { textAlign: "center" })}>{titulo}</Text>
      {texto ? <Text style={{ color: "#5F5A54", fontSize: 15, fontFamily: F.r, textAlign: "center", lineHeight: 21.8 }}>{texto}</Text> : null}
      {children}
    </View>
  );
}

/** Envuelve una consulta de useApi: muestra cargando / error / contenido. */
export function Consulta({ consulta, children, cargando }) {
  if (consulta.error && consulta.datos === undefined) return <ErrorConexion error={consulta.error} onReintentar={consulta.recargar} />;
  if (consulta.cargando && consulta.datos === undefined) return cargando || <Cargando />;
  return children(consulta.datos);
}
