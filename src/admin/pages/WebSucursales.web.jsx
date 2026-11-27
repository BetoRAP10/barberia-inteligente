import { useState } from "react";
import { router } from "expo-router";
import Pagina from "../components/Pagina";
import { Aviso, Avatar, Boton, BotonSuave, Campo, Columna, Columnas, Confirmar, Consulta, Enlace, Estado, Icono, Interruptor, Modal, Seccion, SOMBRA } from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { asignarBarberoSucursal, getBarberosAdmin, getSucursalesAdmin, guardarSucursal } from "../../services/api";
import { validarSucursal } from "../../logic/validaciones";

const vacia = { nombre: "", direccion: "", telefono: "", ubicacion: "", horarioTexto: "Lun a Vie · 9:00 a 19:00\nSábado · 9:00 a 15:00\nDomingo cerrado", activa: true };

const lugar = (b) => (b.sucursal ? `en ${b.sucursal}` : "sin sucursal");

/** Casillas para elegir los barberos de una sucursal nueva. */
function ElegirBarberos({ barberos, valor, onCambio }) {
  const activos = barberos.filter((b) => b.activo);
  return (
    <fieldset style={{ border: 0, margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
      <legend style={{ fontSize: "14px", fontWeight: 600, marginBottom: "8px" }}>Barberos que atenderán aquí (opcional)</legend>
      {activos.map((b) => {
        const on = valor.includes(b.id);
        return (
          <label key={b.id} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", padding: "6px 0" }}>
            <input type="checkbox" checked={on} onChange={() => onCambio(on ? valor.filter((x) => x !== b.id) : [...valor, b.id])} style={{ width: "20px", height: "20px", accentColor: "#1E3A8A" }} />
            <span style={{ fontWeight: 600 }}>{b.nombre}</span>
            <span style={{ fontSize: "13px", color: "#5F5A54" }}>{`ahora ${lugar(b)}`}</span>
          </label>
        );
      })}
      <span style={{ fontSize: "13px", color: "#5F5A54", lineHeight: 1.45 }}>Los que elijas dejan su sucursal actual. Si alguien tiene citas próximas, no se puede mover todavía.</span>
    </fieldset>
  );
}

/** Barberos de una sucursal: quitar y agregar desde aquí. */
function BarberosDeSucursal({ sucursal, barberos, onAviso }) {
  const mover = useAccion(asignarBarberoSucursal);
  const [elegido, setElegido] = useState("");
  const [confirmar, setConfirmar] = useState(null); // { barbero, destinoId }
  const [error, setError] = useState(null);
  const aqui = barberos.filter((b) => b.sucursalId === sucursal.id);
  const otros = barberos.filter((b) => b.activo && b.sucursalId !== sucursal.id);

  const hacer = async () => {
    const { barbero, destinoId } = confirmar;
    setError(null);
    try {
      await mover.ejecutar(barbero.id, destinoId);
      setConfirmar(null);
      setElegido("");
      onAviso(destinoId ? `${barbero.nombre} ahora atiende en ${sucursal.nombre}.` : `${barbero.nombre} ya no atiende en ${sucursal.nombre}. Queda sin sucursal hasta que lo asignes a otra.`);
    } catch (e) {
      setError(e.codigo === "SIN_CONEXION" ? "No hay conexión. No se movió a nadie." : e.message);
    }
  };

  return (
    <Seccion gap={12} titulo={`Barberos en ${sucursal.nombre}`}>
      {aqui.length === 0 ? <span style={{ fontSize: "14px", color: "#5F5A54" }}>Todavía no hay barberos aquí. Nadie puede agendar en esta sucursal.</span> : null}
      {aqui.map((b) => (
        <div key={b.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 0", borderTop: "1px solid #E6E1D9" }}>
          <Avatar nombre={b.nombre} tam={38} />
          <span style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            <b style={{ fontSize: "15px", fontWeight: 600 }}>{b.nombre}</b>
            <span style={{ fontSize: "13px", color: "#5F5A54" }}>{b.activo ? `${b.citasFuturas} ${b.citasFuturas === 1 ? "cita próxima" : "citas próximas"}` : "Inactivo"}</span>
          </span>
          <BotonSuave icono="cerrar" etiqueta={`Quitar a ${b.nombre} de ${sucursal.nombre}`} onClick={() => setConfirmar({ barbero: b, destinoId: null })}>
            Quitar
          </BotonSuave>
        </div>
      ))}
      {sucursal.activa ? (
        <div style={{ display: "flex", gap: "10px", alignItems: "flex-end", flexWrap: "wrap", paddingTop: "8px", borderTop: "1px solid #E6E1D9" }}>
          <div style={{ flex: "1 1 220px", minWidth: 0 }}>
            <Campo
              etiqueta="Agregar barbero"
              valor={elegido}
              onCambio={setElegido}
              opciones={[{ valor: "", texto: otros.length ? "Elige un barbero…" : "No hay más barberos activos" }, ...otros.map((b) => ({ valor: b.id, texto: `${b.nombre} · ${lugar(b)}` }))]}
            />
          </div>
          <Boton variante="oscuro" icono="mas" disabled={!elegido} onClick={() => setConfirmar({ barbero: otros.find((b) => b.id === elegido), destinoId: sucursal.id })}>
            Agregar
          </Boton>
        </div>
      ) : (
        <span style={{ fontSize: "13.5px", color: "#5F5A54" }}>La sucursal está cerrada: ábrela para agregar barberos.</span>
      )}
      <span style={{ fontSize: "13px", color: "#5F5A54", lineHeight: 1.45 }}>Cada barbero atiende en una sola sucursal y conserva su horario. Quien tiene citas próximas no se puede mover hasta que pasen o se cancelen.</span>
      <Confirmar
        abierto={!!confirmar}
        titulo={confirmar?.destinoId ? `¿Agregar a ${confirmar?.barbero?.corto} a ${sucursal.nombre}?` : `¿Quitar a ${confirmar?.barbero?.corto} de ${sucursal.nombre}?`}
        textoConfirmar={confirmar?.destinoId ? "Sí, agregar" : "Sí, quitar"}
        peligro={!confirmar?.destinoId}
        enviando={mover.enviando}
        error={error}
        onCerrar={() => {
          setConfirmar(null);
          setError(null);
        }}
        onConfirmar={hacer}
      >
        {confirmar?.destinoId
          ? `${confirmar?.barbero?.nombre} ${confirmar?.barbero?.sucursal ? `deja ${confirmar.barbero.sucursal} y` : ""} empieza a aparecer al agendar en ${sucursal.nombre}.`
          : `${confirmar?.barbero?.nombre} deja de aparecer al agendar en ${sucursal.nombre} y queda sin sucursal hasta que lo asignes a otra. Su historial se conserva.`}
      </Confirmar>
    </Seccion>
  );
}

function FormSucursal({ inicial, barberos = [], onGuardado, onCancelar, textoGuardar = "Guardar" }) {
  const [f, setF] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [confirmarCierre, setConfirmarCierre] = useState(false);
  const guardar = useAccion(guardarSucursal);

  const cambiar = (c) => (v) => {
    setF((x) => ({ ...x, [c]: v }));
    setErrores((e) => ({ ...e, [c]: undefined }));
  };
  const enviar = async (datos = f) => {
    const e = validarSucursal(datos);
    if (Object.keys(e).length) {
      setErrores(e);
      return false;
    }
    try {
      const s = await guardar.ejecutar(datos);
      onGuardado?.(s);
      return true;
    } catch (err) {
      if (err.campos) setErrores(err.campos);
      return false;
    }
  };
  const errorGeneral = guardar.error && !guardar.error.campos ? (guardar.error.codigo === "SIN_CONEXION" ? "No hay conexión. No se guardó." : guardar.error.message) : null;

  return (
    <>
      <Campo etiqueta="Nombre" valor={f.nombre} onCambio={cambiar("nombre")} error={errores.nombre} placeholder="Ej. Centro" />
      <Campo etiqueta="Dirección" valor={f.direccion} onCambio={cambiar("direccion")} error={errores.direccion} />
      <Campo etiqueta="Teléfono" valor={f.telefono} onCambio={cambiar("telefono")} error={errores.telefono} tipo="tel" />
      <Campo etiqueta="Enlace del mapa (opcional)" valor={f.ubicacion} onCambio={cambiar("ubicacion")} placeholder="https://maps…" />
      <Campo
        etiqueta="Horario de atención"
        valor={f.horarioTexto}
        onCambio={cambiar("horarioTexto")}
        multilinea
        ayuda="Un renglón por línea; la app lo muestra tal cual. Las horas que se pueden agendar salen del horario de cada barbero."
        id="suc-horario"
      />
      {!f.id ? <ElegirBarberos barberos={barberos} valor={f.barberos || []} onCambio={cambiar("barberos")} /> : null}
      {f.id ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0" }}>
          <span style={{ fontSize: "15px", fontWeight: 600 }}>Abierta al público</span>
          <Interruptor activo={f.activa} etiqueta="Abierta al público" onCambio={(v) => (v ? cambiar("activa")(true) : setConfirmarCierre(true))} />
        </div>
      ) : null}
      {errorGeneral ? <Aviso tipo="error">{errorGeneral}</Aviso> : null}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <Boton variante="oscuro" onClick={() => enviar()} cargando={guardar.enviando}>
          {textoGuardar}
        </Boton>
        <Boton variante="contorno" onClick={onCancelar}>
          Cancelar
        </Boton>
      </div>
      <Confirmar
        abierto={confirmarCierre}
        titulo="¿Cerrar la sucursal?"
        textoConfirmar="Sí, cerrar"
        onCerrar={() => setConfirmarCierre(false)}
        enviando={guardar.enviando}
        error={errorGeneral}
        onConfirmar={async () => {
          const ok = await enviar({ ...f, activa: false });
          if (ok) {
            setF((x) => ({ ...x, activa: false }));
            setConfirmarCierre(false);
          }
        }}
      >
        {`«${f.nombre}» deja de aparecer al agendar. Solo se puede cerrar si ya no tiene barberos activos ni citas próximas. El historial y los pagos se conservan.`}
      </Confirmar>
    </>
  );
}

// Web-Sucursales: alta y edición de sucursales; los barberos se asignan desde «Barberos».
export default function WebSucursales() {
  const consulta = useApi(getSucursalesAdmin);
  const equipo = useApi(getBarberosAdmin);
  const [selId, setSelId] = useState("su1");
  const [nueva, setNueva] = useState(false);
  const [aviso, setAviso] = useState(null);
  const lista = consulta.datos || [];
  const sel = lista.find((s) => s.id === selId);
  const abiertas = lista.filter((s) => s.activa).length;

  return (
    <Pagina titulo="Sucursales" subtitulo={consulta.datos ? `${abiertas} ${abiertas === 1 ? "sucursal abierta" : "sucursales abiertas"}` : "Cargando…"}>
      <Modal abierto={nueva} titulo="Nueva sucursal" onCerrar={() => setNueva(false)}>
        <FormSucursal
          key={nueva ? "nueva-abierta" : "nueva"}
          inicial={{ ...vacia, barberos: [] }}
          barberos={equipo.datos || []}
          textoGuardar="Crear sucursal"
          onCancelar={() => setNueva(false)}
          onGuardado={(s) => {
            setNueva(false);
            setSelId(s.id);
            setAviso(`«${s.nombre}» se creó. Revisa sus barberos abajo: sin barberos nadie puede agendar ahí.`);
          }}
        />
      </Modal>
      {aviso ? <Aviso tipo="exito">{aviso}</Aviso> : null}
      <Consulta consulta={consulta}>
        {() => (
          <Columnas>
            <Columna>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: "16px" }}>
                {lista.map((s) => {
                  const activo = s.id === selId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => {
                        setSelId(s.id);
                        setAviso(null);
                      }}
                      style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "20px", borderRadius: "16px", border: activo ? "2px solid #1E3A8A" : "2px solid transparent", background: "#FFFFFF", font: "inherit", textAlign: "left", color: "#1A1A1A", boxShadow: SOMBRA, opacity: s.activa ? 1 : 0.6 }}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <span style={{ width: "48px", height: "48px", flex: "none", borderRadius: "12px", background: activo ? "#E8EDF8" : "#EFEBE4", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Icono nombre="ubicacion" tam={26} color={activo ? "#1E3A8A" : "#1A1A1A"} />
                        </span>
                        <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                          <span style={{ fontSize: "18px", fontWeight: 700 }}>{s.nombre}</span>
                          <span style={{ fontSize: "13px", color: "#5F5A54" }}>{s.direccion}</span>
                        </span>
                      </span>
                      <span style={{ fontSize: "14px", color: "#5F5A54" }}>
                        {s.barberos.length ? `Barberos: ${s.barberos.map((b) => b.corto).join(", ")}` : "Sin barberos asignados"}
                      </span>
                      <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <Estado tipo={s.activa ? "activo" : "inactivo"} texto={s.activa ? "Abierta" : "Cerrada"} />
                        <span style={{ fontSize: "14px", color: "#5F5A54" }}>{`${s.citasSemana} citas esta semana`}</span>
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setNueva(true)}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", minHeight: "150px", borderRadius: "16px", border: "2px dashed #B9BEC4", background: "transparent", font: "inherit", fontSize: "15px", fontWeight: 600, color: "#5F5A54" }}
                >
                  <Icono nombre="mas" tam={30} color="#5F5A54" grosor={2} />
                  Nueva sucursal
                </button>
              </div>
            </Columna>
            <Columna flex="1 1 340px">
              {sel ? (
                <Seccion gap={14} titulo={`Editar ${sel.nombre}`}>
                  {sel.activa && !sel.barberos.length ? <Aviso tipo="aviso">Nadie puede agendar aquí hasta que le asignes al menos un barbero.</Aviso> : null}
                  <FormSucursal key={sel.id} inicial={{ ...sel }} onCancelar={() => setSelId(null)} onGuardado={(s) => setAviso(`Cambios de «${s.nombre}» guardados. La app ya los muestra.`)} />
                  <span style={{ fontSize: "14px", color: "#5F5A54", lineHeight: 1.45 }}>
                    {`${sel.citasProximas} ${sel.citasProximas === 1 ? "cita próxima" : "citas próximas"}. Los datos de cada barbero se editan en `}
                    <Enlace href="/admin/barberos" onClick={() => router.push("/admin/barberos")}>
                      Barberos
                    </Enlace>
                    .
                  </span>
                </Seccion>
              ) : null}
              {sel && equipo.datos ? <BarberosDeSucursal key={sel.id} sucursal={sel} barberos={equipo.datos} onAviso={setAviso} /> : null}
            </Columna>
          </Columnas>
        )}
      </Consulta>
    </Pagina>
  );
}
