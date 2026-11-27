import { useState } from "react";
import { router, usePathname } from "expo-router";
import { Icono } from "./ui";

export const MENU = [
  { ruta: "/admin/inicio", icono: "inicio", texto: "Inicio" },
  { ruta: "/admin/agenda", icono: "calendario", texto: "Agenda" },
  { ruta: "/admin/horarios", icono: "reloj", texto: "Horarios" },
  { ruta: "/admin/servicios", icono: "tijeras", texto: "Servicios" },
  { ruta: "/admin/sucursales", icono: "ubicacion", texto: "Sucursales" },
  { ruta: "/admin/barberos", icono: "barbero", texto: "Barberos" },
  { ruta: "/admin/clientes", icono: "clientes", texto: "Clientes" },
  { ruta: "/admin/fichas", icono: "ficha", texto: "Fichas" },
  { ruta: "/admin/pagos", icono: "dinero", texto: "Pagos" },
  { ruta: "/admin/calificaciones", icono: "estrella", texto: "Calificaciones" },
  { ruta: "/admin/buzon", icono: "mensaje", texto: "Buzón" },
  { ruta: "/admin/la-barberia", icono: "tienda", texto: "La barbería" },
  { ruta: "/admin/cuentas", icono: "candado", texto: "Cuentas admin" },
];

const FRANJA = "repeating-linear-gradient(-45deg, #C62828 0 8px, #FFFFFF 8px 16px, #1E3A8A 16px 24px, #FFFFFF 24px 32px)";

/** Menú lateral negro del superadmin. En pantallas angostas se vuelve desplegable. */
export default function Sidebar() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  return (
    <aside className="bi-aside">
      <div style={{ margin: "0 -14px" }}>
        <div aria-hidden="true" style={{ height: "6px", flex: "none", background: FRANJA }} />
      </div>
      <div className="bi-aside-top">
        <div style={{ padding: "6px 10px 0", display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Icono nombre="poste" tam={26} color="#FFFFFF" />
            <span style={{ display: "flex", flexDirection: "column", lineHeight: 0.9 }}>
              <span style={{ fontFamily: "Yellowtail, cursive", fontSize: "24px", color: "#FFFFFF" }}>Barbería</span>
              <span style={{ fontFamily: "'Bebas Neue', Impact, sans-serif", fontSize: "14px", letterSpacing: "0.28em", color: "#B9BEC4" }}>INTELIGENTE</span>
            </span>
          </span>
          <span style={{ alignSelf: "flex-start", fontSize: "11px", fontWeight: 700, letterSpacing: "0.14em", padding: "4px 8px", borderRadius: "6px", background: "#2A2A2A", color: "#E6E3DE" }}>SUPERADMIN</span>
        </div>
        <button
          type="button"
          className="bi-menu-btn"
          aria-expanded={abierto}
          aria-controls="bi-menu"
          onClick={() => setAbierto((a) => !a)}
          style={{ marginTop: "8px", height: "44px", padding: "0 14px", borderRadius: "10px", border: "1px solid #3A3A3A", background: "transparent", color: "#FFFFFF", font: "inherit", fontSize: "15px", fontWeight: 600, alignItems: "center", gap: "8px" }}
        >
          <Icono nombre={abierto ? "cerrar" : "menu"} tam={20} color="#FFFFFF" />
          {abierto ? "Cerrar" : "Menú"}
        </button>
      </div>
      <nav id="bi-menu" aria-label="Menú principal" className={`bi-nav${abierto ? " abierto" : ""}`}>
        {MENU.map((m) => {
          const activo = ruta === m.ruta || (m.ruta === "/admin/fichas" && ruta.startsWith("/admin/fichas"));
          return (
            <a
              key={m.ruta}
              href={m.ruta}
              aria-current={activo ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                setAbierto(false);
                router.push(m.ruta);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                height: "44px",
                padding: "0 14px",
                borderRadius: "10px",
                fontSize: "15px",
                fontWeight: activo ? 600 : 400,
                textDecoration: "none",
                color: activo ? "#FFFFFF" : "#C9C6C1",
                background: activo ? "#C62828" : "transparent",
              }}
            >
              <Icono nombre={m.icono} tam={20} color={activo ? "#FFFFFF" : "#A9A6A1"} />
              {m.texto}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
