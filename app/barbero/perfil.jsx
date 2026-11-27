import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../../src/components/Pantalla";
import Encabezado from "../../src/components/Encabezado";
import BottomNav from "../../src/components/BottomNav";
import Avatar from "../../src/components/Avatar";
import Field from "../../src/components/Field";
import Button from "../../src/components/Button";
import Aviso from "../../src/components/Aviso";
import FilaMenu from "../../src/components/FilaMenu";
import { Consulta } from "../../src/components/Estados";
import { txt } from "../../src/theme/tipo";
import { Icon } from "../../src/theme/icons";
import { useApi, useAccion } from "../../src/hooks/useApi";
import { actualizarPerfilBarbero, getPerfilBarbero } from "../../src/services/api";
import { cerrarSesion } from "../../src/lib/salir";

function FormBarbero({ inicial }) {
  const guardar = useAccion(actualizarPerfilBarbero);
  const [datos, setDatos] = useState({ nombre: inicial.nombre, telefono: inicial.telefono, presentacion: inicial.presentacion });
  const [errores, setErrores] = useState({});
  const [ok, setOk] = useState(false);

  const cambiar = (c) => (v) => {
    setDatos((d) => ({ ...d, [c]: v }));
    setErrores((e) => ({ ...e, [c]: undefined }));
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
      {ok ? <Aviso tipo="exito">Guardado.</Aviso> : null}
      {guardar.error && !guardar.error.campos ? <Aviso tipo="error">No hay conexión. No se guardó nada.</Aviso> : null}
      <Field label="Nombre" value={datos.nombre} onChangeText={cambiar("nombre")} error={errores.nombre} />
      <Field label="Teléfono" value={datos.telefono} onChangeText={cambiar("telefono")} keyboardType="phone-pad" />
      <Field label="Presentación" value={datos.presentacion} onChangeText={cambiar("presentacion")} multiline />
      {inicial.sucursal ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 12, paddingBottom: 12, paddingLeft: 14, paddingRight: 14, borderRadius: 12, backgroundColor: "#FFFFFF" }}>
          <Icon name="tienda" size={22} color="#5F5A54" strokeWidth={1.8} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={txt(13, "r", "#5F5A54")}>Atiendes en</Text>
            <Text style={txt(15, "s")}>{`Sucursal ${inicial.sucursal.nombre}`}</Text>
            <Text style={txt(13, "r", "#5F5A54")} numberOfLines={2}>
              {inicial.sucursal.direccion}
            </Text>
          </View>
        </View>
      ) : null}
      <Button label="Guardar" variante="oscuro" alto={52} cargando={guardar.enviando} onPress={enviar} />
      <Text style={txt(13, "r", "#5F5A54", { textAlign: "center" })}>Tu sucursal, tus servicios y tu horario los define la barbería.</Text>
      <View style={{ flexDirection: "column", marginTop: 4 }}>
        <FilaMenu icono="candado" texto="Cambiar contraseña" onPress={() => router.push("/contrasena")} />
        <FilaMenu icono="salir" texto="Cerrar sesión" peligro onPress={() => cerrarSesion("/")} />
      </View>
    </Cuerpo>
  );
}

// B-Perfil: datos propios; no puede cambiar su rol, servicios ni horario (RF-M17).
export default function BPerfil() {
  const consulta = useApi(getPerfilBarbero);
  return (
    <Pantalla nav={<BottomNav tipo="barbero" activo="perfil" />}>
      <Encabezado titulo="Mi perfil" volverA="/barbero/agenda" />
      <Consulta consulta={consulta}>{(b) => <FormBarbero key={b.id} inicial={b} />}</Consulta>
    </Pantalla>
  );
}
