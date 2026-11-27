import { useState } from "react";
import Pagina from "../components/Pagina";
import { Avatar, Boton, Columna, Columnas, Consulta, Seccion, Segmentado, Titulo, Vacio } from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { getMensajes, marcarLeido } from "../../services/api";
import { relativo } from "../../lib/tiempo";

// Web-Buzón (RF-W15): solo el superadmin ve los mensajes.
export default function WebBuzon() {
  const [filtro, setFiltro] = useState("sin_leer");
  const [selId, setSelId] = useState(null);
  const consulta = useApi(() => getMensajes({ filtro: "todos" }), []);
  const leer = useAccion(marcarLeido);
  const todos = consulta.datos?.items || [];
  const lista = filtro === "todos" ? todos : todos.filter((m) => !m.leido || m.id === selId);
  const sel = todos.find((m) => m.id === selId) || lista[0];

  return (
    <Pagina
      titulo="Buzón"
      subtitulo={consulta.datos ? (consulta.datos.sinLeer === 1 ? "1 mensaje sin leer" : `${consulta.datos.sinLeer} mensajes sin leer`) : "Cargando…"}
      acciones={
        <Segmentado
          etiqueta="Filtro"
          alto={40}
          valor={filtro}
          onCambio={setFiltro}
          opciones={[
            { valor: "sin_leer", texto: "Sin leer" },
            { valor: "todos", texto: "Todos" },
          ]}
        />
      }
    >
      <Consulta consulta={consulta}>
        {() => (
          <Columnas>
            <Columna>
              <Seccion gap={2} titulo="Mensajes">
                {lista.length === 0 ? (
                  <Vacio icono="mensaje" titulo="Sin mensajes nuevos" texto="Cuando un cliente escriba desde la app, aparecerá aquí." />
                ) : (
                  lista.map((m) => {
                    const activo = m.id === sel?.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={activo}
                        onClick={() => setSelId(m.id)}
                        style={{ display: "flex", gap: "12px", alignItems: "flex-start", width: "100%", padding: "14px", border: 0, borderRadius: "12px", background: activo ? "#E8EDF8" : "transparent", font: "inherit", color: "#1A1A1A", textAlign: "left" }}
                      >
                        <Avatar nombre={m.cliente?.nombre} tam={38} fondo={activo ? "#1E3A8A" : "#EFEBE4"} color={activo ? "#FFFFFF" : "#1A1A1A"} tamTexto={13} />
                        <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 }}>
                          <span style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                            <span style={{ fontSize: "15px", fontWeight: m.leido ? 500 : 700 }}>{m.cliente?.nombre}</span>
                            <span style={{ fontSize: "12.5px", color: "#5F5A54", whiteSpace: "nowrap" }}>{relativo(m.fecha)}</span>
                          </span>
                          <span style={{ fontSize: "14px", color: m.leido ? "#5F5A54" : "#1A1A1A", fontWeight: m.leido ? 400 : 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.texto}</span>
                        </span>
                        {!m.leido ? <span aria-label="Sin leer" role="img" style={{ width: "10px", height: "10px", marginTop: "6px", flex: "none", borderRadius: "50%", background: "#C62828" }} /> : null}
                      </button>
                    );
                  })
                )}
              </Seccion>
            </Columna>
            <Columna flex="3 1 320px">
              {sel ? (
                <Seccion>
                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <Avatar nombre={sel.cliente?.nombre} tam={52} fondo="#141414" color="#FFFFFF" tamTexto={18} />
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <Titulo tam={30}>{sel.cliente?.nombre}</Titulo>
                      <span style={{ fontSize: "14px", color: "#5F5A54" }}>{`${sel.cliente?.correo} · ${relativo(sel.fecha).toLowerCase()}`}</span>
                    </div>
                  </div>
                  <div style={{ padding: "18px", borderRadius: "14px", background: "#EFEBE4", fontSize: "17px", lineHeight: 1.5 }}>{sel.texto}</div>
                  <span style={{ fontSize: "13.5px", color: "#5F5A54" }}>Los mensajes llegan desde la app (sección «La barbería»). Solo el superadmin los ve.</span>
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <a
                      href={`mailto:${sel.cliente?.correo}?subject=${encodeURIComponent("Respuesta de la barbería")}`}
                      style={{ boxSizing: "border-box", height: "46px", padding: "0 20px", display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", fontWeight: 600, borderRadius: "12px", background: "#141414", color: "#FFFFFF", textDecoration: "none" }}
                    >
                      Responder por correo
                    </a>
                    <Boton variante="contorno" icono="check" cargando={leer.enviando} onClick={() => leer.ejecutar(sel.id, !sel.leido).catch(() => {})}>
                      {sel.leido ? "Marcar como no leído" : "Marcar como leído"}
                    </Boton>
                  </div>
                </Seccion>
              ) : null}
            </Columna>
          </Columnas>
        )}
      </Consulta>
    </Pagina>
  );
}
