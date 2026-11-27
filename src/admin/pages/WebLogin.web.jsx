import { useState } from "react";
import { router } from "expo-router";
import { login } from "../../services/api";
import { Aviso, Boton, Campo, Icono, Titulo } from "../components/ui";

const FRANJA = "repeating-linear-gradient(-45deg, #C62828 0 8px, #FFFFFF 8px 16px, #1E3A8A 16px 24px, #FFFFFF 24px 32px)";

/** Marca grande centrada (también en «Sin acceso»). */
export function MarcaCentrada({ tam = "grande" }) {
  const g = tam === "grande";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: g ? "12px" : "9px" }}>
      <Icono nombre="poste" tam={g ? 39 : 31} color="#C62828" />
      <span style={{ display: "flex", flexDirection: "column", lineHeight: 0.9 }}>
        <span style={{ fontFamily: "Yellowtail, cursive", fontSize: g ? "36px" : "28px", color: "#1A1A1A" }}>Barbería</span>
        <span style={{ fontFamily: "'Bebas Neue', Impact, sans-serif", fontSize: g ? "21px" : "16px", letterSpacing: "0.28em", color: "#C62828" }}>INTELIGENTE</span>
      </span>
    </span>
  );
}

export function PantallaCentrada({ children, ancho = 440 }) {
  return (
    <div className="bi-scroll" style={{ boxSizing: "border-box", display: "flex", flexDirection: "column", background: "#F6F3EE", fontFamily: "Inter, system-ui, sans-serif", color: "#1A1A1A" }}>
      <div aria-hidden="true" style={{ height: "10px", flex: "none", background: FRANJA }} />
      <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 20px" }}>
        <div style={{ width: "100%", maxWidth: `${ancho}px`, boxSizing: "border-box", background: "#FFFFFF", borderRadius: "20px", padding: "40px 36px", display: "flex", flexDirection: "column", gap: "20px", boxShadow: "0 2px 10px rgba(26,26,26,0.06)" }}>
          {children}
        </div>
      </main>
    </div>
  );
}

// Web-Login: solo para el superadmin. Mismo mensaje si falla el correo o la contraseña (RF-C01).
export default function WebLogin() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [recuperar, setRecuperar] = useState(false);

  const entrar = async (e) => {
    e.preventDefault();
    if (!correo.trim() || !contrasena) return setError("Correo o contraseña incorrectos.");
    setEnviando(true);
    setError(null);
    try {
      const s = await login(correo, contrasena, { canal: "web" });
      router.replace(s.rol === "superadmin" ? "/admin/inicio" : "/admin/sin-acceso");
    } catch (err) {
      setError(err.codigo === "SIN_CONEXION" ? "No hay conexión con el servidor. Intenta de nuevo." : err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <PantallaCentrada>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", textAlign: "center" }}>
        <MarcaCentrada />
        <Titulo nivel={1} tam={34} style={{ marginTop: "10px" }}>
          Panel de la barbería
        </Titulo>
        <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.45, color: "#5F5A54" }}>Solo para el superadmin.</p>
      </div>
      {recuperar ? (
        <Aviso tipo="info">Si hay una cuenta con ese correo, te llegará un enlace para crear una contraseña nueva.</Aviso>
      ) : error ? (
        <Aviso tipo="error">{error}</Aviso>
      ) : null}
      <form onSubmit={entrar} style={{ display: "flex", flexDirection: "column", gap: "20px" }} noValidate>
        <Campo etiqueta="Correo" tipo="email" valor={correo} onCambio={setCorreo} placeholder="tu@barberia.mx" />
        <Campo etiqueta="Contraseña" tipo="password" valor={contrasena} onCambio={setContrasena} placeholder="••••••••" />
        <Boton tipo="submit" variante="primario" ancho alto={56} cargando={enviando} style={{ fontSize: "17px" }}>
          Entrar
        </Boton>
      </form>
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          if (!correo.trim()) return setError("Escribe tu correo y luego toca «Olvidé mi contraseña».");
          setRecuperar(true);
          setError(null);
        }}
        style={{ alignSelf: "center", fontSize: "15px", fontWeight: 600, padding: "6px" }}
      >
        Olvidé mi contraseña
      </a>
      <div style={{ display: "flex", gap: "10px", alignItems: "center", padding: "12px 14px", borderRadius: "12px", background: "#EFEBE4", fontSize: "13.5px", color: "#5F5A54", lineHeight: 1.4 }}>
        <Icono nombre="telefono" tam={20} color="#5F5A54" />
        ¿Eres cliente o barbero? Usa la app del celular.
      </div>
    </PantallaCentrada>
  );
}
