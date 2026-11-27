import { cerrarSesion } from "../../lib/salir";
import { Boton, Icono, Titulo } from "../components/ui";
import { MarcaCentrada, PantallaCentrada } from "./WebLogin.web";

// Web-SinAcceso: cuentas de cliente o barbero no entran al panel (RF-C02).
export default function WebSinAcceso() {
  return (
    <PantallaCentrada ancho={520}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", textAlign: "center" }}>
        <MarcaCentrada tam="medio" />
        <span style={{ width: "96px", height: "96px", borderRadius: "50%", background: "#FBEAEA", display: "flex", alignItems: "center", justifyContent: "center", marginTop: "8px" }}>
          <Icono nombre="candado" tam={48} color="#C62828" />
        </span>
        <Titulo nivel={1} tam={40}>
          Este panel es solo del superadmin
        </Titulo>
        <p style={{ margin: 0, fontSize: "17px", lineHeight: 1.45, color: "#5F5A54", maxWidth: "420px" }}>Tu cuenta es de cliente o de barbero. Todo lo tuyo está en la app del celular.</p>
        <div style={{ display: "flex", gap: "14px", alignItems: "center", padding: "14px 16px", borderRadius: "12px", background: "#EFEBE4", textAlign: "left" }}>
          <Icono nombre="telefono" tam={26} />
          <span style={{ fontSize: "14.5px", lineHeight: 1.4 }}>
            <b>Barbería Inteligente</b> para Android: agenda, citas, pagos y, si eres barbero, tu agenda del día.
          </span>
        </div>
        <Boton variante="oscuro" icono="atras" alto={52} onClick={() => cerrarSesion("/admin")} style={{ fontSize: "16px" }}>
          Volver a entrar
        </Boton>
        <span style={{ fontSize: "13px", color: "#5F5A54" }}>El servidor también rechaza cualquier ruta del panel para estas cuentas.</span>
      </div>
    </PantallaCentrada>
  );
}
