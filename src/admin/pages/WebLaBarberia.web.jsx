import { useState } from "react";
import { router } from "expo-router";
import Pagina from "../components/Pagina";
import { Aviso, Boton, Campo, Columna, Columnas, Consulta, Enlace, Estado, Icono, Seccion } from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { getBarberia, guardarBarberia } from "../../services/api";

// Web-LaBarberia (RF-W14, RF-C08): información general que ven los clientes en la app.
// Dirección, teléfono y horario de cada local se editan en «Sucursales».
export default function WebLaBarberia() {
  const consulta = useApi(getBarberia);
  if (!consulta.datos) {
    return (
      <Pagina titulo="La barbería" subtitulo="Lo que ven los clientes en la app">
        <Consulta consulta={consulta}>{() => null}</Consulta>
      </Pagina>
    );
  }
  return <Editor inicial={consulta.datos} />;
}

function Editor({ inicial }) {
  const guardar = useAccion(guardarBarberia);
  const [f, setF] = useState({ quienesSomos: inicial.quienesSomos, correo: inicial.correo });
  const [ok, setOk] = useState(false);
  const cambiar = (c) => (v) => {
    setF((x) => ({ ...x, [c]: v }));
    setOk(false);
  };
  const enviar = async () => {
    try {
      await guardar.ejecutar(f);
      setOk(true);
    } catch {
      // error abajo
    }
  };
  const sucursales = inicial.sucursales || [];

  return (
    <Pagina
      titulo="La barbería"
      subtitulo="Lo que ven los clientes en la app"
      acciones={
        <Boton variante="primario" icono="check" onClick={enviar} cargando={guardar.enviando}>
          Guardar cambios
        </Boton>
      }
    >
      {ok ? <Aviso tipo="exito">Cambios guardados. Ya se ven en la app.</Aviso> : null}
      {guardar.error ? <Aviso tipo="error">No hay conexión. No se guardaron los cambios.</Aviso> : null}
      <Columnas>
        <Columna flex="3 1 520px">
          <Seccion gap={14} titulo="Información general">
            <Campo etiqueta="Quiénes somos" multilinea valor={f.quienesSomos} onCambio={cambiar("quienesSomos")} />
            <Campo etiqueta="Correo de contacto" valor={f.correo} onCambio={cambiar("correo")} />
            <span style={{ fontSize: "14px", color: "#5F5A54", lineHeight: 1.45 }}>
              {"La dirección, el teléfono, el mapa y el horario de cada local se editan en "}
              <Enlace href="/admin/sucursales" onClick={() => router.push("/admin/sucursales")}>
                Sucursales
              </Enlace>
              .
            </span>
          </Seccion>
        </Columna>
        <Columna flex="2 1 320px">
          <Seccion gap={14} titulo="Así se ve en la app">
            <span style={{ fontSize: "15px", lineHeight: 1.5, color: "#5F5A54" }}>{f.quienesSomos}</span>
            {sucursales.map((s) => (
              <div key={s.id} style={{ display: "flex", gap: "12px", alignItems: "flex-start", padding: "12px 0", borderTop: "1px solid #E6E1D9" }}>
                <Icono nombre="ubicacion" tam={22} color="#C62828" />
                <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <b style={{ fontSize: "15px" }}>{`Sucursal ${s.nombre}`}</b>
                  <span style={{ fontSize: "14px", color: "#5F5A54" }}>{s.direccion}</span>
                  <span style={{ fontSize: "14px", color: "#5F5A54" }}>{s.telefono}</span>
                </span>
              </div>
            ))}
            <Estado tipo="exito" texto="Los cambios se ven en la app al instante" />
          </Seccion>
        </Columna>
      </Columnas>
    </Pagina>
  );
}
