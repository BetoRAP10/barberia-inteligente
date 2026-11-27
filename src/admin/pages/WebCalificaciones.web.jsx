import { useState } from "react";
import Pagina from "../components/Pagina";
import { Avatar, Columna, Columnas, Consulta, Icono, Kpi, Kpis, Paginacion, Seccion, Vacio } from "../components/ui";
import { useApi } from "../../hooks/useApi";
import { getCalificaciones } from "../../services/api";
import { useSucursalAdmin } from "../sucursalActiva";
import { unDecimal } from "../../lib/formato";
import { fechaCorta } from "../../lib/tiempo";

// Web-Calificaciones (RF-W11): una calificación por cita terminada, de 1 a 5 estrellas.
export default function WebCalificaciones() {
  const [barberoElegido, setBarberoId] = useState("todos");
  const [pagina, setPagina] = useState(1);
  const [sucursalId] = useSucursalAdmin();
  const [porSucursalDe, setPorSucursalDe] = useState(sucursalId);
  // Al cambiar de sucursal, el filtro de barbero vuelve a «Todos».
  if (porSucursalDe !== sucursalId) {
    setPorSucursalDe(sucursalId);
    setBarberoId("todos");
    setPagina(1);
  }
  const barberoId = porSucursalDe === sucursalId ? barberoElegido : "todos";
  const consulta = useApi(() => getCalificaciones({ barberoId, sucursalId, pagina }), [barberoId, sucursalId, pagina]);
  const d = consulta.datos;

  return (
    <Pagina
      titulo="Calificaciones"
      porSucursal
      subtitulo="Lo que opinan los clientes"
      acciones={
        <label style={{ height: "46px", padding: "0 16px", borderRadius: "10px", border: "1px solid #E6E1D9", background: "#FFFFFF", display: "flex", alignItems: "center", gap: "8px", fontSize: "15px", fontWeight: 600, boxSizing: "border-box" }}>
          <Icono nombre="barbero" tam={18} />
          <span className="bi-oculto">Barbero</span>
          <select
            value={barberoId}
            onChange={(e) => {
              setBarberoId(e.target.value);
              setPagina(1);
            }}
            style={{ appearance: "none", WebkitAppearance: "none", border: 0, background: "transparent", font: "inherit", fontWeight: 600, color: "#1A1A1A" }}
          >
            <option value="todos">Todos los barberos</option>
            {(d?.barberos || []).map((b) => (
              <option key={b.id} value={b.id}>
                {b.nombre}
              </option>
            ))}
          </select>
        </label>
      }
    >
      <Consulta consulta={consulta}>
        {(c) => (
          <>
            <Kpis min={260}>
              <Kpi icono="estrella" fondo="#FBF1E0" color="#C4880F" valor={c.promedio == null ? "Sin datos" : unDecimal(c.promedio)} texto="promedio" />
              <Kpi icono="mensaje" fondo="#E8EDF8" color="#1E3A8A" valor={c.total} texto="calificaciones" />
              <Kpi icono="reloj" fondo="#EFEBE4" color="#1A1A1A" valor={c.sinCalificar} texto="citas sin calificar (30 días)" />
            </Kpis>
            <Columnas>
              <Columna flex="3 1 520px">
                <Seccion gap={0} titulo="Más recientes">
                  {c.total === 0 ? (
                    <Vacio icono="estrella" titulo="Sin datos" texto="Todavía no hay calificaciones." />
                  ) : (
                    <>
                      <div style={{ display: "flex", flexDirection: "column", paddingTop: "12px" }}>
                        {c.items.map((r) => (
                          <div key={r.id} style={{ display: "flex", gap: "14px", padding: "18px 0", borderTop: "1px solid #E6E1D9" }}>
                            <Avatar nombre={r.cliente.nombre} tam={42} tamTexto={15} />
                            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
                                <b style={{ fontSize: "15px" }}>{r.cliente.nombre}</b>
                                <span role="img" aria-label={`${r.estrellas} de 5 estrellas`} style={{ color: "#C4880F", fontSize: "17px", letterSpacing: "2px", whiteSpace: "nowrap" }}>
                                  {"★".repeat(r.estrellas)}
                                  <span style={{ color: "#B9BEC4" }}>{"★".repeat(5 - r.estrellas)}</span>
                                </span>
                              </div>
                              <span style={{ fontSize: "13.5px", color: "#5F5A54" }}>{`${r.servicio?.nombre} con ${r.barbero?.nombre}${r.sucursal ? ` en ${r.sucursal}` : ""} · ${fechaCorta(r.fechaCita)}`}</span>
                              <span style={{ fontSize: "15px", lineHeight: 1.45 }}>{r.comentario || "Sin comentario."}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <Paginacion datos={c} onPagina={setPagina} />
                    </>
                  )}
                </Seccion>
              </Columna>
              <Columna flex="2 1 320px">
                <Seccion gap={4} titulo="Por barbero">
                  {c.porBarbero.map(({ barbero, promedio }) => (
                    <div key={barbero.id} style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "8px 0" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15px" }}>
                        <span>{barbero.nombre}</span>
                        <b>{promedio == null ? "Sin datos" : unDecimal(promedio)}</b>
                      </div>
                      <div style={{ height: "8px", borderRadius: "4px", background: "#EFEBE4" }} aria-hidden="true">
                        <div style={{ height: "8px", width: `${promedio == null ? 0 : Math.round((promedio / 5) * 100)}%`, borderRadius: "4px", background: "#C4880F" }} />
                      </div>
                    </div>
                  ))}
                  <span style={{ fontSize: "13px", color: "#5F5A54", paddingTop: "8px" }}>Solo cuentan citas terminadas, una calificación por cita (1 a 5 estrellas).</span>
                </Seccion>
              </Columna>
            </Columnas>
          </>
        )}
      </Consulta>
    </Pagina>
  );
}
