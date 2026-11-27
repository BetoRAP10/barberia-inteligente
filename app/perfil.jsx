import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Avatar from "../src/components/Avatar";
import Field from "../src/components/Field";
import Button from "../src/components/Button";
import Aviso from "../src/components/Aviso";
import FilaMenu from "../src/components/FilaMenu";
import { Consulta } from "../src/components/Estados";
import { useApi, useAccion } from "../src/hooks/useApi";
import { actualizarPerfil, getPerfil } from "../src/services/api";
import { cerrarSesion } from "../src/lib/salir";

function FormPerfil({ inicial }) {
  const guardar = useAccion(actualizarPerfil);
  const [datos, setDatos] = useState({ nombre: inicial.nombre, correo: inicial.correo, telefono: inicial.telefono });
  const [errores, setErrores] = useState({});
  const [ok, setOk] = useState(false);

  const cambiar = (campo) => (v) => {
    setDatos((d) => ({ ...d, [campo]: v }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
    setOk(false);
  };

  const enviar = async () => {
    try {
      await guardar.ejecutar(datos);
      setOk(true);
    } catch (e) {
      if (e.campos) setErrores(e.campos);
    }
  };

  return (
    <Cuerpo padding={[8, 20, 16, 20]} gap={16}>
      <View style={{ flexDirection: "column", alignItems: "center", gap: 10 }}>
        <Avatar nombre={datos.nombre} tam={88} />
      </View>
      {ok ? <Aviso tipo="exito">Guardado. Los siguientes avisos llegarán a este correo.</Aviso> : null}
      {guardar.error && !guardar.error.campos ? <Aviso tipo="error">No hay conexión. No se guardó nada.</Aviso> : null}
      <Field label="Nombre" value={datos.nombre} onChangeText={cambiar("nombre")} error={errores.nombre} autoComplete="name" />
      <Field label="Correo para avisos" value={datos.correo} onChangeText={cambiar("correo")} error={errores.correo} keyboardType="email-address" autoCapitalize="none" />
      <Field label="Teléfono" value={datos.telefono} onChangeText={cambiar("telefono")} keyboardType="phone-pad" />
      <Button label="Guardar" variante="oscuro" alto={52} cargando={guardar.enviando} onPress={enviar} />
      <View style={{ flexDirection: "column", marginTop: 4 }}>
        <FilaMenu icono="recibo" texto="Mis comprobantes" onPress={() => router.push("/comprobantes")} />
        <FilaMenu icono="candado" texto="Cambiar contraseña" onPress={() => router.push("/contrasena")} />
        <FilaMenu icono="salir" texto="Cerrar sesión" peligro onPress={() => cerrarSesion("/")} />
      </View>
    </Cuerpo>
  );
}

// M-Perfil del cliente: el correo para avisos debe ser único (RF-M03).
export default function MPerfil() {
  const consulta = useApi(getPerfil);
  return (
    <Pantalla>
      <Encabezado titulo="Mi perfil" volverA="/inicio" />
      <Consulta consulta={consulta}>{(p) => <FormPerfil key={p.id} inicial={p} />}</Consulta>
    </Pantalla>
  );
}
