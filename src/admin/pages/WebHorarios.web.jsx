import { useState } from "react";
import Pagina from "../components/Pagina";
import { Aviso, Avatar, Boton, Campo, Columna, Columnas, Confirmar, Consulta, Icono, Interruptor, Seccion, Tabla, Td, Titulo, Vacio } from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { borrarBloqueo, crearBloqueo, getBarberosAdmin, getHorarios, guardarHorario, previsualizarBloqueo } from "../../services/api";
import { useSucursalAdmin } from "../sucursalActiva";
import { deFechaNumerica, fechaCortaConDia, sumarDias, hoy, fechaNumerica } from "../../lib/tiempo";
import { horaValida, validarBloqueo } from "../../logic/validaciones";

const DIAS = [
  [1, "Lunes"],
  [2, "Martes"],
  [3, "Miércoles"],
  [4, "Jueves"],
  [5, "Viernes"],
  [6, "Sábado"],
  [0, "Domingo"],
];
const INPUT_HORA = { font: "inherit", fontSize: "15px", width: "72px", height: "40px", padding: "0 10px", borderRadius: "10px", border: "1.5px solid #E6E1D9", background: "#FFFFFF", color: "#1A1A1A", boxSizing: "border-box" };

function HoraCelda({ valor, onCambio, etiqueta, error }) {
  return <input aria-label={etiqueta} value={valor || ""} placeholder="hh:mm" onChange={(e) => onCambio(e.target.value)} style={{ ...INPUT_HORA, border: error ? "2px solid #C62828" : INPUT_HORA.border }} />;
}

function Semana({ barbero }) {
  const consulta = useApi(() => getHorarios(barbero.id), [barbero.id]);
  return <Consulta consulta={consulta}>{(d) => <EditorSemana key={barbero.id} barbero={barbero} inicial={d.semana} />}</Consulta>;
}

function EditorSemana({ barbero, inicial }) {
  const [semana, setSemana] = useState(() => JSON.parse(JSON.stringify(inicial)));
  const [aviso, setAviso] = useState(null);
  const guardar = useAccion(guardarHorario);

  const cambiar = (dia, campo, valor) => setSemana((s) => ({ ...s, [dia]: { ...s[dia], [campo]: valor } }));
  const cambiarDescanso = (dia, i, valor) =>
    setSemana((s) => {
      const d = s[dia].descanso ? [...s[dia].descanso] : ["", ""];
      d[i] = valor;
      return { ...s, [dia]: { ...s[dia], descanso: d[0] || d[1] ? d : null } };
    });

  const malo = (v) => v && !horaValida(v);
  const enviar = async () => {
    const invalido = DIAS.some(([d]) => {
      const x = semana[d];
      return x.abre && (!horaValida(x.entra || "") || !horaValida(x.sale || "") || (x.descanso && x.descanso.some((h) => !horaValida(h))));
    });
    if (invalido) return setAviso({ tipo: "error", texto: "Revisa las horas: escríbelas como hh:mm." });
    try {
      const r = await guardar.ejecutar(barbero.id, semana);
      setAviso(r.afectadas ? { tipo: "aviso", texto: `Horario guardado. ${r.afectadas} citas futuras quedan fuera del horario: no se borraron, revísalas en la agenda.` } : { tipo: "exito", texto: "Horario guardado. La app ya ofrece las horas nuevas." });
    } catch (e) {
      setAviso({ tipo: "error", texto: e.codigo === "SIN_CONEXION" ? "No hay conexión. No se guardó el horario." : e.message });
    }
  };

  return (
    <Seccion
      titulo={`Semana de ${barbero.corto}`}
      accion={
        <Boton variante="oscuro" onClick={enviar} cargando={guardar.enviando} disabled={!semana}>
          Guardar horario
        </Boton>
      }
    >
      {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}
      {semana && (
            <Tabla etiqueta={`Horario de ${barbero.nombre}`} minimo={620} columnas={["Día", "¿Abre?", "Entra", "Sale", "Descanso"]}>
              {DIAS.map(([d, nombre]) => {
                const x = semana[d];
                return (
                  <tr key={d}>
                    <Td>
                      <b style={{ fontWeight: 600 }}>{nombre}</b>
                    </Td>
                    <Td>
                      <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <Interruptor
                          activo={x.abre}
                          etiqueta={`${nombre} abierto`}
                          onCambio={(v) => setSemana((s) => ({ ...s, [d]: v ? { abre: true, entra: s[d].entra || "09:00", sale: s[d].sale || "19:00", descanso: s[d].descanso } : { ...s[d], abre: false } }))}
                        />
                        <span style={{ color: x.abre ? "#2E7D32" : "#5F5A54", fontWeight: 600 }}>{x.abre ? "Abierto" : "Cerrado"}</span>
                      </span>
                    </Td>
                    <Td>{x.abre ? <HoraCelda etiqueta={`${nombre}: entra`} valor={x.entra} error={malo(x.entra)} onCambio={(v) => cambiar(d, "entra", v)} /> : "—"}</Td>
                    <Td>{x.abre ? <HoraCelda etiqueta={`${nombre}: sale`} valor={x.sale} error={malo(x.sale)} onCambio={(v) => cambiar(d, "sale", v)} /> : "—"}</Td>
                    <Td>
                      {x.abre ? (
                        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <HoraCelda etiqueta={`${nombre}: descanso desde`} valor={x.descanso?.[0]} error={malo(x.descanso?.[0])} onCambio={(v) => cambiarDescanso(d, 0, v)} />–
                          <HoraCelda etiqueta={`${nombre}: descanso hasta`} valor={x.descanso?.[1]} error={malo(x.descanso?.[1])} onCambio={(v) => cambiarDescanso(d, 1, v)} />
                        </span>
                      ) : (
                        "—"
                      )}
                    </Td>
                  </tr>
                );
              })}
            </Tabla>
      )}
      <span style={{ fontSize: "13.5px", color: "#5F5A54" }}>Una cita solo se puede agendar si cabe completa dentro del horario. Deja el descanso vacío si no hay.</span>
    </Seccion>
  );
}

function Bloqueos({ barbero }) {
  const consulta = useApi(() => getHorarios(barbero.id), [barbero.id]);
  const [f, setF] = useState({ fecha: fechaNumerica(sumarDias(hoy(), 1)), desde: "16:00", hasta: "18:00", motivo: "" });
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState(null);
  const [aBorrar, setABorrar] = useState(null);
  const crear = useAccion(crearBloqueo);
  const borrar = useAccion(borrarBloqueo);
  const fechaISO = deFechaNumerica(f.fecha);
  const valido = fechaISO && horaValida(f.desde) && horaValida(f.hasta) && f.hasta > f.desde;
  const choques = useApi(() => (valido ? previsualizarBloqueo({ barberoId: barbero.id, fecha: fechaISO, desde: f.desde, hasta: f.hasta }) : Promise.resolve([])), [barbero.id, fechaISO, f.desde, f.hasta, valido]);

  const cambiar = (c) => (v) => {
    setF((x) => ({ ...x, [c]: v }));
    setErrores((e) => ({ ...e, [c]: undefined }));
    setAviso(null);
  };

  const guardar = async () => {
    const e = validarBloqueo({ fecha: fechaISO, desde: f.desde, hasta: f.hasta });
    if (Object.keys(e).length) return setErrores(e);
    try {
      const r = await crear.ejecutar({ barberoId: barbero.id, fecha: fechaISO, desde: f.desde, hasta: f.hasta, motivo: f.motivo });
      setAviso(r.choques ? { tipo: "aviso", texto: `Bloqueo guardado. ${r.choques} citas quedaron marcadas para reprogramar.` } : { tipo: "exito", texto: "Bloqueo guardado. Esas horas ya no se ofrecen en la app." });
      setF((x) => ({ ...x, motivo: "" }));
    } catch (err) {
      if (err.campos) setErrores(err.campos);
      else setAviso({ tipo: "error", texto: err.message });
    }
  };

  return (
    <Columnas>
      <Columna flex="1 1 280px">
        <Seccion gap={0} titulo="Próximos bloqueos">
          <Consulta consulta={consulta}>
            {(d) =>
              d.bloqueos.length === 0 ? (
                <Vacio icono="bloqueo" titulo="Sin bloqueos" />
              ) : (
                d.bloqueos.map((b) => (
                  <div key={b.id} style={{ display: "flex", gap: "12px", alignItems: "center", padding: "14px 0", borderTop: "1px solid #E6E1D9" }}>
                    <span style={{ width: "40px", height: "40px", flex: "none", borderRadius: "10px", background: "#EFEBE4", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icono nombre="bloqueo" tam={20} color="#5F5A54" />
                    </span>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "2px" }}>
                      <b style={{ fontSize: "15px", fontWeight: 600 }}>{`${fechaCortaConDia(b.fecha)} · ${b.todoElDia ? "todo el día" : `${b.desde} a ${b.hasta}`}`}</b>
                      <span style={{ fontSize: "13.5px", color: "#5F5A54" }}>{b.motivo}</span>
                    </div>
                    <button type="button" aria-label={`Quitar bloqueo del ${fechaCortaConDia(b.fecha)}`} onClick={() => setABorrar(b)} style={{ width: "40px", height: "40px", border: 0, borderRadius: "10px", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icono nombre="basura" tam={20} color="#C62828" />
                    </button>
                  </div>
                ))
              )
            }
          </Consulta>
        </Seccion>
      </Columna>
      <Columna flex="1.4 1 360px">
        <Seccion gap={14} titulo="Nuevo bloqueo">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(110px,1fr))", gap: "10px" }}>
            <Campo etiqueta="Fecha" valor={f.fecha} onCambio={cambiar("fecha")} error={errores.fecha} placeholder="dd/mm/aaaa" />
            <Campo etiqueta="Desde" valor={f.desde} onCambio={cambiar("desde")} error={errores.desde} placeholder="hh:mm" />
            <Campo etiqueta="Hasta" valor={f.hasta} onCambio={cambiar("hasta")} error={errores.hasta} placeholder="hh:mm" />
          </div>
          <Campo etiqueta="Motivo (solo lo ve la barbería)" valor={f.motivo} onCambio={cambiar("motivo")} placeholder="Ej. cita médica" />
          {valido && choques.datos?.length ? (
            <div role="status" style={{ padding: "14px", borderRadius: "12px", background: "#FBF1E0", display: "flex", flexDirection: "column", gap: "8px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "15px", fontWeight: 700, color: "#A15C07" }}>
                <Icono nombre="aviso" tam={20} color="#A15C07" grosor={2} />
                {choques.datos.length === 1 ? "Choca con 1 cita" : `Choca con ${choques.datos.length} citas`}
              </span>
              {choques.datos.map((c) => (
                <span key={c.id} style={{ fontSize: "14px" }}>{`${c.hora} · ${c.cliente.nombre} · ${c.servicio.nombre}`}</span>
              ))}
              <span style={{ fontSize: "13px", color: "#5F5A54" }}>No se cancelan solas: quedan marcadas para que las reprogrames.</span>
            </div>
          ) : null}
          {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <Boton variante="oscuro" onClick={guardar} cargando={crear.enviando}>
              Guardar bloqueo
            </Boton>
            <Boton variante="contorno" onClick={() => setF({ fecha: fechaNumerica(sumarDias(hoy(), 1)), desde: "", hasta: "", motivo: "" })}>
              Descartar
            </Boton>
          </div>
        </Seccion>
      </Columna>
      <Confirmar
        abierto={!!aBorrar}
        titulo="¿Quitar el bloqueo?"
        textoConfirmar="Sí, quitar"
        enviando={borrar.enviando}
        onCerrar={() => setABorrar(null)}
        onConfirmar={async () => {
          await borrar.ejecutar(aBorrar.id).catch(() => {});
          setABorrar(null);
        }}
      >
        {aBorrar ? `${fechaCortaConDia(aBorrar.fecha)} · ${aBorrar.motivo}. Esas horas volverán a ofrecerse en la app.` : ""}
      </Confirmar>
    </Columnas>
  );
}

// Web-Horarios (RF-W05): horario semanal por barbero y bloqueos.
export default function WebHorarios() {
  const barberos = useApi(getBarberosAdmin);
  const [sucursalId] = useSucursalAdmin();
  const [elegido, setSelId] = useState("b1");
  const deSucursal = (barberos.datos || []).filter((b) => sucursalId === "todas" || b.sucursalId === sucursalId);
  // Si el barbero elegido no es de la sucursal que se está viendo, se toma el primero de ella.
  const sel = deSucursal.find((b) => b.id === elegido) || deSucursal[0];
  const selId = sel?.id;
  return (
    <Pagina titulo="Horarios" subtitulo="Cuándo atiende cada barbero y cuándo no" porSucursal>
      <Consulta consulta={barberos}>
        {() => (
          <Columnas>
            <div style={{ flex: "1 1 220px", minWidth: 0 }}>
              <Seccion gap={4} titulo="Barberos">
                {deSucursal.length === 0 ? <span style={{ fontSize: "14px", color: "#5F5A54", padding: "8px 0" }}>Esta sucursal no tiene barberos.</span> : null}
                {deSucursal.map((b) => {
                  const activo = b.id === selId;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => setSelId(b.id)}
                      style={{ display: "flex", alignItems: "center", gap: "12px", width: "100%", padding: "12px", borderRadius: "12px", border: 0, background: activo ? "#E8EDF8" : "transparent", font: "inherit", textAlign: "left", color: b.activo ? "#1A1A1A" : "#5F5A54" }}
                    >
                      <Avatar nombre={b.nombre} tam={40} fondo={activo ? "#1E3A8A" : "#EFEBE4"} color={activo ? "#FFFFFF" : "#1A1A1A"} tamTexto={14} />
                      <span style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                        <b style={{ fontSize: "15px", fontWeight: 600 }}>{b.nombre}</b>
                        <span style={{ fontSize: "13px", color: "#5F5A54" }}>{`${b.sucursal || "Sin sucursal"} · ${b.activo ? "Activo" : "Inactivo"}`}</span>
                      </span>
                    </button>
                  );
                })}
              </Seccion>
            </div>
            <div style={{ flex: "3 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: "24px" }}>
              {sel ? (
                <>
                  <Semana barbero={sel} />
                  <Bloqueos barbero={sel} />
                </>
              ) : (
                <Seccion>
                  <Titulo>Elige un barbero</Titulo>
                </Seccion>
              )}
            </div>
          </Columnas>
        )}
      </Consulta>
    </Pagina>
  );
}
