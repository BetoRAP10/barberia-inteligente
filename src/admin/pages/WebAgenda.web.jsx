import { useMemo, useState } from "react";
import Pagina from "../components/Pagina";
import NuevaCita from "../components/NuevaCita";
import {
  Aviso, Avatar, Boton, Campo, Columna, Columnas, Confirmar, Consulta, Estado, EstadoPagoCelda, Filtro, Icono, Paginacion, PersonaCelda, Seccion, Segmentado, Tabla, Td, Titulo, Vacio,
} from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { cambiarCitaAdmin, cancelarCitaAdmin, getAgendaAdmin, getCitaAdmin, marcarTerminada } from "../../services/api";
import { useSucursalAdmin } from "../sucursalActiva";
import { aMin, inicioSemana, deFechaNumerica, diaCorto, fechaCorta, fechaLarga, fechaNumerica, hoy, nombreDia, numDia, sumarDias } from "../../lib/tiempo";
import { dineroExacto } from "../../lib/formato";
import { horaValida } from "../../logic/validaciones";

const PX_HORA = 64;
const may = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Colores de cada bloque según el estado (con texto, no solo color). */
function estiloCita(c, sel) {
  if (sel) return { background: "#1E3A8A", border: "3px solid #C62828", color: "#FFFFFF" };
  if (c.estado === "terminada") return { background: "#EFEBE4", border: "none", color: "#5F5A54" };
  if (c.estado === "por_confirmar" || c.estado === "sin_apartar") return { background: "#FFFFFF", border: "2px dashed #A15C07", color: "#A15C07" };
  if (c.estado === "cancelada") return { background: "#F6F3EE", border: "1px dashed #B9BEC4", color: "#5F5A54", textDecoration: "line-through" };
  return { background: "#E8EDF8", border: "none", color: "#1E3A8A" };
}
function detalleCita(c) {
  if (c.estado === "terminada") return `${c.servicio.nombre} · terminada`;
  if (c.estado === "cancelada") return `${c.servicio.nombre} · cancelada`;
  if (c.estadoPago === "en_proceso") return `${c.servicio.nombre} · pago en proceso`;
  if (c.estadoPago === "fallo") return `${c.servicio.nombre} · pago falló`;
  if (c.estado === "sin_apartar") return `${c.servicio.nombre} · sin pagar`;
  return c.servicio.nombre;
}

const BOTON_CUADRO = { width: "44px", height: "44px", border: "1px solid #E6E1D9", borderRadius: "10px", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" };

function Leyenda() {
  const item = (estilo, texto) => (
    <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <span aria-hidden="true" style={{ width: "18px", height: "14px", borderRadius: "4px", boxSizing: "border-box", ...estilo }} />
      {texto}
    </span>
  );
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "18px", fontSize: "13.5px", color: "#5F5A54" }}>
      {item({ background: "#E8EDF8" }, "Confirmada")}
      {item({ background: "#FFFFFF", border: "2px dashed #A15C07" }, "Por confirmar / sin apartar")}
      {item({ background: "#EFEBE4" }, "Terminada")}
      {item({ background: "repeating-linear-gradient(45deg, #EFEBE4 0 4px, #FFFFFF 4px 8px)", border: "1px solid #E6E1D9" }, "Bloqueo")}
    </div>
  );
}

function VistaDia({ datos, selId, onSel }) {
  const abiertas = datos.columnas.filter((c) => c.abre);
  if (!abiertas.length) return <Vacio titulo="Cerrado" texto="Este día la barbería no atiende." />;
  const inicio = 9;
  const fin = 19;
  const horas = Array.from({ length: fin - inicio }, (_, i) => inicio + i);
  const alto = horas.length * PX_HORA;
  const top = (hhmm) => ((aMin(hhmm) - inicio * 60) * PX_HORA) / 60;
  return (
    <div className="bi-tabla">
      <div style={{ display: "flex", minWidth: `${56 + datos.columnas.length * 200}px` }}>
        <div style={{ width: "56px", flex: "none", paddingTop: "56px" }} aria-hidden="true">
          {horas.map((h) => (
            <div key={h} style={{ height: `${PX_HORA}px`, fontSize: "13px", color: "#5F5A54", textAlign: "right", paddingRight: "10px", boxSizing: "border-box", transform: "translateY(-8px)" }}>
              {`${h}:00`}
            </div>
          ))}
        </div>
        {datos.columnas.map((col) => (
          <div key={col.barbero.id} style={{ flex: 1, minWidth: "180px", display: "flex", flexDirection: "column" }}>
            <div style={{ height: "56px", display: "flex", alignItems: "center", gap: "10px", padding: "0 8px" }}>
              <Avatar nombre={col.barbero.nombre} fondo="#141414" color="#FFFFFF" tamTexto={12} />
              <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                <b style={{ fontSize: "15px", whiteSpace: "nowrap" }}>{col.barbero.nombre}</b>
                {col.sucursal ? <span style={{ fontSize: "12.5px", color: "#5F5A54" }}>{col.sucursal}</span> : null}
              </span>
            </div>
            <div style={{ position: "relative", height: `${alto}px` }} role="list" aria-label={`Citas de ${col.barbero.nombre}`}>
              {horas.map((h, i) => (
                <div key={h} style={{ position: "absolute", left: 0, right: 0, top: `${i * PX_HORA}px`, borderTop: "1px solid #E6E1D9" }} />
              ))}
              {!col.abre ? <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(45deg, #EFEBE4 0 6px, #FFFFFF 6px 12px)", opacity: 0.6 }} /> : null}
              {col.bloqueos.map((b) => (
                <div
                  key={b.id}
                  role="listitem"
                  style={{ position: "absolute", left: "6px", right: "6px", top: `${top(b.hora)}px`, height: `${top(b.fin) - top(b.hora) - 4}px`, boxSizing: "border-box", borderRadius: "10px", padding: "8px 10px", background: "repeating-linear-gradient(45deg, #EFEBE4 0 6px, #FFFFFF 6px 12px)", border: "1px solid #E6E1D9", color: "#5F5A54", overflow: "hidden", display: "flex", flexDirection: "column", gap: "2px" }}
                >
                  <span style={{ fontSize: "14px", fontWeight: 700 }}>{b.motivo}</span>
                  <span style={{ fontSize: "12.5px", opacity: 0.9 }}>Bloqueado</span>
                </div>
              ))}
              {col.citas.map((c) => {
                const sel = c.id === selId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="listitem"
                    aria-pressed={sel}
                    aria-label={`${c.hora} ${c.cliente.nombre}, ${detalleCita(c)}`}
                    onClick={() => onSel(c.id)}
                    style={{ position: "absolute", left: "6px", right: "6px", top: `${top(c.hora)}px`, height: `${(c.duracion * PX_HORA) / 60 - 4}px`, boxSizing: "border-box", borderRadius: "10px", padding: "8px 10px", overflow: "hidden", display: "flex", flexDirection: "column", gap: "2px", textAlign: "left", font: "inherit", ...estiloCita(c, sel) }}
                  >
                    <span style={{ fontSize: "14px", fontWeight: 700, whiteSpace: "nowrap" }}>{`${c.hora} ${c.cliente.nombre}`}</span>
                    <span style={{ fontSize: "12.5px", opacity: 0.9, whiteSpace: "nowrap" }}>{detalleCita(c)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VistaSemana({ datos, selId, onSel, onDia }) {
  return (
    <div className="bi-tabla">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(120px, 1fr))", gap: "8px", minWidth: "860px" }}>
        {datos.dias.map((d) => (
          <div key={d.fecha} style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0 }}>
            <button
              type="button"
              onClick={() => onDia(d.fecha)}
              aria-label={`Ver ${nombreDia(d.fecha)} ${numDia(d.fecha)} por día`}
              style={{ height: "52px", border: 0, borderRadius: "10px", background: d.fecha === hoy() ? "#1E3A8A" : "#EFEBE4", color: d.fecha === hoy() ? "#FFFFFF" : "#1A1A1A", font: "inherit", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}
            >
              <span style={{ fontSize: "12.5px" }}>{diaCorto(d.fecha)}</span>
              <span style={{ fontFamily: "'Bebas Neue', Impact, sans-serif", fontSize: "22px", lineHeight: 1 }}>{numDia(d.fecha)}</span>
            </button>
            {d.citas.length === 0 ? <span style={{ fontSize: "13px", color: "#5F5A54", padding: "6px 2px" }}>Sin citas</span> : null}
            {d.citas.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === selId}
                onClick={() => onSel(c.id)}
                style={{ boxSizing: "border-box", borderRadius: "10px", padding: "8px", textAlign: "left", font: "inherit", display: "flex", flexDirection: "column", gap: "2px", ...estiloCita(c, c.id === selId) }}
              >
                <span style={{ fontSize: "13.5px", fontWeight: 700 }}>{`${c.hora} ${c.barbero.corto}`}</span>
                <span style={{ fontSize: "12.5px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.cliente.nombre}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function VistaLista({ datos, onSel, onPagina }) {
  if (!datos.total) return <Vacio titulo="Sin citas" texto="No hay citas con estos filtros a partir de esta fecha." />;
  return (
    <>
      <Tabla etiqueta="Lista de citas" minimo={840} columnas={["Fecha", "Cliente", "Barbero", "Sucursal", "Servicio", "Cita", "Pago", ""]}>
        {datos.items.map((c) => (
          <tr key={c.id}>
            <Td>
              <b>{`${fechaCorta(c.fecha)} · ${c.hora}`}</b>
            </Td>
            <Td>
              <PersonaCelda nombre={c.cliente.nombre} />
            </Td>
            <Td>{c.barbero.corto}</Td>
            <Td>{c.sucursal?.nombre || "—"}</Td>
            <Td>{c.servicio.nombre}</Td>
            <Td>
              <Estado tipo={c.estado} />
            </Td>
            <Td>
              <EstadoPagoCelda cita={c} />
            </Td>
            <Td>
              <button type="button" onClick={() => onSel(c.id)} style={{ border: 0, background: "none", color: "#1E3A8A", fontWeight: 600, font: "inherit", textDecoration: "underline", padding: "6px" }}>
                Ver
              </button>
            </Td>
          </tr>
        ))}
      </Tabla>
      <Paginacion datos={datos} onPagina={onPagina} nombre="citas" />
    </>
  );
}

/** Fecha y hora nuevas; valida el formato y el choque de horario al guardar (RN-04). */
function CambiarHorario({ cita, onAviso }) {
  const [fechaTxt, setFechaTxt] = useState(fechaNumerica(cita.fecha));
  const [hora, setHora] = useState(cita.hora);
  const [errores, setErrores] = useState({});
  const guardar = useAccion(cambiarCitaAdmin);
  const c = cita;

  const guardarCambio = async () => {
    const e = {};
    const fecha = deFechaNumerica(fechaTxt);
    if (!fecha) e.fecha = "Escribe la fecha como dd/mm/aaaa.";
    if (!horaValida(hora)) e.hora = "Escribe la hora como hh:mm.";
    if (Object.keys(e).length) return setErrores(e);
    try {
      await guardar.ejecutar(c.id, { fecha, hora });
      onAviso({ tipo: "exito", texto: "Horario cambiado. Se avisó al cliente por correo." });
    } catch (err) {
      if (err.codigo === "HORA_OCUPADA") setErrores({ hora: `${c.barbero.corto} ya tiene cita a esa hora.` });
      else onAviso({ tipo: "error", texto: err.codigo === "SIN_CONEXION" ? "No hay conexión. La cita no cambió." : err.message });
    }
  };

  return (
    <>
      <Titulo nivel={3} tam={22}>
        Cambiar horario
      </Titulo>
      <div style={{ display: "flex", gap: "10px" }}>
        <Campo etiqueta="Fecha" valor={fechaTxt} onCambio={(v) => { setFechaTxt(v); setErrores((e) => ({ ...e, fecha: undefined })); }} error={errores.fecha} ancho="55%" />
        <Campo etiqueta="Hora" valor={hora} onCambio={(v) => { setHora(v); setErrores((e) => ({ ...e, hora: undefined })); }} error={errores.hora} ancho="45%" />
      </div>
      <Boton variante="oscuro" ancho alto={48} cargando={guardar.enviando} onClick={guardarCambio}>
        Guardar cambio
      </Boton>
    </>
  );
}

function Detalle({ id, onCerrar }) {
  const consulta = useApi(() => getCitaAdmin(id), [id]);
  const [aviso, setAviso] = useState(null);
  const [cancelar, setCancelar] = useState(false);
  const terminar = useAccion(marcarTerminada);
  const anular = useAccion(cancelarCitaAdmin);

  return (
    <Seccion gap={14} etiqueta="Detalle de la cita">
      <Consulta consulta={consulta}>
        {(cita) => {
          const editable = ["confirmada", "por_confirmar"].includes(cita.estado);
          return (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "#5F5A54" }}>{`CITA #${cita.id}`}</span>
                <button type="button" aria-label="Cerrar detalle" onClick={onCerrar} style={{ width: "40px", height: "40px", border: 0, background: "#EFEBE4", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icono nombre="cerrar" tam={18} grosor={2} />
                </button>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <Avatar nombre={cita.cliente.nombre} tam={52} fondo="#141414" color="#FFFFFF" tamTexto={18} />
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <Titulo tam={30}>{cita.cliente.nombre}</Titulo>
                  <span style={{ fontSize: "14px", color: "#5F5A54" }}>{cita.origen === "repetir" ? "Llegó desde «Repetir mi último corte»" : "Agendó desde la app"}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                <Estado tipo={cita.estado} />
                <EstadoPagoCelda cita={cita} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "14px 0", borderTop: "1px solid #E6E1D9", borderBottom: "1px solid #E6E1D9" }}>
                {[
                  ["Servicio", `${cita.servicio.nombre} · ${cita.duracion} min`],
                  ["Sucursal", cita.sucursal?.nombre || "—"],
                  ["Barbero", cita.barbero.nombre],
                  ["Horario", `${fechaCorta(cita.fecha)} · ${cita.hora} – ${cita.fin}`],
                  ...(cita.pago ? [["Tarjeta", `${cita.pago.marca} •••• ${cita.pago.ultimos4}`]] : []),
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: "12px", fontSize: "15px" }}>
                    <span style={{ color: "#5F5A54" }}>{k}</span>
                    <b style={{ fontWeight: 600, textAlign: "right" }}>{v}</b>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <b style={{ fontSize: "16px" }}>{cita.estadoPago === "pagado" ? "Pagado" : "Total"}</b>
                  <Titulo tam={28}>{dineroExacto(cita.precio)}</Titulo>
                </div>
              </div>
              {cita.indicaciones ? <div style={{ padding: "12px 14px", borderRadius: "12px", background: "#EFEBE4", fontSize: "14.5px", lineHeight: 1.45 }}>{`«${cita.indicaciones}»`}</div> : null}
              {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}
              {cita.porRevisar ? <Aviso tipo="aviso">Esta cita choca con un bloqueo. Reprográmala.</Aviso> : null}
              {editable ? (
                <>
                  <CambiarHorario key={`${cita.id}-${cita.fecha}-${cita.hora}`} cita={cita} onAviso={setAviso} />
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "10px" }}>
                    <Boton variante="contorno" icono="check" ancho disabled={cita.estado !== "confirmada"} cargando={terminar.enviando} onClick={() => terminar.ejecutar(cita.id).catch(() => {})}>
                      Terminada
                    </Boton>
                    <Boton variante="contornoRojo" icono="cerrar" ancho onClick={() => setCancelar(true)}>
                      Cancelar
                    </Boton>
                  </div>
                  <span style={{ fontSize: "12.5px", color: "#5F5A54" }}>Cancelar no devuelve el pago automáticamente.</span>
                </>
              ) : (
                <span style={{ fontSize: "13.5px", color: "#5F5A54" }}>
                  {cita.estado === "sin_apartar" ? "La cita se aparta cuando el cliente pague desde su app." : "Esta cita ya no se puede modificar."}
                </span>
              )}
              <Confirmar
                abierto={cancelar}
                titulo="¿Cancelar la cita?"
                textoConfirmar="Sí, cancelar"
                enviando={anular.enviando}
                error={anular.error?.message}
                onCerrar={() => setCancelar(false)}
                onConfirmar={async () => {
                  try {
                    await anular.ejecutar(cita.id);
                    setCancelar(false);
                    setAviso({ tipo: "exito", texto: "Cita cancelada. El horario quedó libre." });
                  } catch {
                    // se muestra en el modal
                  }
                }}
              >
                {`${cita.cliente.nombre} · ${fechaCorta(cita.fecha)} ${cita.hora}. `}
                {cita.estadoPago === "pagado" ? <b style={{ color: "#1A1A1A" }}>Ya está pagada: cancelar no regresa el dinero automáticamente.</b> : "El horario quedará libre."}
              </Confirmar>
            </>
          );
        }}
      </Consulta>
    </Seccion>
  );
}

// Web-Agenda (RF-W06, RF-W07): vistas Día, Semana y Lista con filtros.
export default function WebAgenda() {
  const [fecha, setFecha] = useState(hoy());
  const [vista, setVista] = useState("dia");
  const [filtros, setFiltros] = useState({ barberoId: "todos", clienteId: "todos", estado: "activas", estadoPago: "todos" });
  const [pagina, setPagina] = useState(1);
  const [selId, setSelId] = useState(undefined);
  const [nueva, setNueva] = useState(false);
  const [sucursalId] = useSucursalAdmin();
  const consulta = useApi(() => getAgendaAdmin({ fecha, vista, pagina, sucursalId, ...filtros }), [fecha, vista, pagina, sucursalId, filtros]);

  // Al abrir, se selecciona la siguiente cita pendiente del día (como en el mockup).
  const primera = useMemo(() => {
    const cols = consulta.datos?.columnas;
    if (!cols) return null;
    return cols.flatMap((c) => c.citas).filter((c) => ["confirmada", "por_confirmar"].includes(c.estado)).sort((a, b) => a.hora.localeCompare(b.hora))[0]?.id ?? null;
  }, [consulta.datos]);
  const seleccion = selId === undefined ? primera : selId;

  const filtro = (campo) => (v) => {
    setFiltros((f) => ({ ...f, [campo]: v }));
    setPagina(1);
  };
  const mover = (n) => {
    setFecha((f) => (n === 0 ? hoy() : sumarDias(f, vista === "semana" ? n * 7 : n)));
    setSelId(undefined);
    setPagina(1);
  };
  const d = consulta.datos;
  // Si el barbero del filtro no es de la sucursal elegida, el filtro vuelve a «Todos».
  const barberosFiltro = d?.barberosSucursal || [];
  if (d && filtros.barberoId !== "todos" && !barberosFiltro.some((b) => b.id === filtros.barberoId)) {
    setFiltros((f) => ({ ...f, barberoId: "todos" }));
  }

  return (
    <Pagina
      titulo="Agenda"
      porSucursal
      subtitulo={`${fechaLarga(fecha)} · hora de Hermosillo`}
      acciones={
        <>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <button type="button" aria-label={vista === "semana" ? "Semana anterior" : "Día anterior"} onClick={() => mover(-1)} style={BOTON_CUADRO}>
              <Icono nombre="atras" />
            </button>
            <button type="button" onClick={() => mover(0)} style={{ height: "44px", padding: "0 16px", border: "1px solid #E6E1D9", borderRadius: "10px", background: "#FFFFFF", font: "inherit", fontSize: "15px", fontWeight: 600 }}>
              Hoy
            </button>
            <button type="button" aria-label={vista === "semana" ? "Semana siguiente" : "Día siguiente"} onClick={() => mover(1)} style={BOTON_CUADRO}>
              <Icono nombre="siguiente" />
            </button>
          </div>
          <Boton variante="primario" icono="mas" onClick={() => setNueva(true)}>
            Nueva cita
          </Boton>
        </>
      }
    >
      <NuevaCita abierto={nueva} onCerrar={() => setNueva(false)} fechaInicial={fecha} sucursalInicial={sucursalId === "todas" ? null : sucursalId} />
      <Columnas>
        <Columna>
          <Seccion
            titulo={<Titulo>{vista === "semana" ? `Semana del ${fechaCorta(inicioSemana(fecha))}` : vista === "lista" ? `Desde el ${fechaCorta(fecha)}` : `${may(nombreDia(fecha))} ${numDia(fecha)}`}</Titulo>}
            accion={
              <Segmentado
                etiqueta="Vista"
                valor={vista}
                onCambio={(v) => {
                  setVista(v);
                  setPagina(1);
                }}
                opciones={[
                  { valor: "dia", texto: "Día" },
                  { valor: "semana", texto: "Semana" },
                  { valor: "lista", texto: "Lista" },
                ]}
              />
            }
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <Filtro etiqueta="Barbero" valor={filtros.barberoId} onCambio={filtro("barberoId")} opciones={[{ valor: "todos", texto: "Todos" }, ...barberosFiltro.map((b) => ({ valor: b.id, texto: b.nombre }))]} />
              <Filtro etiqueta="Cliente" valor={filtros.clienteId} onCambio={filtro("clienteId")} opciones={[{ valor: "todos", texto: "Cualquiera" }, ...(d?.clientes || []).map((c) => ({ valor: c.id, texto: c.nombre }))]} />
              <Filtro
                etiqueta="Estado de la cita"
                valor={filtros.estado}
                onCambio={filtro("estado")}
                opciones={[
                  { valor: "activas", texto: "Todas menos canceladas" },
                  { valor: "todas", texto: "Todas" },
                  { valor: "confirmada", texto: "Confirmada" },
                  { valor: "por_confirmar", texto: "Por confirmar" },
                  { valor: "sin_apartar", texto: "Sin apartar" },
                  { valor: "terminada", texto: "Terminada" },
                  { valor: "cancelada", texto: "Cancelada" },
                ]}
              />
              <Filtro
                etiqueta="Estado del pago"
                valor={filtros.estadoPago}
                onCambio={filtro("estadoPago")}
                opciones={[
                  { valor: "todos", texto: "Todos" },
                  { valor: "pagado", texto: "Pagado" },
                  { valor: "en_proceso", texto: "En proceso" },
                  { valor: "fallo", texto: "Falló" },
                  { valor: "sin_pago", texto: "Sin pago" },
                ]}
              />
            </div>
            <Leyenda />
            <Consulta consulta={consulta}>
              {(datos) =>
                datos.vista !== vista ? null : vista === "dia" ? (
                  <VistaDia datos={datos} selId={seleccion} onSel={setSelId} />
                ) : vista === "semana" ? (
                  <VistaSemana
                    datos={datos}
                    selId={seleccion}
                    onSel={setSelId}
                    onDia={(f) => {
                      setFecha(f);
                      setVista("dia");
                    }}
                  />
                ) : (
                  <VistaLista datos={datos} onSel={setSelId} onPagina={setPagina} />
                )
              }
            </Consulta>
          </Seccion>
        </Columna>
        <Columna flex="1 1 320px">
          {seleccion ? (
            <Detalle key={seleccion} id={seleccion} onCerrar={() => setSelId(null)} />
          ) : (
            <Seccion>
              <Vacio icono="calendario" titulo="Elige una cita" texto="Toca una cita de la agenda para ver su detalle, cambiarla o cancelarla." />
            </Seccion>
          )}
        </Columna>
      </Columnas>
    </Pagina>
  );
}
