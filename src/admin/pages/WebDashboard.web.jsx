import { useState } from "react";
import { router } from "expo-router";
import Pagina from "../components/Pagina";
import NuevaCita from "../components/NuevaCita";
import { Boton, EstadoPagoCelda, Columna, Columnas, Consulta, Enlace, Estado, Icono, Kpi, Kpis, PersonaCelda, Seccion, Segmentado, Tabla, Td, Titulo, Vacio } from "../components/ui";
import { useApi } from "../../hooks/useApi";
import { useSesion } from "../../context/Sesion";
import { getResumen } from "../../services/api";
import { useSucursalAdmin } from "../sucursalActiva";
import { dinero, primerNombre, unDecimal } from "../../lib/formato";
import { diaCorto, fechaLarga, hoy, horaDe, numDia, relativo, saludo } from "../../lib/tiempo";

const COBRADO = { hoy: "cobrado hoy", semana: "cobrado esta semana", mes: "cobrado este mes" };

function Pendiente({ icono, fondo, color, titulo, texto, enlace, onEnlace }) {
  return (
    <div style={{ display: "flex", gap: "14px", alignItems: "flex-start", padding: "16px 0", borderTop: "1px solid #E6E1D9" }}>
      <span style={{ width: "42px", height: "42px", flex: "none", borderRadius: "10px", background: fondo, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icono nombre={icono} tam={21} color={color} />
      </span>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
        <span style={{ fontSize: "15px", fontWeight: 700 }}>{titulo}</span>
        <span style={{ fontSize: "14px", color: "#5F5A54", lineHeight: 1.4 }}>{texto}</span>
        <Enlace onClick={onEnlace} style={{ fontSize: "14px", padding: "4px 0" }}>
          {enlace}
        </Enlace>
      </div>
    </div>
  );
}

// Web-Dashboard (RF-W09): citas de hoy, ingresos, lo más pedido y calificación.
export default function WebDashboard() {
  const { sesion } = useSesion();
  const [periodo, setPeriodo] = useState("mes");
  const [nueva, setNueva] = useState(false);
  const [sucursalId] = useSucursalAdmin();
  const consulta = useApi(() => getResumen({ periodo, sucursalId }), [periodo, sucursalId]);
  const todas = sucursalId === "todas";

  return (
    <Pagina
      titulo={`${saludo()}, ${primerNombre(sesion?.nombre)}`}
      subtitulo={`${fechaLarga(hoy())} · hora de Hermosillo`}
      porSucursal
      acciones={
        <>
          <Segmentado
            etiqueta="Periodo"
            alto={40}
            valor={periodo}
            onCambio={setPeriodo}
            opciones={[
              { valor: "hoy", texto: "Hoy" },
              { valor: "semana", texto: "Semana" },
              { valor: "mes", texto: "Mes" },
            ]}
          />
          <Boton variante="primario" icono="mas" onClick={() => setNueva(true)}>
            Nueva cita
          </Boton>
        </>
      }
    >
      <NuevaCita abierto={nueva} onCerrar={() => setNueva(false)} sucursalInicial={todas ? null : sucursalId} />
      <Consulta consulta={consulta}>
        {(r) => {
          const p = r.pendientes;
          return (
            <>
              <Kpis>
                <Kpi icono="calendario" fondo="#E8EDF8" color="#1E3A8A" valor={r.citasHoy.length} texto={r.citasHoy.length === 1 ? "cita hoy" : "citas hoy"} />
                <Kpi icono="dinero" fondo="#E8F3E9" color="#2E7D32" valor={dinero(r.cobrado)} texto={COBRADO[r.periodo]} />
                <Kpi icono="tijeras" fondo="#EFEBE4" color="#1A1A1A" valor={r.masPedido || "Sin datos"} texto="lo más pedido" />
                <Kpi icono="estrella" fondo="#FBF1E0" color="#C4880F" valor={r.promedio == null ? "Sin datos" : unDecimal(r.promedio)} texto="calificación promedio" />
              </Kpis>
              {todas && r.porSucursal.length > 1 ? (
                <Seccion titulo="Por sucursal">
                  <Tabla etiqueta="Por sucursal" columnas={["Sucursal", "Citas hoy", COBRADO[r.periodo].replace(/^./, (x) => x.toUpperCase()), "Barberos activos"]} minimo={520}>
                    {r.porSucursal.map((x) => (
                      <tr key={x.sucursal.id}>
                        <Td>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 600 }}>
                            <Icono nombre="ubicacion" tam={18} color="#5F5A54" />
                            {x.sucursal.nombre}
                          </span>
                        </Td>
                        <Td>{x.citasHoy}</Td>
                        <Td>{dinero(x.cobrado)}</Td>
                        <Td>{x.barberos}</Td>
                      </tr>
                    ))}
                  </Tabla>
                </Seccion>
              ) : null}
              <Columnas>
                <Columna>
                  <Seccion titulo="Citas de hoy" accion={<Enlace onClick={() => router.push("/admin/agenda")} style={{ fontSize: "15px", padding: "8px 0" }}>Ver agenda</Enlace>}>
                    {r.citasHoy.length === 0 ? (
                      <Vacio titulo="Sin citas hoy" texto="Cuando alguien agende para hoy, aparece aquí." />
                    ) : (
                      <Tabla etiqueta="Citas de hoy" columnas={["Hora", "Cliente", todas ? "Barbero · sucursal" : "Barbero", "Servicio", "Cita", "Pago"]}>
                        {r.citasHoy.map((c) => (
                          <tr key={c.id}>
                            <Td>
                              <b>{c.hora}</b>
                            </Td>
                            <Td>
                              <PersonaCelda nombre={c.cliente.nombre} />
                            </Td>
                            <Td>{todas && c.sucursal ? `${c.barbero.corto} · ${c.sucursal.nombre}` : c.barbero.corto}</Td>
                            <Td>{c.servicio.nombre}</Td>
                            <Td>
                              <Estado tipo={c.estado} />
                            </Td>
                            <Td>
                              <EstadoPagoCelda cita={c} />
                            </Td>
                          </tr>
                        ))}
                      </Tabla>
                    )}
                  </Seccion>
                </Columna>
                <Columna flex="1 1 320px">
                  <Seccion gap={0} titulo={<Titulo>Pendientes</Titulo>}>
                    {p.choques ? (
                      <Pendiente
                        icono="aviso"
                        fondo="#FBF1E0"
                        color="#A15C07"
                        titulo={p.choques.cuantas === 1 ? "1 cita choca con un bloqueo" : `${p.choques.cuantas} citas chocan con un bloqueo`}
                        texto={p.choques.bloqueo ? `${p.choques.barbero?.corto} · ${diaCorto(p.choques.bloqueo.fecha).toLowerCase()} ${numDia(p.choques.bloqueo.fecha)}, ${p.choques.bloqueo.desde} a ${p.choques.bloqueo.hasta}. Reprográmalas.` : "Reprográmalas desde la agenda."}
                        enlace="Ir a horarios"
                        onEnlace={() => router.push("/admin/horarios")}
                      />
                    ) : null}
                    {p.fallidos.length ? (
                      <Pendiente
                        icono="tarjeta"
                        fondo="#FBEAEA"
                        color="#C62828"
                        titulo={p.fallidos.length === 1 ? "Un pago falló" : `${p.fallidos.length} pagos fallaron`}
                        texto={`${p.fallidos[0].cliente.nombre} · ${p.fallidos[0].hora}. La cita no se aparta hasta que pague.`}
                        enlace="Ver pago"
                        onEnlace={() => router.push("/admin/pagos")}
                      />
                    ) : null}
                    {p.sinLeer ? (
                      <Pendiente
                        icono="mensaje"
                        fondo="#E8EDF8"
                        color="#1E3A8A"
                        titulo={p.sinLeer === 1 ? "1 mensaje nuevo" : `${p.sinLeer} mensajes nuevos`}
                        texto={`El último llegó ${relativo(p.ultimoMensaje.fecha).toLowerCase().startsWith("hoy") ? `hoy a las ${horaDe(p.ultimoMensaje.fecha)}` : relativo(p.ultimoMensaje.fecha).toLowerCase()}.`}
                        enlace="Abrir buzón"
                        onEnlace={() => router.push("/admin/buzon")}
                      />
                    ) : null}
                    {!p.choques && !p.fallidos.length && !p.sinLeer ? <Vacio icono="check" titulo="Todo al día" /> : null}
                  </Seccion>
                </Columna>
              </Columnas>
            </>
          );
        }}
      </Consulta>
    </Pagina>
  );
}
