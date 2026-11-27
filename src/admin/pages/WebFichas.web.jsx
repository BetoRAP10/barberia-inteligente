import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import Pagina from "../components/Pagina";
import { Aviso, Avatar, Boton, Campo, Columna, Columnas, Confirmar, Consulta, Enlace, Estado, Icono, Modal, Paginacion, Seccion, Tabla, Td, Titulo, Vacio, BEBAS } from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { borrarFoto, getClientesBusqueda, getFichasCliente, guardarFicha, subirFoto } from "../../services/api";
import { elegirFoto } from "../../lib/elegirFoto";
import { dinero, primerNombre, unDecimal } from "../../lib/formato";
import { fechaCorta, fechaDe, mesAnio } from "../../lib/tiempo";

const TAM = 5;

function FormFicha({ visita, cliente, onGuardada }) {
  const ficha = visita.ficha;
  const [notas, setNotas] = useState(ficha?.notas || "");
  const [prefs, setPrefs] = useState(ficha?.preferencias || []);
  const [nueva, setNueva] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [verFoto, setVerFoto] = useState(false);
  const [borrar, setBorrar] = useState(false);
  const guardar = useAccion(guardarFicha);
  const subir = useAccion(subirFoto);
  const quitar = useAccion(borrarFoto);
  const foto = ficha?.foto || { autorizada: false };
  const tieneFoto = foto.autorizada && (foto.uri || foto.demo);

  const enviar = async () => {
    try {
      await guardar.ejecutar({ id: ficha?.id, citaId: visita.id, notas, preferencias: prefs });
      setAviso({ tipo: "exito", texto: "Ficha guardada." });
      onGuardada?.();
    } catch (e) {
      setAviso({ tipo: "error", texto: e.codigo === "SIN_CONEXION" ? "No hay conexión. No se guardó la ficha." : e.message });
    }
  };
  const subirFotoFicha = async () => {
    setAviso(null);
    const r = await elegirFoto();
    if (r.cancelado) return;
    if (r.error) return setAviso({ tipo: "error", texto: r.error });
    try {
      await subir.ejecutar(ficha.id, r);
      setAviso({ tipo: "exito", texto: "Foto guardada en la ficha." });
    } catch (e) {
      setAviso({ tipo: "error", texto: e.message });
    }
  };

  return (
    <Seccion gap={14} titulo={`Ficha del ${fechaCorta(visita.fecha)}`}>
      <span style={{ fontSize: "14px", color: "#5F5A54", marginTop: "-8px" }}>{`${visita.servicio.nombre} · ${visita.barbero.corto}${visita.sucursal ? ` · ${visita.sucursal.nombre}` : ""}`}</span>
      {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}
      <Campo etiqueta="Notas" multilinea valor={notas} onCambio={setNotas} placeholder="Cómo quedó el corte, medidas, productos…" />
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <span style={{ fontSize: "14px", fontWeight: 600 }}>Preferencias</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {prefs.map((p) => (
            <span key={p} style={{ height: "34px", padding: "0 6px 0 14px", borderRadius: "17px", background: "#EFEBE4", fontSize: "14px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
              {p}
              <button type="button" aria-label={`Quitar ${p}`} onClick={() => setPrefs(prefs.filter((x) => x !== p))} style={{ width: "26px", height: "26px", border: 0, borderRadius: "50%", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icono nombre="cerrar" tam={14} color="#5F5A54" grosor={2} />
              </button>
            </span>
          ))}
          {nueva === null ? (
            <button type="button" onClick={() => setNueva("")} style={{ height: "34px", padding: "0 14px", borderRadius: "17px", border: "1px dashed #B9BEC4", background: "transparent", font: "inherit", fontSize: "14px", color: "#5F5A54" }}>
              + Agregar
            </button>
          ) : (
            <input
              autoFocus
              aria-label="Nueva preferencia"
              value={nueva}
              onChange={(e) => setNueva(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && nueva.trim()) {
                  setPrefs([...prefs, nueva.trim()]);
                  setNueva(null);
                }
                if (e.key === "Escape") setNueva(null);
              }}
              onBlur={() => {
                if (nueva.trim()) setPrefs([...prefs, nueva.trim()]);
                setNueva(null);
              }}
              placeholder="Escribe y presiona Enter"
              style={{ height: "34px", padding: "0 14px", borderRadius: "17px", border: "1.5px solid #1E3A8A", font: "inherit", fontSize: "14px", width: "200px", boxSizing: "border-box" }}
            />
          )}
        </div>
      </div>
      {ficha ? (
        <div style={{ display: "flex", gap: "14px", alignItems: "center", padding: "14px", borderRadius: "12px", background: "#EFEBE4" }}>
          <div style={{ width: "72px", height: "84px", flex: "none", borderRadius: "10px", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {foto.autorizada && foto.uri ? <img src={foto.uri} alt="Foto del corte" style={{ width: "72px", height: "84px", objectFit: "cover" }} /> : <Icono nombre="camara" tam={26} color="#5F5A54" grosor={1.6} />}
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
            {foto.autorizada ? <Estado tipo="pagado" texto="Foto autorizada" /> : <Estado tipo="inactivo" texto="Sin autorización" />}
            <span style={{ fontSize: "13px", color: "#5F5A54", lineHeight: 1.4 }}>
              {foto.autorizada
                ? `${primerNombre(cliente.nombre)} la autorizó el ${fechaCorta(fechaDe(foto.autorizadaEn))} desde la app. Solo la ven ${primerNombre(cliente.nombre)} y la administración.`
                : "Solo se guardan notas. El cliente puede autorizar la foto desde su app."}
            </span>
            <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
              {tieneFoto ? (
                <Enlace onClick={() => setVerFoto(true)} style={{ fontSize: "14px", padding: "6px 0" }}>
                  Ver foto
                </Enlace>
              ) : null}
              {foto.autorizada ? (
                <Enlace onClick={subirFotoFicha} style={{ fontSize: "14px", padding: "6px 0" }}>
                  {tieneFoto ? "Cambiar foto" : "Subir foto"}
                </Enlace>
              ) : (
                <button type="button" disabled title="Necesita la autorización del cliente" style={{ border: 0, background: "none", padding: "6px 0", font: "inherit", fontSize: "14px", fontWeight: 600, color: "#8A857F" }}>
                  Subir foto
                </button>
              )}
              {tieneFoto ? (
                <Enlace onClick={() => setBorrar(true)} style={{ fontSize: "14px", padding: "6px 0", color: "#C62828" }}>
                  Borrar foto
                </Enlace>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <Aviso tipo="info">Guarda la ficha primero; después podrás subir la foto si el cliente la autoriza.</Aviso>
      )}
      <Boton variante="oscuro" onClick={enviar} cargando={guardar.enviando}>
        Guardar ficha
      </Boton>
      <Modal abierto={verFoto} titulo="Foto del corte" onCerrar={() => setVerFoto(false)}>
        {foto.uri ? (
          <img src={foto.uri} alt={`Foto del corte de ${cliente.nombre}`} style={{ width: "100%", borderRadius: "12px" }} />
        ) : (
          <div style={{ height: "260px", borderRadius: "12px", background: "#EFEBE4", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", color: "#5F5A54" }}>
            <Icono nombre="camara" tam={40} color="#5F5A54" />
            Foto de ejemplo (datos de prueba)
          </div>
        )}
      </Modal>
      <Confirmar
        abierto={borrar}
        titulo="¿Borrar la foto?"
        textoConfirmar="Sí, borrar"
        enviando={quitar.enviando}
        onCerrar={() => setBorrar(false)}
        onConfirmar={async () => {
          await quitar.ejecutar(ficha.id).catch(() => {});
          setBorrar(false);
          setAviso({ tipo: "exito", texto: "Foto borrada. Las notas se conservan." });
        }}
      >
        La foto deja de mostrarse en el panel y en la app. La cita y las notas se conservan.
      </Confirmar>
    </Seccion>
  );
}

// Web-Fichas (RF-W12, RF-W13): historial, notas y fotos de cada cliente.
export default function WebFichas() {
  const params = useLocalSearchParams();
  const [elegido, setClienteId] = useState(null);
  const [buscar, setBuscar] = useState("");
  const clienteId = elegido || params.cliente || "c1";
  const resultados = useApi(() => (buscar.trim() ? getClientesBusqueda(buscar) : Promise.resolve([])), [buscar]);
  return <VistaFichas key={clienteId} clienteId={clienteId} buscar={buscar} setBuscar={setBuscar} resultados={resultados} setClienteId={setClienteId} />;
}

function VistaFichas({ clienteId, buscar, setBuscar, resultados, setClienteId }) {
  const [pagina, setPagina] = useState(1);
  const [visitaId, setVisitaId] = useState(null);
  const consulta = useApi(() => getFichasCliente(clienteId), [clienteId]);
  const d = consulta.datos;
  const porDefecto = d?.visitas.find((v) => v.ficha) || d?.visitas.find((v) => v.estado === "terminada");
  const visita = d?.visitas.find((v) => v.id === visitaId) || porDefecto;
  const paginas = d ? Math.max(1, Math.ceil(d.visitas.length / TAM)) : 1;
  const pag = d ? { total: d.visitas.length, pagina, paginas, desde: (pagina - 1) * TAM + 1, hasta: Math.min(pagina * TAM, d.visitas.length) } : null;

  return (
    <Pagina
      titulo="Fichas de clientes"
      subtitulo="Historial, notas y fotos de cada cliente"
      acciones={
        <label style={{ display: "flex", alignItems: "center", gap: "8px", height: "46px", padding: "0 14px", borderRadius: "10px", border: "1px solid #E6E1D9", background: "#FFFFFF", minWidth: "260px", boxSizing: "border-box" }}>
          <Icono nombre="usuario" tam={18} color="#5F5A54" />
          <input aria-label="Buscar cliente" placeholder="Buscar cliente" value={buscar} onChange={(e) => setBuscar(e.target.value)} style={{ border: 0, outline: "none", font: "inherit", fontSize: "15px", flex: 1, minWidth: 0, background: "transparent" }} />
        </label>
      }
    >
      {buscar.trim() ? (
        <Seccion gap={6} titulo="Resultados">
          {(resultados.datos || []).length === 0 ? (
            <span style={{ fontSize: "15px", color: "#5F5A54" }}>{resultados.datos ? "Sin resultados." : "Buscando…"}</span>
          ) : (
            resultados.datos.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setClienteId(c.id);
                  setBuscar("");
                }}
                style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px", border: 0, borderRadius: "10px", background: "transparent", font: "inherit", textAlign: "left" }}
              >
                <Avatar nombre={c.nombre} />
                <span>
                  <b style={{ fontWeight: 600 }}>{c.nombre}</b> <span style={{ color: "#5F5A54", fontSize: "13px" }}>{c.correo}</span>
                </span>
              </button>
            ))
          )}
        </Seccion>
      ) : null}
      <Consulta consulta={consulta}>
        {({ cliente, visitas, promedio }) => (
          <Columnas>
            <Columna flex="3 1 520px">
              <Seccion>
                <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                  <Avatar nombre={cliente.nombre} tam={64} fondo="#141414" color="#FFFFFF" tamTexto={23} />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "2px", minWidth: "200px" }}>
                    <Titulo tam={34}>{cliente.nombre}</Titulo>
                    <span style={{ fontSize: "14px", color: "#5F5A54" }}>{`${cliente.correo} · ${cliente.telefono || "sin teléfono"}`}</span>
                  </div>
                  <div style={{ display: "flex", gap: "28px" }}>
                    {[
                      [String(visitas.length), "citas"],
                      [promedio == null ? "—" : unDecimal(promedio), "califica"],
                      [mesAnio(cliente.desde), "cliente desde"],
                    ].map(([v, t]) => (
                      <div key={t} style={{ display: "flex", flexDirection: "column" }}>
                        <span style={{ fontFamily: BEBAS, fontSize: "32px", lineHeight: 1 }}>{v}</span>
                        <span style={{ fontSize: "13px", color: "#5F5A54" }}>{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Seccion>
              <Seccion titulo="Sus visitas">
                {visitas.length === 0 ? (
                  <Vacio titulo="Sin visitas" texto="Este cliente todavía no tiene citas." />
                ) : (
                  <>
                    <Tabla etiqueta="Visitas" columnas={["Fecha", "Servicio", "Barbero", "Precio", "Cita", "Ficha"]}>
                      {visitas.slice((pagina - 1) * TAM, pagina * TAM).map((v) => (
                        <tr key={v.id} style={{ background: v.id === visita?.id ? "#F6F3EE" : undefined }}>
                          <Td>{fechaCorta(v.fecha)}</Td>
                          <Td>{v.servicio.nombre}</Td>
                          <Td>{v.sucursal ? `${v.barbero.corto} · ${v.sucursal.nombre}` : v.barbero.corto}</Td>
                          <Td>{dinero(v.precio)}</Td>
                          <Td>
                            <Estado tipo={v.estado} />
                          </Td>
                          <Td>
                            {v.estado === "terminada" ? (
                              <Enlace onClick={() => setVisitaId(v.id)}>{v.ficha ? (v.ficha.foto?.autorizada && (v.ficha.foto.uri || v.ficha.foto.demo) ? "Con foto" : "Solo notas") : "+ Agregar"}</Enlace>
                            ) : v.estado === "cancelada" ? (
                              <span style={{ color: "#5F5A54" }}>—</span>
                            ) : (
                              <span style={{ color: "#5F5A54" }}>Al terminar</span>
                            )}
                          </Td>
                        </tr>
                      ))}
                    </Tabla>
                    <Paginacion datos={pag} onPagina={setPagina} nombre="visitas" />
                  </>
                )}
              </Seccion>
            </Columna>
            <Columna flex="2 1 320px">
              {visita && visita.estado === "terminada" ? (
                <FormFicha key={`${visita.id}-${visita.ficha?.id || "nueva"}`} visita={visita} cliente={cliente} />
              ) : (
                <Seccion>
                  <Vacio icono="ficha" titulo="Sin fichas todavía" texto="La ficha se registra cuando la cita queda como terminada." />
                </Seccion>
              )}
            </Columna>
          </Columnas>
        )}
      </Consulta>
    </Pagina>
  );
}
