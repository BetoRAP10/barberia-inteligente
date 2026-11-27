import { useState } from "react";
import { Linking, Pressable, Text, TextInput, View } from "react-native";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import BottomNav from "../src/components/BottomNav";
import Card from "../src/components/Card";
import Button from "../src/components/Button";
import StatusLabel from "../src/components/StatusLabel";
import Aviso from "../src/components/Aviso";
import { Consulta } from "../src/components/Estados";
import { Icon } from "../src/theme/icons";
import { F, bebas, sombra, txt } from "../src/theme/tipo";
import { useApi, useAccion } from "../src/hooks/useApi";
import { enviarMensaje, getBarberia } from "../src/services/api";
import { MSG } from "../src/logic/validaciones";

const urlMapa = (direccion) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;

/** Una sucursal: dirección, teléfono, horario, y botones para llegar o llamar a esa sucursal. */
function TarjetaSucursal({ sucursal: s, abrir }) {
  const lineas = (s.horarioTexto || "").split("\n").filter(Boolean);
  return (
    <Card padding={16} gap={12}>
      <Text style={bebas(26)} accessibilityRole="header">{`Sucursal ${s.nombre}`}</Text>
      <View style={{ gap: 12, alignItems: "center", flexDirection: "row" }}>
        <Icon name="ubicacion" size={22} color="#5F5A54" />
        <Text style={txt(15, "r", "#1A1A1A", { flex: 1 })} selectable>
          {s.direccion}
        </Text>
      </View>
      <View style={{ gap: 12, alignItems: "center", flexDirection: "row" }}>
        <Icon name="telefono" size={22} color="#5F5A54" />
        <Text style={txt(15, "r", "#1A1A1A", { flex: 1 })} selectable>
          {s.telefono}
        </Text>
      </View>
      {lineas.length ? (
        <View style={{ gap: 12, alignItems: "flex-start", flexDirection: "row" }}>
          <Icon name="reloj" size={22} color="#5F5A54" />
          <Text style={txt(15, "r", "#1A1A1A", { lineHeight: 22.5, flex: 1 })}>
            {lineas.map((l, i) => (
              <Text key={i} style={/cerrad/i.test(l) ? txt(15, "s", "#C62828", { lineHeight: 22.5 }) : undefined}>
                {`${l}${i < lineas.length - 1 ? "\n" : ""}`}
              </Text>
            ))}
          </Text>
        </View>
      ) : null}
      {/* Si no caben lado a lado (pantallas angostas), cada botón ocupa su propio renglón. */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 2 }}>
        <View style={{ flexGrow: 1.3, flexShrink: 0, flexBasis: 160 }}>
          <Button
            label="Cómo llegar"
            variante="oscuro"
            alto={52}
            textoTam={15}
            icono="ubicacion"
            rol="link"
            accessibilityLabel={`Cómo llegar a ${s.nombre}: abre Maps`}
            onPress={() => abrir(urlMapa(s.direccion), `No se pudo abrir Maps. La dirección de ${s.nombre} es ${s.direccion}.`)}
          />
        </View>
        <View style={{ flexGrow: 1, flexShrink: 0, flexBasis: 120 }}>
          <Button
            label="Llamar"
            variante="contornoOscuro"
            alto={52}
            textoTam={15}
            icono="telefono"
            rol="link"
            accessibilityLabel={`Llamar a la sucursal ${s.nombre}`}
            onPress={() => abrir(`tel:${s.telefono.replace(/[^\d+]/g, "")}`, `No se pudo abrir el marcador. El teléfono de ${s.nombre} es ${s.telefono}.`)}
          />
        </View>
      </View>
    </Card>
  );
}

// M-Barbería: quiénes somos, sucursales (cómo llegar, llamar) y buzón (RF-M15, RF-M16, RF-C08).
export default function MBarberia() {
  const consulta = useApi(getBarberia);
  const [mensaje, setMensaje] = useState("");
  const [estado, setEstado] = useState(null); // null | "enviado" | texto de error
  const [errorEnlace, setErrorEnlace] = useState(null);
  const enviar = useAccion(enviarMensaje);

  const abrir = async (url, fallo) => {
    setErrorEnlace(null);
    try {
      await Linking.openURL(url);
    } catch {
      setErrorEnlace(fallo);
    }
  };

  const mandar = async () => {
    if (!mensaje.trim()) return setEstado(MSG.mensajeVacio);
    try {
      await enviar.ejecutar(mensaje);
      setMensaje("");
      setEstado("enviado");
    } catch (e) {
      setEstado(e.codigo === "SIN_CONEXION" ? "No hay conexión. Tu mensaje no se envió." : e.message);
    }
  };

  return (
    <Pantalla nav={<BottomNav tipo="cliente" activo="barberia" />}>
      <Cuerpo padding={[18, 20, 20, 20]} gap={14}>
        <Text style={bebas(40)} accessibilityRole="header">
          La barbería
        </Text>
        <View style={{ height: 128, borderRadius: 16, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", gap: 22, ...sombra, flexDirection: "row" }}>
          <Icon name="poste" size={54} color="#C62828" strokeWidth={1.4} />
          <Icon name="tijeras" size={64} color="#1A1A1A" strokeWidth={1.4} />
          <Icon name="silla" size={54} color="#1E3A8A" strokeWidth={1.4} />
        </View>
        <Consulta consulta={consulta}>
          {(b) => (
            <>
              <Text style={txt(15, "r", "#5F5A54", { lineHeight: 21.8 })}>{b.quienesSomos}</Text>
              {errorEnlace ? <Aviso tipo="aviso">{errorEnlace}</Aviso> : null}
              <Text style={bebas(26, { letterSpacing: 0.52, marginTop: 4 })} accessibilityRole="header">
                {b.sucursales.length === 1 ? "Nuestra sucursal" : `Nuestras ${b.sucursales.length} sucursales`}
              </Text>
              {b.sucursales.map((s) => (
                <TarjetaSucursal key={s.id} sucursal={s} abrir={abrir} />
              ))}
            </>
          )}
        </Consulta>
        <Card padding={16} gap={10}>
          <Text style={bebas(24)} accessibilityRole="header">
            Escríbenos
          </Text>
          <View style={{ gap: 8, flexDirection: "row" }}>
            <TextInput
              style={{
                flex: 1,
                minWidth: 0,
                height: 48,
                paddingRight: 14,
                paddingLeft: 14,
                borderRadius: 12,
                borderWidth: estado && estado !== "enviado" ? 2 : 1.5,
                borderStyle: "solid",
                borderColor: estado && estado !== "enviado" ? "#C62828" : "#E6E1D9",
                color: "#1A1A1A",
                fontSize: 15,
                fontFamily: F.r,
              }}
              value={mensaje}
              onChangeText={(v) => {
                setMensaje(v);
                if (estado) setEstado(null);
              }}
              placeholder="¿En qué te ayudamos?"
              placeholderTextColor="#8A857F"
              accessibilityLabel="Tu mensaje"
              onSubmitEditing={mandar}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Enviar"
              disabled={enviar.enviando}
              style={{ width: 48, height: 48, flexGrow: 0, flexShrink: 0, borderRadius: 12, backgroundColor: "#C62828", alignItems: "center", justifyContent: "center", flexDirection: "row", opacity: enviar.enviando ? 0.6 : 1 }}
              onPress={mandar}
            >
              <Icon name="siguiente" size={24} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          </View>
          {estado === "enviado" ? (
            <StatusLabel tipo="exito" texto="Mensaje registrado" tam="s" />
          ) : estado ? (
            <StatusLabel tipo="fallo" icono="aviso" texto={estado} tam="s" />
          ) : null}
        </Card>
      </Cuerpo>
    </Pantalla>
  );
}
