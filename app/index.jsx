import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Logo from "../src/components/Logo";
import Segmentado from "../src/components/Segmentado";
import Field from "../src/components/Field";
import Button, { Enlace } from "../src/components/Button";
import Aviso from "../src/components/Aviso";
import { login } from "../src/services/api";
import { inicioDe } from "../src/logic/roles";
import { txt } from "../src/theme/tipo";

// M-Acceso: entrar con correo y contraseña. Mismo mensaje si falla el correo o la contraseña (RF-C01).
export default function MAcceso() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const refContrasena = useRef(null);

  const entrar = async () => {
    if (enviando) return;
    if (!correo.trim() || !contrasena) return setError("Correo o contraseña incorrectos.");
    setEnviando(true);
    setError(null);
    try {
      const s = await login(correo, contrasena, { canal: "app" });
      router.replace(inicioDe(s.rol));
    } catch (e) {
      setError(e.codigo === "SIN_CONEXION" ? "No hay conexión. Intenta de nuevo." : e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla>
      <Cuerpo padding={[28, 24, 22, 24]} gap={22}>
        <View style={{ flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Logo variante="grande" />
          <Text style={txt(16, "r", "#5F5A54", { textAlign: "center", lineHeight: 23.2 })}>Agenda tu corte en segundos.</Text>
        </View>
        <Segmentado
          etiqueta="Acceso"
          opciones={[
            { valor: "entrar", etiqueta: "Entrar" },
            { valor: "registro", etiqueta: "Crear cuenta" },
          ]}
          valor="entrar"
          onCambio={(v) => v === "registro" && router.replace("/registro")}
        />
        <View style={{ flexDirection: "column", gap: 16 }}>
          {error ? <Aviso tipo="error">{error}</Aviso> : null}
          <Field
            label="Correo"
            value={correo}
            onChangeText={setCorreo}
            placeholder="tu@correo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => refContrasena.current?.focus()}
          />
          <Field
            ref={refContrasena}
            label="Contraseña"
            value={contrasena}
            onChangeText={setContrasena}
            placeholder="••••••••"
            secureTextEntry
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={entrar}
          />
          <Button label="Entrar" onPress={entrar} cargando={enviando} />
          <Enlace label="Olvidé mi contraseña" tam={15} padding={[8, 8, 8, 8]} style={{ alignSelf: "center" }} onPress={() => router.push("/olvide")} />
        </View>
      </Cuerpo>
    </Pantalla>
  );
}
