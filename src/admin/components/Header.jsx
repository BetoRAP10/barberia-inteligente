import { useSesion } from "../../context/Sesion";
import { cerrarSesion } from "../../lib/salir";
import { useApi } from "../../hooks/useApi";
import { getSucursalesAdmin } from "../../services/api";
import { useSucursalAdmin } from "../sucursalActiva";
import { Avatar, Icono, Titulo } from "./ui";

/** Selector global de sucursal: filtra lo que muestra la página (Inicio, Agenda, Pagos…). */
function SelectorSucursal() {
  const [sucursalId, fijar] = useSucursalAdmin();
  const lista = useApi(getSucursalesAdmin);
  const opciones = [{ valor: "todas", texto: "Todas las sucursales" }, ...(lista.datos || []).map((s) => ({ valor: s.id, texto: s.activa ? s.nombre : `${s.nombre} (cerrada)` }))];
  const valor = opciones.some((o) => o.valor === sucursalId) ? sucursalId : "todas";
  return (
    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: 600, color: "#5F5A54" }}>
      <Icono nombre="tienda" tam={18} color="#5F5A54" />
      <span className="bi-oculto">Sucursal</span>
      <span style={{ position: "relative", display: "inline-flex" }}>
        <select
          value={valor}
          onChange={(e) => fijar(e.target.value)}
          style={{ appearance: "none", WebkitAppearance: "none", height: "40px", padding: "0 32px 0 12px", borderRadius: "10px", border: "1.5px solid #1E3A8A", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: 600, color: "#1E3A8A", minWidth: "170px" }}
        >
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </select>
        <span aria-hidden="true" style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%) rotate(90deg)", pointerEvents: "none", display: "flex" }}>
          <Icono nombre="siguiente" tam={16} color="#1E3A8A" />
        </span>
      </span>
    </label>
  );
}

/** Encabezado blanco: título Bebas, subtítulo, sucursal, acciones y la persona que entró. */
export default function Header({ titulo, subtitulo, porSucursal, children }) {
  const { sesion } = useSesion();
  return (
    <header className="bi-header">
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <Titulo nivel={1} tam={38}>
          {titulo}
        </Titulo>
        {subtitulo ? <span style={{ fontSize: "14px", color: "#5F5A54" }}>{subtitulo}</span> : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        {porSucursal ? <SelectorSucursal /> : null}
        {children}
        {children || porSucursal ? <span aria-hidden="true" style={{ width: "1px", height: "28px", background: "#E6E1D9" }} /> : null}
        <Avatar nombre={sesion?.nombre} tam={38} fondo="#141414" color="#FFFFFF" tamTexto={13} />
        <span className="bi-usuario-texto" style={{ fontSize: "14px", lineHeight: 1.25 }}>
          <b style={{ fontWeight: 600 }}>{sesion?.nombre}</b>
          <span style={{ color: "#5F5A54", fontSize: "13px" }}>Superadmin</span>
        </span>
        <a
          href="/admin"
          onClick={(e) => {
            e.preventDefault();
            cerrarSesion("/admin");
          }}
          style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", color: "#5F5A54", textDecoration: "none", padding: "10px 6px" }}
        >
          <Icono nombre="salir" tam={18} color="#5F5A54" />
          Salir
        </a>
      </div>
    </header>
  );
}
