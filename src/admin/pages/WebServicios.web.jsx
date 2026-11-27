import { useState } from "react";
import Pagina from "../components/Pagina";
import { Aviso, Boton, Campo, Columna, Columnas, Confirmar, Consulta, Estado, Icono, Interruptor, Modal, Seccion, SOMBRA } from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { getServiciosAdmin, guardarServicio } from "../../services/api";
import { validarServicio } from "../../logic/validaciones";
import { dinero } from "../../lib/formato";
import { CATEGORIAS } from "../../mocks/catalogo";

const ICONOS = ["tijeras", "maquina", "navaja", "peine", "bigote", "toalla", "brocha", "silla"];
const vacio = { nombre: "", descripcion: "", duracion: "30", precio: "", categoria: "cortes", icono: "tijeras", activo: true };

function FormServicio({ inicial, onGuardado, onCancelar, textoGuardar = "Guardar" }) {
  const [f, setF] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [confirmarApagar, setConfirmarApagar] = useState(false);
  const guardar = useAccion(guardarServicio);

  const cambiar = (c) => (v) => {
    setF((x) => ({ ...x, [c]: v }));
    setErrores((e) => ({ ...e, [c]: undefined }));
  };
  const enviar = async (datos = f) => {
    const e = validarServicio(datos);
    if (Object.keys(e).length) return setErrores(e);
    try {
      const s = await guardar.ejecutar(datos);
      onGuardado?.(s);
    } catch (err) {
      if (err.campos) setErrores(err.campos);
    }
  };

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
        <span style={{ width: "64px", height: "64px", flex: "none", borderRadius: "12px", background: "#E8EDF8", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icono nombre={f.icono} tam={33} color="#1E3A8A" />
        </span>
        <div role="radiogroup" aria-label="Ícono del servicio" style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {ICONOS.map((i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={f.icono === i}
              aria-label={i}
              onClick={() => cambiar("icono")(i)}
              style={{ width: "36px", height: "36px", borderRadius: "10px", border: f.icono === i ? "2px solid #1E3A8A" : "1px solid #E6E1D9", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <Icono nombre={i} tam={18} color={f.icono === i ? "#1E3A8A" : "#1A1A1A"} />
            </button>
          ))}
        </div>
      </div>
      <Campo etiqueta="Nombre" valor={f.nombre} onCambio={cambiar("nombre")} error={errores.nombre} />
      <Campo etiqueta="Descripción" valor={f.descripcion} onCambio={cambiar("descripcion")} />
      <Campo etiqueta="Categoría" valor={f.categoria} onCambio={cambiar("categoria")} opciones={CATEGORIAS.map((c) => ({ valor: c.id, texto: c.nombre }))} />
      <div style={{ display: "flex", gap: "10px" }}>
        <Campo etiqueta="Duración (min)" valor={String(f.duracion)} onCambio={cambiar("duracion")} error={errores.duracion} ancho="50%" />
        <Campo etiqueta="Precio" valor={String(f.precio)} onCambio={cambiar("precio")} error={errores.precio} ancho="50%" placeholder="$0" />
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0" }}>
        <span id="lbl-visible" style={{ fontSize: "15px", fontWeight: 600 }}>
          Se muestra en la app
        </span>
        <Interruptor activo={f.activo} etiqueta="Se muestra en la app" onCambio={(v) => (v || !f.id ? cambiar("activo")(v) : setConfirmarApagar(true))} />
      </div>
      <span style={{ fontSize: "13px", color: "#5F5A54", lineHeight: 1.45 }}>Si cambias el precio, las citas ya agendadas conservan el suyo.</span>
      {guardar.error && !guardar.error.campos ? <Aviso tipo="error">{guardar.error.codigo === "SIN_CONEXION" ? "No hay conexión. No se guardó." : guardar.error.message}</Aviso> : null}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <Boton variante="oscuro" onClick={() => enviar()} cargando={guardar.enviando}>
          {textoGuardar}
        </Boton>
        <Boton variante="contorno" onClick={onCancelar}>
          Cancelar
        </Boton>
      </div>
      <Confirmar
        abierto={confirmarApagar}
        titulo="¿Desactivar el servicio?"
        textoConfirmar="Sí, desactivar"
        onCerrar={() => setConfirmarApagar(false)}
        enviando={guardar.enviando}
        onConfirmar={async () => {
          const datos = { ...f, activo: false };
          setF(datos);
          await enviar(datos);
          setConfirmarApagar(false);
        }}
      >
        {`«${f.nombre}» deja de mostrarse en la app. Las citas ya agendadas y el historial se conservan.`}
      </Confirmar>
    </>
  );
}

// Web-Servicios (RF-W04)
export default function WebServicios() {
  const consulta = useApi(getServiciosAdmin);
  const [selId, setSelId] = useState("s2");
  const [nuevo, setNuevo] = useState(false);
  const [aviso, setAviso] = useState(null);
  const lista = consulta.datos || [];
  const sel = lista.find((s) => s.id === selId);
  const activos = lista.filter((s) => s.activo).length;

  return (
    <Pagina titulo="Servicios" subtitulo={consulta.datos ? `${activos} servicios activos` : "Cargando…"}>
      <Modal abierto={nuevo} titulo="Nuevo servicio" onCerrar={() => setNuevo(false)}>
        <FormServicio
          key={nuevo ? "nuevo-abierto" : "nuevo"}
          inicial={vacio}
          textoGuardar="Crear servicio"
          onCancelar={() => setNuevo(false)}
          onGuardado={(s) => {
            setNuevo(false);
            setSelId(s.id);
            setAviso(`«${s.nombre}» se creó y ya aparece en la app.`);
          }}
        />
      </Modal>
      {aviso ? <Aviso tipo="exito">{aviso}</Aviso> : null}
      <Consulta consulta={consulta}>
        {() => (
          <Columnas>
            <Columna>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: "16px" }}>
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
                      style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "20px", borderRadius: "16px", border: activo ? "2px solid #1E3A8A" : "2px solid transparent", background: "#FFFFFF", font: "inherit", textAlign: "left", color: "#1A1A1A", boxShadow: SOMBRA, opacity: s.activo ? 1 : 0.6 }}
                    >
                      <span style={{ width: "56px", height: "56px", flex: "none", borderRadius: "12px", background: activo ? "#E8EDF8" : "#EFEBE4", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Icono nombre={s.icono} tam={29} color={activo ? "#1E3A8A" : "#1A1A1A"} />
                      </span>
                      <span style={{ fontSize: "17px", fontWeight: 700 }}>{s.nombre}</span>
                      <span style={{ display: "flex", justifyContent: "space-between", width: "100%", fontSize: "15px", color: "#5F5A54" }}>
                        <span>{`${s.duracion} min`}</span>
                        <b style={{ color: "#1A1A1A", fontSize: "18px" }}>{dinero(s.precio)}</b>
                      </span>
                      {!s.activo ? <Estado tipo="inactivo" /> : null}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setNuevo(true)}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", minHeight: "170px", borderRadius: "16px", border: "2px dashed #B9BEC4", background: "transparent", font: "inherit", fontSize: "15px", fontWeight: 600, color: "#5F5A54" }}
                >
                  <Icono nombre="mas" tam={30} color="#5F5A54" grosor={2} />
                  Nuevo servicio
                </button>
              </div>
            </Columna>
            <Columna flex="1 1 320px">
              {sel ? (
                <Seccion gap={14} titulo="Editar servicio">
                  <FormServicio
                    key={sel.id}
                    inicial={{ ...sel, duracion: String(sel.duracion), precio: `$${sel.precio}` }}
                    onCancelar={() => setSelId(null)}
                    onGuardado={(s) => setAviso(`Cambios de «${s.nombre}» guardados. La app ya los muestra.`)}
                  />
                </Seccion>
              ) : null}
            </Columna>
          </Columnas>
        )}
      </Consulta>
    </Pagina>
  );
}
