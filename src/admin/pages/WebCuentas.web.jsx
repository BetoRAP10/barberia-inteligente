import { useState } from "react";
import Pagina from "../components/Pagina";
import { Aviso, Boton, Campo, Columna, Columnas, Confirmar, Consulta, Estado, Modal, PersonaCelda, Seccion, Tabla, Td } from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { useSesion } from "../../context/Sesion";
import { cambiarEstadoCuenta, crearCuenta, getCuentas } from "../../services/api";
import { validarCuenta } from "../../logic/validaciones";
import { relativoConHora } from "../../lib/tiempo";

function FormCuenta({ onCreada }) {
  const [f, setF] = useState({ nombre: "", correo: "", contrasena: "" });
  const [errores, setErrores] = useState({});
  const crear = useAccion(crearCuenta);
  const cambiar = (c) => (v) => {
    setF((x) => ({ ...x, [c]: v }));
    setErrores((e) => ({ ...e, [c]: undefined }));
  };
  const enviar = async () => {
    const e = validarCuenta(f);
    if (Object.keys(e).length) return setErrores(e);
    try {
      const u = await crear.ejecutar(f);
      setF({ nombre: "", correo: "", contrasena: "" });
      onCreada(u);
    } catch (err) {
      if (err.campos) setErrores(err.campos);
    }
  };
  return (
    <>
      <Campo etiqueta="Nombre" valor={f.nombre} onCambio={cambiar("nombre")} error={errores.nombre} />
      <Campo etiqueta="Correo" tipo="email" valor={f.correo} onCambio={cambiar("correo")} error={errores.correo} />
      <Campo etiqueta="Contraseña temporal" tipo="password" valor={f.contrasena} onCambio={cambiar("contrasena")} error={errores.contrasena} ayuda="La persona la cambia al entrar la primera vez." />
      <span style={{ fontSize: "13.5px", color: "#5F5A54", lineHeight: 1.45 }}>No hay registro público: solo un superadmin puede crear otra cuenta.</span>
      {crear.error && !crear.error.campos ? <Aviso tipo="error">{crear.error.message}</Aviso> : null}
      <Boton variante="oscuro" onClick={enviar} cargando={crear.enviando}>
        Crear cuenta
      </Boton>
    </>
  );
}

// Web-Cuentas (RF-W01, D-07): no se puede desactivar al último superadmin activo.
export default function WebCuentas() {
  const { sesion } = useSesion();
  const consulta = useApi(getCuentas);
  const cambiar = useAccion(cambiarEstadoCuenta);
  const [modal, setModal] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const creada = (u) => {
    setModal(false);
    setAviso({ tipo: "exito", texto: `Cuenta de ${u.nombre} creada. Ya puede entrar al panel con ${u.correo}.` });
  };

  return (
    <Pagina
      titulo="Cuentas admin"
      subtitulo="Quién puede administrar la barbería"
      acciones={
        <Boton variante="primario" icono="mas" onClick={() => setModal(true)}>
          Nueva cuenta
        </Boton>
      }
    >
      <Modal abierto={modal} titulo="Nueva cuenta" onCerrar={() => setModal(false)}>
        {modal ? <FormCuenta onCreada={creada} /> : null}
      </Modal>
      {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}
      <Consulta consulta={consulta}>
        {(cuentas) => {
          const activas = cuentas.filter((c) => c.activo).length;
          return (
            <Columnas>
              <Columna flex="3 1 520px">
                <Seccion titulo="Superadmins">
                  <Tabla etiqueta="Superadmins" minimo={600} columnas={["Cuenta", "Rol", "Último acceso", "Estado", ""]}>
                    {cuentas.map((u) => {
                      const yo = u.id === sesion?.cuentaId;
                      return (
                        <tr key={u.id}>
                          <Td>
                            <PersonaCelda nombre={u.nombre} detalle={u.correo} />
                          </Td>
                          <Td>Superadmin</Td>
                          <Td>{u.ultimoAcceso ? relativoConHora(u.ultimoAcceso) : "Nunca"}</Td>
                          <Td>
                            <Estado tipo={u.activo ? "activo" : "inactivo"} texto={u.activo ? "Activa" : "Inactiva"} />{" "}
                            {yo ? <span style={{ color: "#5F5A54", fontSize: "13px" }}>(tú)</span> : null}
                          </Td>
                          <Td>
                            {!yo ? (
                              <button
                                type="button"
                                onClick={() => setConfirmar(u)}
                                style={{ border: 0, background: "none", font: "inherit", fontWeight: 600, color: u.activo ? "#C62828" : "#1E3A8A", textDecoration: "underline", padding: "6px" }}
                              >
                                {u.activo ? "Desactivar" : "Activar"}
                              </button>
                            ) : null}
                          </Td>
                        </tr>
                      );
                    })}
                  </Tabla>
                  {activas <= 1 ? <Aviso tipo="aviso">No puedes desactivar al último superadmin activo.</Aviso> : <Aviso tipo="aviso">No puedes desactivar al último superadmin activo ni tu propia cuenta.</Aviso>}
                </Seccion>
              </Columna>
              <Columna flex="2 1 320px">
                <Seccion gap={14} titulo="Nueva cuenta">
                  <FormCuenta onCreada={creada} />
                </Seccion>
              </Columna>
              <Confirmar
                abierto={!!confirmar}
                titulo={confirmar?.activo ? "¿Desactivar la cuenta?" : "¿Activar la cuenta?"}
                textoConfirmar={confirmar?.activo ? "Sí, desactivar" : "Sí, activar"}
                peligro={!!confirmar?.activo}
                enviando={cambiar.enviando}
                error={cambiar.error?.message}
                onCerrar={() => {
                  setConfirmar(null);
                  cambiar.setError(null);
                }}
                onConfirmar={async () => {
                  try {
                    await cambiar.ejecutar(confirmar.id, !confirmar.activo);
                    setAviso({ tipo: "exito", texto: `${confirmar.nombre} ${confirmar.activo ? "ya no puede entrar al panel" : "puede volver a entrar al panel"}.` });
                    setConfirmar(null);
                  } catch {
                    // se muestra en el modal
                  }
                }}
              >
                {confirmar?.activo ? `${confirmar?.nombre} no podrá entrar al panel. Su historial se conserva.` : `${confirmar?.nombre} podrá volver a entrar al panel.`}
              </Confirmar>
            </Columnas>
          );
        }}
      </Consulta>
    </Pagina>
  );
}
