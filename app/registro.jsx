import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Logo from "../src/components/Logo";
import Segmentado from "../src/components/Segmentado";
import Field from "../src/components/Field";
import Button from "../src/components/Button";
import Aviso from "../src/components/Aviso";
import { registrar } from "../src/services/api";
import { validarRegistro, MSG } from "../src/logic/validaciones";
import { txt } from "../src/theme/tipo";

// M-Registro: siempre se registra como cliente (RF-M01, RN-01).
export default function MRegistro() {
  const [datos, setDatos] = useState({ nombre: "", correo: "", telefono: "", contrasena: "" });
  const [errores, setErrores] = useState({});
  const [general, setGeneral] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const cambiar = (campo) => (v) => {
    setDatos((d) => ({ ...d, [campo]: v }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const crear = async () => {
    const locales = validarRegistro(datos);
    if (Object.keys(locales).length) return setErrores(locales);
    setEnviando(true);
    setGeneral(null);
    try {
      await registrar(datos);
      router.replace("/inicio");
    } catch (e) {
      if (e.campos) setErrores(e.campos);
      else setGeneral(e.codigo === "SIN_CONEXION" ? "No hay conexión. Intenta de nuevo." : e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla>
      <Cuerpo padding={[24, 24, 20, 24]} gap={18}>
        <View style={{ flexDirection: "column", alignItems: "center", gap: 8 }}>
          <Logo variante="medio" />
        </View>
        <Segmentado
          etiqueta="Acceso"
          opciones={[
            { valor: "entrar", etiqueta: "Entrar" },
            { valor: "registro", etiqueta: "Crear cuenta" },
          ]}
          valor="registro"
          onCambio={(v) => v === "entrar" && router.replace("/")}
        />
        {general ? <Aviso tipo="error">{general}</Aviso> : null}
        <Field label="Nombre" value={datos.nombre} onChangeText={cambiar("nombre")} error={errores.nombre} autoComplete="name" placeholder="Tu nombre" />
        <Field
          label="Correo"
          value={datos.correo}
          onChangeText={cambiar("correo")}
          error={errores.correo}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          placeholder="tu@correo.com"
        />
        <Field label="Teléfono" value={datos.telefono} onChangeText={cambiar("telefono")} keyboardType="phone-pad" autoComplete="tel" placeholder="(662) 555-0000" />
        <Field
          label="Contraseña"
          value={datos.contrasena}
          onChangeText={cambiar("contrasena")}
          secureTextEntry
          autoComplete="new-password"
          error={errores.contrasena}
          ayuda={MSG.contrasena}
          placeholder="••••••••"
        />
        <Button label="Crear cuenta" onPress={crear} cargando={enviando} />
        <Text style={txt(13, "r", "#5F5A54", { alignSelf: "center" })}>Siempre te registras como cliente.</Text>
      </Cuerpo>
    </Pantalla>
  );
}
