import { useState } from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Field from "../src/components/Field";
import Button from "../src/components/Button";
import Aviso from "../src/components/Aviso";
import { useAccion } from "../src/hooks/useApi";
import { useSesion } from "../src/context/Sesion";
import { cambiarContrasena } from "../src/services/api";
import { validarCambioContrasena, MSG } from "../src/logic/validaciones";
import { bebas, txt } from "../src/theme/tipo";

// Cambiar contraseña (cliente y barbero).
export default function MContrasena() {
  const { sesion } = useSesion();
  const [datos, setDatos] = useState({ actual: "", nueva: "", repetir: "" });
  const [errores, setErrores] = useState({});
  const [ok, setOk] = useState(false);
  const guardar = useAccion(cambiarContrasena);
  const volverA = sesion?.rol === "barbero" ? "/barbero/perfil" : "/perfil";

  const cambiar = (c) => (v) => {
    setDatos((d) => ({ ...d, [c]: v }));
    setErrores((e) => ({ ...e, [c]: undefined }));
  };

  const enviar = async () => {
    const e = validarCambioContrasena(datos);
    if (Object.keys(e).length) return setErrores(e);
    try {
      await guardar.ejecutar(datos);
      setOk(true);
      setDatos({ actual: "", nueva: "", repetir: "" });
    } catch (err) {
      if (err.campos) setErrores(err.campos);
    }
  };

  return (
    <Pantalla pie={ok ? <Button label="Listo" variante="oscuro" onPress={() => router.replace(volverA)} /> : <Button label="Guardar contraseña" cargando={guardar.enviando} onPress={enviar} />}>
      <Encabezado titulo="Cambiar contraseña" volverA={volverA} />
      <Cuerpo padding={[14, 20, 12, 20]} gap={16}>
        <Text style={bebas(34)} accessibilityRole="header">
          Nueva contraseña
        </Text>
        <Text style={txt(15, "r", "#5F5A54", { lineHeight: 21.8 })}>Escribe tu contraseña actual y luego la nueva dos veces.</Text>
        {ok ? <Aviso tipo="exito">Tu contraseña cambió. Úsala la próxima vez que entres.</Aviso> : null}
        {guardar.error && !guardar.error.campos ? <Aviso tipo="error">No hay conexión. Tu contraseña no cambió.</Aviso> : null}
        <Field label="Contraseña actual" value={datos.actual} onChangeText={cambiar("actual")} secureTextEntry error={errores.actual} autoComplete="current-password" />
        <Field label="Contraseña nueva" value={datos.nueva} onChangeText={cambiar("nueva")} secureTextEntry error={errores.nueva} ayuda={MSG.contrasena} autoComplete="new-password" />
        <Field label="Repite la nueva" value={datos.repetir} onChangeText={cambiar("repetir")} secureTextEntry error={errores.repetir} autoComplete="new-password" />
      </Cuerpo>
    </Pantalla>
  );
}
