import { useState } from "react";
import { Aviso, Boton, Campo, Modal } from "./ui";
import { useApi } from "../../hooks/useApi";
import { crearCitaAdmin, getBarberos, getClientesBusqueda, getDisponibilidad, getServiciosAdmin, getSucursales } from "../../services/api";
import { hoy } from "../../lib/tiempo";
import { dinero } from "../../lib/formato";

/** Modal «Nueva cita»: solo ofrece horas libres donde cabe todo el servicio. */
function Contenido({ onCerrar, fechaInicial, sucursalInicial }) {
  const [buscar, setBuscar] = useState("");
  const [d, setD] = useState({ clienteId: "", servicioId: "s2", sucursalId: sucursalInicial || "", barberoId: "cualquiera", fecha: fechaInicial || hoy(), hora: "", indicaciones: "" });
  const [errores, setErrores] = useState({});
  const [general, setGeneral] = useState(null);
  const [creada, setCreada] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const clientes = useApi(() => (getClientesBusqueda(buscar)), [buscar]);
  const servicios = useApi(() => getServiciosAdmin(), []);
  const sucursales = useApi(() => getSucursales({ servicioId: d.servicioId }), [d.servicioId]);
  // Sin sucursal elegida se toma la primera donde alguien hace el servicio.
  const sucursalId = d.sucursalId || sucursales.datos?.find((s) => s.barberos > 0)?.id || "";
  const barberos = useApi(() => (sucursalId ? getBarberos({ servicioId: d.servicioId, sucursalId }) : Promise.resolve([])), [d.servicioId, sucursalId]);
  const horas = useApi(
    () => (d.fecha && sucursalId ? getDisponibilidad({ servicioId: d.servicioId, sucursalId, barberoId: d.barberoId, fecha: d.fecha }) : Promise.resolve([])),
    [d.servicioId, sucursalId, d.barberoId, d.fecha],
  );

  const cambiar = (c) => (v) => {
    setD((x) => ({
      ...x,
      [c]: v,
      ...(c !== "hora" && c !== "indicaciones" && c !== "clienteId" ? { hora: "" } : null),
      // Otra sucursal = otros barberos.
      ...(c === "sucursalId" ? { barberoId: "cualquiera" } : null),
    }));
    setErrores((e) => ({ ...e, [c]: undefined }));
  };

  const crear = async () => {
    const e = {};
    if (!d.clienteId) e.clienteId = "Elige un cliente.";
    if (!d.hora) e.hora = "Elige una hora libre.";
    if (Object.keys(e).length) return setErrores(e);
    setEnviando(true);
    setGeneral(null);
    try {
      const c = await crearCitaAdmin({ ...d, sucursalId });
      setCreada(c);
    } catch (err) {
      if (err.codigo === "HORA_OCUPADA") {
        setErrores({ hora: "Esa hora ya se ocupó. Elige otra." });
        horas.recargar();
      } else setGeneral(err.codigo === "SIN_CONEXION" ? "No hay conexión. No se creó la cita." : err.message);
    } finally {
      setEnviando(false);
    }
  };

  const listaClientes = clientes.datos || [];
  return (
    <>
      {creada ? (
        <>
          <Aviso tipo="exito">{`Cita #${creada.id} creada para ${creada.cliente.nombre} con ${creada.barbero.nombre} en ${creada.sucursal?.nombre}, ${creada.fecha.split("-").reverse().join("/")} a las ${creada.hora}.`}</Aviso>
          <Aviso tipo="aviso">Queda «Sin apartar» hasta que el cliente pague con tarjeta desde su app (la cita se paga completa al agendar).</Aviso>
          <Boton variante="oscuro" onClick={onCerrar}>
            Listo
          </Boton>
        </>
      ) : (
        <>
          {general ? <Aviso tipo="error">{general}</Aviso> : null}
          <Campo etiqueta="Buscar cliente" valor={buscar} onCambio={setBuscar} placeholder="Nombre o correo" />
          <Campo
            etiqueta="Cliente"
            valor={d.clienteId}
            onCambio={cambiar("clienteId")}
            error={errores.clienteId}
            opciones={[{ valor: "", texto: listaClientes.length ? "Elige…" : "Sin resultados" }, ...listaClientes.map((c) => ({ valor: c.id, texto: `${c.nombre} · ${c.correo}` }))]}
          />
          <Campo
            etiqueta="Servicio"
            valor={d.servicioId}
            onCambio={cambiar("servicioId")}
            opciones={(servicios.datos || []).filter((s) => s.activo).map((s) => ({ valor: s.id, texto: `${s.nombre} · ${s.duracion} min · ${dinero(s.precio)}` }))}
          />
          <Campo
            etiqueta="Sucursal"
            valor={sucursalId}
            onCambio={cambiar("sucursalId")}
            opciones={(sucursales.datos || []).map((s) => ({ valor: s.id, texto: s.barberos ? s.nombre : `${s.nombre} · nadie hace este servicio` }))}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "12px" }}>
            <Campo
              etiqueta="Barbero"
              valor={d.barberoId}
              onCambio={cambiar("barberoId")}
              opciones={[{ valor: "cualquiera", texto: "Cualquiera de la sucursal" }, ...(barberos.datos || []).map((b) => ({ valor: b.id, texto: b.nombre }))]}
            />
            <Campo etiqueta="Fecha" tipo="date" valor={d.fecha} onCambio={cambiar("fecha")} />
          </div>
          <Campo
            etiqueta="Hora (solo horas libres)"
            valor={d.hora}
            onCambio={cambiar("hora")}
            error={errores.hora}
            opciones={[{ valor: "", texto: horas.datos?.length ? "Elige…" : horas.datos ? "No hay horas libres" : "Cargando…" }, ...(horas.datos || []).map((h) => ({ valor: h.hora, texto: h.hora }))]}
          />
          <Campo etiqueta="Indicaciones (opcional)" valor={d.indicaciones} onCambio={cambiar("indicaciones")} />
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <Boton variante="oscuro" onClick={crear} cargando={enviando}>
              Crear cita
            </Boton>
            <Boton variante="contorno" onClick={onCerrar}>
              Cancelar
            </Boton>
          </div>
        </>
      )}
    </>
  );
}

/** Modal «Nueva cita»: se monta limpio cada vez que se abre. */
export default function NuevaCita({ abierto, onCerrar, fechaInicial, sucursalInicial }) {
  return (
    <Modal abierto={abierto} titulo="Nueva cita" onCerrar={onCerrar}>
      {abierto ? <Contenido onCerrar={onCerrar} fechaInicial={fechaInicial} sucursalInicial={sucursalInicial} /> : null}
    </Modal>
  );
}
