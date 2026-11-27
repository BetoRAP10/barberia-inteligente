import { useState } from "react";
import Pagina from "../components/Pagina";
import { Columna, Columnas, Consulta, Enlace, Estado, Icono, Kpi, Kpis, Modal, Paginacion, Seccion, Tabla, Td, Titulo, Vacio } from "../components/ui";
import { useApi } from "../../hooks/useApi";
import { getPagos } from "../../services/api";
import { useSucursalAdmin } from "../sucursalActiva";
import { dinero, dineroExacto } from "../../lib/formato";
import { fechaCorta, fechaDe, horaDe, numDia, fecha as aFecha } from "../../lib/tiempo";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const rango = (d, h) => (d === h ? `${numDia(d)} de ${MESES[aFecha(d).month()]}` : `Del ${numDia(d)} al ${numDia(h)} de ${MESES[aFecha(h).month()]}`);

function Recibo({ pago, onCerrar }) {
  return (
    <Modal abierto={!!pago} titulo="Comprobante" onCerrar={onCerrar} ancho={440}>
      {pago ? (
        <>
          <span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", padding: "4px 10px", borderRadius: "6px", background: "#FBF1E0", color: "#A15C07" }}>MODO PRUEBA</span>
          {[
            ["Cliente", pago.cliente],
            ["Servicio", pago.servicio],
            ["Sucursal", pago.sucursal || "—"],
            ["Tarjeta", `${pago.marca} •••• ${pago.ultimos4}`],
            ["Pagado", `${fechaCorta(fechaDe(pago.fecha))} · ${horaDe(pago.fecha)}`],
            ["Folio", pago.folio],
            ["Referencia Stripe", pago.refStripe],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: "12px", fontSize: "15px" }}>
              <span style={{ color: "#5F5A54" }}>{k}</span>
              <b style={{ fontWeight: 600, textAlign: "right", wordBreak: "break-all" }}>{v}</b>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: "12px", borderTop: "1px solid #E6E1D9" }}>
            <Estado tipo="pagado" texto="Pagado completo" />
            <Titulo tam={30}>{dineroExacto(pago.monto)}</Titulo>
          </div>
          <span style={{ fontSize: "12.5px", color: "#5F5A54", textAlign: "center" }}>Pago de prueba · no es una factura fiscal</span>
        </>
      ) : null}
    </Modal>
  );
}

// Web-Pagos (RF-W08, RF-W10): solo cuentan los pagos confirmados por Stripe.
export default function WebPagos() {
  const [periodo, setPeriodo] = useState("mes");
  const [pagina, setPagina] = useState(1);
  const [recibo, setRecibo] = useState(null);
  const [sucursalId] = useSucursalAdmin();
  const consulta = useApi(() => getPagos({ periodo, pagina, sucursalId }), [periodo, pagina, sucursalId]);
  const d = consulta.datos;
  const max = d?.composicion[0]?.total || 1;

  return (
    <Pagina
      titulo="Pagos"
      porSucursal
      subtitulo={d ? rango(d.periodoDesde, d.periodoHasta) : "Cargando…"}
      acciones={
        <>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", padding: "4px 10px", borderRadius: "6px", background: "#FBF1E0", color: "#A15C07" }}>MODO PRUEBA</span>
          <label style={{ position: "relative", height: "46px", padding: "0 16px", borderRadius: "10px", border: "1px solid #E6E1D9", background: "#FFFFFF", display: "flex", alignItems: "center", gap: "8px", fontSize: "15px", fontWeight: 600, boxSizing: "border-box" }}>
            <Icono nombre="calendario" tam={18} />
            <span className="bi-oculto">Periodo</span>
            <select
              value={periodo}
              onChange={(e) => {
                setPeriodo(e.target.value);
                setPagina(1);
              }}
              style={{ appearance: "none", WebkitAppearance: "none", border: 0, background: "transparent", font: "inherit", fontWeight: 600, color: "#1A1A1A", paddingRight: "4px" }}
            >
              <option value="hoy">Hoy</option>
              <option value="semana">Esta semana</option>
              <option value="mes">Este mes</option>
            </select>
          </label>
        </>
      }
    >
      <Recibo pago={recibo} onCerrar={() => setRecibo(null)} />
      <Consulta consulta={consulta}>
        {(p) => (
          <>
            <Kpis>
              <Kpi icono="dinero" fondo="#E8F3E9" color="#2E7D32" valor={dinero(p.totalCobrado)} texto={`cobrado · ${p.cantidadPagados} pagos`} />
              <Kpi icono="recibo" fondo="#EFEBE4" color="#1A1A1A" valor={dinero(p.ticket)} texto="ticket promedio" />
              <Kpi icono="reloj" fondo="#FBF1E0" color="#A15C07" valor={p.enProceso} texto="pagos en proceso" />
              <Kpi icono="aviso" fondo="#FBEAEA" color="#C62828" valor={p.fallidos} texto="pagos fallidos" />
            </Kpis>
            <Columnas>
              <Columna>
                <Seccion titulo="Pagos">
                  {!p.items.length ? (
                    <Vacio icono="dinero" titulo="Sin pagos" texto="No hay pagos en este periodo." />
                  ) : (
                    <>
                      <Tabla etiqueta="Pagos" minimo={840} columnas={["Fecha", "Cliente", "Sucursal", "Servicio", "Monto", "Tarjeta", "Estado", "Comprobante"]}>
                        {p.items.map((x) => (
                          <tr key={x.id}>
                            <Td>{`${fechaCorta(fechaDe(x.fecha))} · ${horaDe(x.fecha)}`}</Td>
                            <Td>{x.cliente}</Td>
                            <Td>{x.sucursal || "—"}</Td>
                            <Td>{x.servicio}</Td>
                            <Td>{dineroExacto(x.monto)}</Td>
                            <Td>{`${x.marca} •••• ${x.ultimos4}`}</Td>
                            <Td>
                              <Estado tipo={x.estado} />
                            </Td>
                            <Td>{x.estado === "pagado" ? <Enlace onClick={() => setRecibo(x)}>Ver</Enlace> : "—"}</Td>
                          </tr>
                        ))}
                      </Tabla>
                      <Paginacion datos={p} onPagina={setPagina} nombre="pagos" />
                    </>
                  )}
                </Seccion>
              </Columna>
              <Columna flex="1 1 320px">
                <Seccion gap={4} titulo="¿De dónde sale el total?">
                  {p.composicion.map((c) => (
                    <div key={c.servicio} style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "10px 0" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15px" }}>
                        <span>
                          {`${c.servicio} `}
                          <span style={{ color: "#5F5A54" }}>{`× ${c.cantidad}`}</span>
                        </span>
                        <b>{dinero(c.total)}</b>
                      </div>
                      <div style={{ height: "8px", borderRadius: "4px", background: "#EFEBE4" }} aria-hidden="true">
                        <div style={{ height: "8px", width: `${Math.round((c.total / max) * 100)}%`, borderRadius: "4px", background: "#C62828" }} />
                      </div>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: "12px", borderTop: "1px solid #E6E1D9" }}>
                    <b style={{ fontSize: "16px" }}>Total</b>
                    <Titulo tam={32}>{dineroExacto(p.totalCobrado)}</Titulo>
                  </div>
                  <span style={{ fontSize: "13px", color: "#5F5A54", lineHeight: 1.45 }}>
                    Todas las citas se pagan completas con tarjeta al agendar (Stripe, modo prueba). Solo cuentan los pagos confirmados por Stripe; en proceso y fallidos no suman.
                  </span>
                </Seccion>
              </Columna>
            </Columnas>
          </>
        )}
      </Consulta>
    </Pagina>
  );
}
