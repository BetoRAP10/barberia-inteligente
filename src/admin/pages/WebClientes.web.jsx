import { useState } from "react";
import { router } from "expo-router";
import Pagina from "../components/Pagina";
import { Aviso, Boton, Campo, Confirmar, Consulta, Enlace, Estado, Icono, Interruptor, Paginacion, PersonaCelda, Seccion, Tabla, Td, Vacio } from "../components/ui";
import { useApi, useAccion } from "../../hooks/useApi";
import { getClientes, guardarCliente } from "../../services/api";
import { fechaCorta, hoy } from "../../lib/tiempo";

function Editar({ cliente, onCerrar }) {
  const [telefono, setTelefono] = useState(cliente.telefono);
  const [activo, setActivo] = useState(cliente.activo);
  const [confirmar, setConfirmar] = useState(false);
  const [ok, setOk] = useState(false);
  const guardar = useAccion(guardarCliente);
  const enviar = async (datos) => {
    try {
      await guardar.ejecutar({ id: cliente.id, telefono, activo, ...datos });
      setOk(true);
    } catch {
      // error abajo
    }
  };
  return (
    <Seccion gap={14} titulo={cliente.nombre}>
      {ok ? <Aviso tipo="exito">Cambios guardados.</Aviso> : null}
      {guardar.error ? <Aviso tipo="error">{guardar.error.codigo === "SIN_CONEXION" ? "No hay conexión. No se guardó." : guardar.error.message}</Aviso> : null}
      <Campo etiqueta="Teléfono" valor={telefono} onCambio={(v) => { setTelefono(v); setOk(false); }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "15px", fontWeight: 600 }}>Puede entrar a la app</span>
        <Interruptor activo={activo} etiqueta="Puede entrar a la app" onCambio={(v) => (v ? (setActivo(true), setOk(false)) : setConfirmar(true))} />
      </div>
      <span style={{ fontSize: "13.5px", color: "#5F5A54" }}>Quitarle el acceso no borra sus citas, pagos ni fichas.</span>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <Boton variante="oscuro" onClick={() => enviar()} cargando={guardar.enviando}>
          Guardar
        </Boton>
        <Boton variante="contorno" onClick={onCerrar}>
          Cancelar
        </Boton>
      </div>
      <Confirmar
        abierto={confirmar}
        titulo="¿Quitarle el acceso?"
        textoConfirmar="Sí, quitar acceso"
        enviando={guardar.enviando}
        onCerrar={() => setConfirmar(false)}
        onConfirmar={async () => {
          setActivo(false);
          await enviar({ activo: false });
          setConfirmar(false);
        }}
      >
        {`${cliente.nombre} ya no podrá entrar a la app. Sus citas, pagos y fichas se conservan.`}
      </Confirmar>
    </Seccion>
  );
}

// Web-Clientes (RF-W02): solo se registran desde la app; aquí se consultan y se les quita el acceso.
export default function WebClientes() {
  const [buscar, setBuscar] = useState("");
  const [pagina, setPagina] = useState(1);
  const [selId, setSelId] = useState(null);
  const consulta = useApi(() => getClientes({ buscar, pagina }), [buscar, pagina]);
  const sel = consulta.datos?.items.find((c) => c.id === selId);

  return (
    <Pagina
      titulo="Clientes"
      subtitulo={consulta.datos ? `${consulta.datos.totalRegistrados} clientes registrados desde la app` : "Cargando…"}
      acciones={
        <label style={{ display: "flex", alignItems: "center", gap: "8px", height: "46px", padding: "0 14px", borderRadius: "10px", border: "1px solid #E6E1D9", background: "#FFFFFF", minWidth: "260px", boxSizing: "border-box" }}>
          <Icono nombre="usuario" tam={18} color="#5F5A54" />
          <input
            aria-label="Buscar"
            placeholder="Buscar por nombre o correo"
            value={buscar}
            onChange={(e) => {
              setBuscar(e.target.value);
              setPagina(1);
            }}
            style={{ border: 0, outline: "none", font: "inherit", fontSize: "15px", flex: 1, minWidth: 0, background: "transparent" }}
          />
        </label>
      }
    >
      <Seccion>
        <Consulta consulta={consulta}>
          {(d) =>
            d.total === 0 ? (
              <Vacio icono="clientes" titulo="Sin resultados" texto="No hay clientes con ese nombre o correo." />
            ) : (
              <>
                <Tabla etiqueta="Clientes" minimo={760} columnas={["Cliente", "Teléfono", "Citas", "Última visita", "Estado", ""]}>
                  {d.items.map((c) => (
                    <tr key={c.id} style={{ background: c.id === selId ? "#F6F3EE" : undefined }}>
                      <Td>
                        <button type="button" onClick={() => setSelId(c.id)} style={{ border: 0, background: "none", padding: 0, font: "inherit", textAlign: "left", color: "inherit", cursor: "pointer" }} aria-label={`Editar a ${c.nombre}`}>
                          <PersonaCelda nombre={c.nombre} detalle={c.correo} />
                        </button>
                      </Td>
                      <Td>{c.telefono || "—"}</Td>
                      <Td>{c.citas}</Td>
                      <Td>{c.ultimaVisita ? (c.ultimaVisita === hoy() ? "Hoy" : fechaCorta(c.ultimaVisita)) : "—"}</Td>
                      <Td>
                        <Estado tipo={c.activo ? "activo" : "inactivo"} />
                      </Td>
                      <Td>
                        <Enlace href={`/admin/fichas?cliente=${c.id}`} onClick={() => router.push({ pathname: "/admin/fichas", params: { cliente: c.id } })}>
                          Ver ficha
                        </Enlace>
                      </Td>
                    </tr>
                  ))}
                </Tabla>
                <Paginacion datos={d} onPagina={setPagina} nombre="clientes" />
              </>
            )
          }
        </Consulta>
      </Seccion>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 420px", minWidth: 0 }}>{sel ? <Editar key={sel.id} cliente={sel} onCerrar={() => setSelId(null)} /> : <Aviso tipo="info">Toca un cliente de la tabla para editar su teléfono o su acceso.</Aviso>}</div>
        <div style={{ flex: "1 1 420px", minWidth: 0 }}>
          <Aviso tipo="info">Los clientes solo se registran desde la app. Aquí no se crean cuentas de cliente.</Aviso>
        </div>
      </div>
    </Pagina>
  );
}
