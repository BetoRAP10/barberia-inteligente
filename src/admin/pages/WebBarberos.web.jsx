import { useState } from "react";
import Pagina from "../components/Pagina";
import { Aviso, Avatar, Boton, Campo, Columna, Columnas, Confirmar, Consulta, Estado, Icono, Interruptor, Modal, PersonaCelda, Seccion, Tabla, Td } from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { getBarberosAdmin, getSucursalesAdmin, guardarBarbero } from "../../services/api";
import { useSucursalAdmin } from "../sucursalActiva";
import { validarBarbero } from "../../logic/validaciones";
import { unDecimal } from "../../lib/formato";
import { ESPECIALIDADES } from "../../mocks/catalogo";

const nombreEsp = (ids) => {
  const t = ids.map((id) => ESPECIALIDADES.find((e) => e.id === id)?.nombre.toLowerCase()).join(", ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export function Estrellas({ valor, tam = 15 }) {
  if (valor == null) return <span style={{ color: "#5F5A54" }}>Sin datos</span>;
  const n = Math.round(valor);
  return (
    <>
      <span role="img" aria-label={`${n} de 5 estrellas`} style={{ color: "#C4880F", fontSize: `${tam}px`, letterSpacing: "2px", whiteSpace: "nowrap" }}>
        {"★".repeat(n)}
        <span style={{ color: "#B9BEC4" }}>{"★".repeat(5 - n)}</span>
      </span>
      {` ${unDecimal(valor)}`}
    </>
  );
}

function Chips({ valor, onCambio, error }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <span style={{ fontSize: "14px", fontWeight: 600 }}>Servicios que hace</span>
      <div role="group" aria-label="Servicios que hace" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {ESPECIALIDADES.map((e) => {
          const on = valor.includes(e.id);
          return (
            <button
              key={e.id}
              type="button"
              aria-pressed={on}
              onClick={() => onCambio(on ? valor.filter((x) => x !== e.id) : [...valor, e.id])}
              style={{ height: "34px", padding: "0 14px", borderRadius: "17px", border: 0, background: on ? "#1E3A8A" : "#EFEBE4", color: on ? "#FFFFFF" : "#1A1A1A", font: "inherit", fontSize: "14px", fontWeight: on ? 600 : 400, display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              {on ? <Icono nombre="check" tam={15} color="#FFFFFF" grosor={2.4} /> : null}
              {e.nombre}
            </button>
          );
        })}
      </div>
      {error ? <span style={{ fontSize: "13.5px", fontWeight: 600, color: "#C62828" }}>{error}</span> : null}
    </div>
  );
}

function FormBarbero({ barbero, sucursales, sucursalInicial, onListo, onCancelar }) {
  const nuevo = !barbero;
  const [f, setF] = useState(
    barbero
      ? { id: barbero.id, nombre: barbero.nombre, correo: barbero.correo, especialidades: barbero.especialidades, sucursalId: barbero.sucursalId, activo: barbero.activo }
      : { nombre: "", correo: "", contrasena: "", especialidades: ["cortes"], sucursalId: sucursalInicial, activo: true },
  );
  const opcionesSucursal = sucursales.filter((s) => s.activa || s.id === f.sucursalId).map((s) => ({ valor: s.id, texto: s.activa ? s.nombre : `${s.nombre} (cerrada)` }));
  const seMueve = !nuevo && f.sucursalId !== barbero.sucursalId;
  const [errores, setErrores] = useState({});
  const [confirmar, setConfirmar] = useState(false);
  const guardar = useAccion(guardarBarbero);
  const cambiar = (c) => (v) => {
    setF((x) => ({ ...x, [c]: v }));
    setErrores((e) => ({ ...e, [c]: undefined }));
  };
  const enviar = async (datos = f) => {
    const e = validarBarbero(datos);
    if (nuevo && String(datos.contrasena || "").length < 8) e.contrasena = "Mínimo 8 caracteres.";
    if (Object.keys(e).length) return setErrores(e);
    try {
      const b = await guardar.ejecutar(datos);
      onListo(b);
    } catch (err) {
      if (err.campos) setErrores(err.campos);
    }
  };
  return (
    <>
      {!nuevo && (
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <Avatar nombre={f.nombre} tam={64} tamTexto={23} />
          <span style={{ fontSize: "14px", color: "#5F5A54" }}>{`${barbero.citasSemana} citas esta semana`}</span>
        </div>
      )}
      <Campo etiqueta="Nombre" valor={f.nombre} onCambio={cambiar("nombre")} error={errores.nombre} />
      <Campo etiqueta="Correo de su cuenta" valor={f.correo} onCambio={cambiar("correo")} error={errores.correo} ayuda="Con este correo entra a la app del barbero." tipo="email" />
      {nuevo && <Campo etiqueta="Contraseña temporal" tipo="password" valor={f.contrasena} onCambio={cambiar("contrasena")} error={errores.contrasena} ayuda="La cambia al entrar la primera vez." />}
      <Campo
        etiqueta="Sucursal donde atiende"
        valor={f.sucursalId || ""}
        onCambio={cambiar("sucursalId")}
        opciones={[...opcionesSucursal, { valor: "", texto: "Sin sucursal (no aparece al agendar)" }]}
        error={errores.sucursalId}
        ayuda={!f.sucursalId ? "Sin sucursal no aparece al agendar. También puedes asignarlo desde «Sucursales»." : seMueve && !errores.sucursalId ? "Al guardar, sus citas nuevas se agendan en la otra sucursal. Su horario se conserva." : "Los clientes solo lo ven al agendar en esta sucursal."}
        id="barbero-sucursal"
      />
      <Chips valor={f.especialidades} onCambio={cambiar("especialidades")} error={errores.especialidades} />
      {!nuevo && (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0" }}>
            <span style={{ fontSize: "15px", fontWeight: 600 }}>Recibe citas nuevas</span>
            <Interruptor activo={f.activo} etiqueta="Recibe citas nuevas" onCambio={(v) => (v ? cambiar("activo")(true) : setConfirmar(true))} />
          </div>
          {!f.activo && barbero.citasFuturas ? <Aviso tipo="aviso">{`Desactivarlo deja ${barbero.citasFuturas} citas futuras por revisar. No se borran.`}</Aviso> : null}
        </>
      )}
      {guardar.error && !guardar.error.campos ? <Aviso tipo="error">{guardar.error.message}</Aviso> : null}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <Boton variante="oscuro" onClick={() => enviar()} cargando={guardar.enviando}>
          {nuevo ? "Crear barbero" : "Guardar"}
        </Boton>
        <Boton variante="contorno" onClick={onCancelar}>
          Cancelar
        </Boton>
      </div>
      {!nuevo && (
        <Confirmar
          abierto={confirmar}
          titulo="¿Desactivar al barbero?"
          textoConfirmar="Sí, desactivar"
          enviando={guardar.enviando}
          onCerrar={() => setConfirmar(false)}
          onConfirmar={async () => {
            const datos = { ...f, activo: false };
            setF(datos);
            await enviar(datos);
            setConfirmar(false);
          }}
        >
          {`${f.nombre} deja de aparecer al agendar y no podrá entrar a la app.`}
          {barbero.citasFuturas ? ` Tiene ${barbero.citasFuturas} citas futuras: no se borran, quedan para que las reprogrames.` : ""}
        </Confirmar>
      )}
    </>
  );
}

// Web-Barberos (RF-W03)
export default function WebBarberos() {
  const consulta = useApi(getBarberosAdmin);
  const sucursales = useApi(getSucursalesAdmin);
  const [sucursalId] = useSucursalAdmin();
  const [selId, setSelId] = useState("b4");
  const [nuevo, setNuevo] = useState(false);
  const [aviso, setAviso] = useState(null);
  const lista = (consulta.datos || []).filter((b) => sucursalId === "todas" || b.sucursalId === sucursalId);
  const activos = lista.filter((b) => b.activo).length;
  const sel = lista.find((b) => b.id === selId);
  const listaSuc = sucursales.datos || [];
  const sucursalNueva = sucursalId !== "todas" ? sucursalId : listaSuc.find((s) => s.activa)?.id;

  return (
    <Pagina
      titulo="Barberos"
      porSucursal
      subtitulo={consulta.datos ? `${activos} activos · ${lista.length - activos} inactivo${lista.length - activos === 1 ? "" : "s"}` : "Cargando…"}
      acciones={
        <Boton variante="primario" icono="mas" onClick={() => setNuevo(true)}>
          Nuevo barbero
        </Boton>
      }
    >
      <Modal abierto={nuevo} titulo="Nuevo barbero" onCerrar={() => setNuevo(false)}>
        {nuevo ? (
          <FormBarbero
            sucursales={listaSuc}
            sucursalInicial={sucursalNueva}
            onCancelar={() => setNuevo(false)}
            onListo={(b) => {
              setNuevo(false);
              setSelId(b.id);
              setAviso(`${b.nombre} ya puede entrar a la app con ${b.correo}.`);
            }}
          />
        ) : null}
      </Modal>
      {aviso ? <Aviso tipo="exito">{aviso}</Aviso> : null}
      <Consulta consulta={consulta}>
        {() => (
          <Columnas>
            <Columna flex="3 1 520px">
              <Seccion titulo="Equipo">
                {lista.length === 0 ? <Aviso tipo="aviso">Esta sucursal no tiene barberos. Crea uno o mueve a alguien desde otra sucursal.</Aviso> : null}
                <Tabla etiqueta="Equipo" columnas={["Barbero", "Sucursal", "Servicios", "Calificación", "Citas esta semana", "Estado", ""]} minimo={760}>
                  {lista.map((b) => (
                    <tr key={b.id} style={{ background: b.id === selId ? "#F6F3EE" : undefined }}>
                      <Td>
                        <PersonaCelda nombre={b.nombre} detalle={b.correo} />
                      </Td>
                      <Td>{b.sucursal || <span style={{ color: "#A15C07", fontWeight: 600 }}>Sin sucursal</span>}</Td>
                      <Td>{nombreEsp(b.especialidades)}</Td>
                      <Td>
                        <Estrellas valor={b.promedio} />
                      </Td>
                      <Td>{b.citasSemana}</Td>
                      <Td>
                        <Estado tipo={b.activo ? "activo" : "inactivo"} />
                      </Td>
                      <Td>
                        <button type="button" onClick={() => setSelId(b.id)} aria-label={`Editar a ${b.nombre}`} style={{ border: 0, background: "none", padding: "6px", display: "flex" }}>
                          <Icono nombre="editar" tam={20} color="#1E3A8A" />
                        </button>
                      </Td>
                    </tr>
                  ))}
                </Tabla>
              </Seccion>
            </Columna>
            <Columna flex="2 1 320px">
              {sel ? (
                <Seccion gap={14} titulo="Editar barbero">
                  <FormBarbero key={sel.id} barbero={sel} sucursales={listaSuc} onCancelar={() => setSelId(null)} onListo={(b) => setAviso(`Cambios de ${b.nombre} guardados.`)} />
                </Seccion>
              ) : null}
            </Columna>
          </Columnas>
        )}
      </Consulta>
    </Pagina>
  );
}
