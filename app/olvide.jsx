import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Field from "../src/components/Field";
import Button from "../src/components/Button";
import Aviso from "../src/components/Aviso";
import IconBox from "../src/components/IconBox";
import { recuperarContrasena } from "../src/services/api";
import { correoValido, MSG } from "../src/logic/validaciones";
import { bebas, txt } from "../src/theme/tipo";

// Olvidé mi contraseña: el mensaje es el mismo exista o no el correo (no revela cuentas).
export default function MOlvide() {
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState(null);
  const [general, setGeneral] = useState(null);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    if (!correoValido(correo)) return setError(MSG.correo);
    setEnviando(true);
    setGeneral(null);
    try {
      await recuperarContrasena(correo);
      setEnviado(true);
    } catch {
      setGeneral("No hay conexión. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <Pantalla pie={<Button label="Volver a entrar" variante="oscuro" rol="link" onPress={() => router.replace("/")} />}>
        <Cuerpo padding={[36, 20, 12, 20]} gap={22}>
          <View style={{ flexDirection: "column", alignItems: "center", gap: 12 }}>
            <IconBox icono="correo" tam={84} circulo fondo="#E8F3E9" color="#2E7D32" iconoTam={42} grosor={2} />
            <Text style={bebas(40, { textAlign: "center" })} accessibilityRole="header">
              Revisa tu correo
            </Text>
            <Text style={txt(16, "r", "#5F5A54", { textAlign: "center", lineHeight: 23.2 })}>
              Si hay una cuenta con <Text style={txt(16, "b", "#1A1A1A", { lineHeight: 23.2 })}>{correo.trim()}</Text>, te llegará un enlace para crear una
              contraseña nueva en unos minutos.
            </Text>
          </View>
        </Cuerpo>
      </Pantalla>
    );
  }

  return (
    <Pantalla pie={<Button label="Enviar enlace" icono="correo" onPress={enviar} cargando={enviando} />}>
      <Encabezado titulo="Recuperar contraseña" volverA="/" />
      <Cuerpo padding={[14, 20, 12, 20]} gap={16}>
        <Text style={bebas(34)} accessibilityRole="header">
          ¿Olvidaste tu contraseña?
        </Text>
        <Text style={txt(15, "r", "#5F5A54", { lineHeight: 21.8 })}>Escribe el correo con el que entras y te mandamos un enlace para crear una nueva.</Text>
        {general ? <Aviso tipo="error">{general}</Aviso> : null}
        <Field
          label="Correo"
          value={correo}
          onChangeText={(v) => {
            setCorreo(v);
            setError(null);
          }}
          error={error}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          placeholder="tu@correo.com"
          onSubmitEditing={enviar}
        />
      </Cuerpo>
    </Pantalla>
  );
}
