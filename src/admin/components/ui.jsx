// Componentes del panel web (DOM). Mismas medidas y colores que el mockup.
import { useEffect, useRef } from "react";
import { ICONS } from "../../theme/icons";
import { iniciales } from "../../lib/formato";

export const BEBAS = "'Bebas Neue', Impact, sans-serif";
export const SOMBRA = "0 1px 2px rgba(26,26,26,0.06)";

export function Icono({ nombre, tam = 20, color = "#1A1A1A", grosor = 1.8, etiqueta }) {
  return (
    <svg
      width={tam}
      height={tam}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={etiqueta ? undefined : "true"}
      role={etiqueta ? "img" : undefined}
      aria-label={etiqueta}
      style={{ flex: "none" }}
    >
      <path d={ICONS[nombre]} />
    </svg>
  );
}

export function Titulo({ nivel = 2, tam = 24, children, style }) {
  const Etq = `h${nivel}`;
  return <Etq style={{ margin: 0, fontFamily: BEBAS, fontSize: `${tam}px`, fontWeight: 400, lineHeight: 1, letterSpacing: "0.02em", color: "#1A1A1A", ...style }}>{children}</Etq>;
}

export const Numero = ({ tam = 40, children }) => <span style={{ margin: 0, fontFamily: BEBAS, fontSize: `${tam}px`, fontWeight: 400, lineHeight: 1, letterSpacing: "0.02em", color: "#1A1A1A" }}>{children}</span>;

const BOTONES = {
  primario: { background: "#C62828", color: "#FFFFFF", border: "none" },
  oscuro: { background: "#141414", color: "#FFFFFF", border: "none" },
  contorno: { background: "transparent", color: "#1A1A1A", border: "1px solid #E6E1D9" },
  contornoRojo: { background: "#FFFFFF", color: "#C62828", border: "1.5px solid #C62828" },
  contornoOscuro: { background: "#FFFFFF", color: "#1A1A1A", border: "1.5px solid #1A1A1A" },
};

/** Botón de 46 px (web). Solo una acción principal roja por pantalla. */
export function Boton({ variante = "oscuro", icono, children, onClick, disabled, cargando, ancho, alto = 46, tipo = "button", etiqueta, style }) {
  const v = BOTONES[variante];
  return (
    <button
      type={tipo}
      onClick={onClick}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      aria-label={etiqueta}
      style={{
        width: ancho ? "100%" : undefined,
        boxSizing: "border-box",
        height: `${alto}px`,
        padding: "0 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        fontFamily: "Inter, sans-serif",
        fontSize: "15px",
        fontWeight: 600,
        borderRadius: "12px",
        textDecoration: "none",
        opacity: disabled ? 0.5 : 1,
        ...v,
        ...style,
      }}
    >
      {cargando ? <Girando color={v.color} /> : icono ? <Icono nombre={icono} tam={22} color={v.color} grosor={2} /> : null}
      {children}
    </button>
  );
}

/** Botón blanco pequeño del encabezado («Este mes», «Todos los barberos»). */
export function BotonSuave({ icono, children, onClick, etiqueta, style, ...resto }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={etiqueta}
      style={{ height: "46px", padding: "0 16px", borderRadius: "10px", border: "1px solid #E6E1D9", background: "#FFFFFF", font: "inherit", fontSize: "15px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px", color: "#1A1A1A", ...style }}
      {...resto}
    >
      {icono && <Icono nombre={icono} tam={18} />}
      {children}
    </button>
  );
}

export function Girando({ color = "#C62828", tam = 20 }) {
  return <span aria-hidden="true" style={{ width: tam, height: tam, boxSizing: "border-box", borderRadius: "50%", border: `2.5px solid ${color}`, borderTopColor: "transparent", animation: "bi-giro 0.8s linear infinite", flex: "none" }} />;
}

/** Tarjeta blanca (sección) con título Bebas opcional. */
export function Seccion({ titulo, accion, gap = 16, children, style, etiqueta }) {
  return (
    <section aria-label={etiqueta} style={{ background: "#FFFFFF", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: `${gap}px`, boxShadow: SOMBRA, minWidth: 0, ...style }}>
      {titulo || accion ? (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          {typeof titulo === "string" ? <Titulo>{titulo}</Titulo> : titulo}
          {accion}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export const ESTADOS_WEB = {
  confirmada: ["listo", "#1E3A8A", "Confirmada"],
  por_confirmar: ["reloj", "#A15C07", "Por confirmar"],
  sin_apartar: ["bloqueo", "#5F5A54", "Sin apartar"],
  terminada: ["check", "#2E7D32", "Terminada"],
  cancelada: ["bloqueo", "#5F5A54", "Cancelada"],
  pagado: ["listo", "#2E7D32", "Pagado"],
  en_proceso: ["reloj", "#A15C07", "En proceso"],
  fallo: ["aviso", "#C62828", "Falló"],
  activo: ["listo", "#1E3A8A", "Activo"],
  inactivo: ["bloqueo", "#5F5A54", "Inactivo"],
  exito: ["check", "#2E7D32", ""],
  aviso: ["aviso", "#A15C07", ""],
  error: ["aviso", "#C62828", ""],
};

/** Estado con ícono + palabra (nunca solo color). */
export function Estado({ tipo, texto }) {
  const [icono, color, def] = ESTADOS_WEB[tipo] || ESTADOS_WEB.activo;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "14px", fontWeight: 600, color }}>
      <Icono nombre={icono} tam={18} color={color} grosor={2} />
      {texto || def}
    </span>
  );
}

const PAGO_TEXTO = { pagado: "Pagado", en_proceso: "Pago en proceso", fallo: "Pago falló" };
/** Estado del pago en tablas (siempre separado del estado de la cita, RN-05). */
export function EstadoPagoCelda({ cita }) {
  if (!cita.estadoPago) return <span style={{ color: "#5F5A54" }}>Sin pago</span>;
  return <Estado tipo={cita.estadoPago} texto={PAGO_TEXTO[cita.estadoPago]} />;
}

export function Avatar({ nombre, texto, tam = 34, fondo = "#EFEBE4", color = "#1A1A1A", tamTexto }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: `${tam}px`, height: `${tam}px`, flex: "none", borderRadius: "50%", background: fondo, color, fontSize: `${tamTexto || Math.round(tam * 0.35)}px`, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}
    >
      {texto || iniciales(nombre)}
    </span>
  );
}

export function PersonaCelda({ nombre, detalle }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <Avatar nombre={nombre} />
      <span style={{ display: "flex", flexDirection: "column" }}>
        <b style={{ fontWeight: 600 }}>{nombre}</b>
        {detalle ? <span style={{ fontSize: "13px", color: "#5F5A54" }}>{detalle}</span> : null}
      </span>
    </span>
  );
}

const ESTILO_INPUT = { font: "inherit", fontSize: "16px", width: "100%", boxSizing: "border-box", height: "52px", padding: "0 14px", borderRadius: "12px", background: "#FFFFFF", color: "#1A1A1A" };

/** Campo con etiqueta; el error aparece solo cuando aplica. */
export function Campo({ etiqueta, valor, onCambio, error, ayuda, tipo = "text", multilinea, opciones, ancho, placeholder, autoFocus, deshabilitado, id }) {
  const borde = error ? "2px solid #C62828" : "1.5px solid #E6E1D9";
  const idAyuda = id ? `${id}-ayuda` : undefined;
  let control;
  if (opciones) {
    control = (
      <select value={valor} onChange={(e) => onCambio(e.target.value)} disabled={deshabilitado} aria-invalid={!!error} aria-describedby={idAyuda} style={{ ...ESTILO_INPUT, border: borde }}>
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
    );
  } else if (multilinea) {
    control = (
      <textarea value={valor} onChange={(e) => onCambio(e.target.value)} placeholder={placeholder} aria-invalid={!!error} aria-describedby={idAyuda} style={{ ...ESTILO_INPUT, height: undefined, minHeight: "88px", padding: "14px", border: borde, resize: "none" }} />
    );
  } else {
    control = (
      <input
        id={id}
        type={tipo}
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        disabled={deshabilitado}
        aria-invalid={!!error}
        aria-describedby={idAyuda}
        style={{ ...ESTILO_INPUT, border: borde, ...(deshabilitado ? { background: "#EFEBE4", color: "#5F5A54" } : null) }}
      />
    );
  }
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "6px", width: ancho || "100%", fontSize: "14px", fontWeight: 600, minWidth: 0 }}>
      {etiqueta}
      {control}
      {error ? (
        <span id={idAyuda} role="alert" style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13.5px", fontWeight: 600, color: "#C62828" }}>
          <Icono nombre="aviso" tam={16} color="#C62828" grosor={2} />
          {error}
        </span>
      ) : ayuda ? (
        <span id={idAyuda} style={{ fontSize: "13px", color: "#5F5A54", fontWeight: 400 }}>
          {ayuda}
        </span>
      ) : null}
    </label>
  );
}

/** Interruptor accesible (role="switch"). */
export function Interruptor({ activo, onCambio, etiqueta, deshabilitado }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!activo}
      aria-label={etiqueta}
      disabled={deshabilitado}
      onClick={() => onCambio(!activo)}
      style={{ width: "48px", height: "28px", flex: "none", borderRadius: "14px", background: activo ? "#2E7D32" : "#B9BEC4", position: "relative", display: "inline-block", border: 0, padding: 0 }}
    >
      <span style={{ position: "absolute", top: "3px", left: activo ? "23px" : "3px", width: "22px", height: "22px", borderRadius: "50%", background: "#FFFFFF", transition: "left .15s" }} />
    </button>
  );
}

/** Pestañas/segmentos grises (Día · Semana · Lista). */
export function Segmentado({ opciones, valor, onCambio, etiqueta, alto = 38 }) {
  return (
    <div role="group" aria-label={etiqueta} style={{ display: "flex", background: "#EFEBE4", borderRadius: "10px", padding: "3px", flexWrap: "wrap" }}>
      {opciones.map((o) => {
        const sel = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={sel}
            onClick={() => onCambio(o.valor)}
            style={{ height: `${alto}px`, padding: "0 16px", border: 0, borderRadius: "8px", background: sel ? "#FFFFFF" : "transparent", font: "inherit", fontSize: "14px", fontWeight: sel ? 700 : 400, color: sel ? "#1A1A1A" : "#5F5A54" }}
          >
            {o.texto}
          </button>
        );
      })}
    </div>
  );
}

/** Filtro tipo «Barbero: Todos ▾» con <select> nativo accesible. */
export function Filtro({ etiqueta, valor, onCambio, opciones }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12.5px", fontWeight: 600, color: "#5F5A54" }}>
      {etiqueta}
      <span style={{ position: "relative", display: "inline-flex" }}>
        <select
          value={valor}
          onChange={(e) => onCambio(e.target.value)}
          style={{ appearance: "none", WebkitAppearance: "none", height: "40px", padding: "0 30px 0 12px", borderRadius: "10px", border: "1px solid #E6E1D9", background: "#FFFFFF", font: "inherit", fontSize: "14px", fontWeight: 500, color: "#1A1A1A", minWidth: "130px", maxWidth: "240px" }}
        >
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </select>
        <span aria-hidden="true" style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", color: "#5F5A54", pointerEvents: "none", fontSize: "11px" }}>
          ▾
        </span>
      </span>
    </label>
  );
}

export function Kpi({ icono, fondo, color, valor, texto }) {
  return (
    <div style={{ background: "#FFFFFF", borderRadius: "16px", padding: "22px", display: "flex", gap: "16px", alignItems: "center", boxShadow: SOMBRA }}>
      <span style={{ width: "52px", height: "52px", flex: "none", borderRadius: "12px", background: fondo, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icono nombre={icono} tam={27} color={color} />
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 }}>
        <Numero>{valor}</Numero>
        <span style={{ fontSize: "14.5px", color: "#5F5A54" }}>{texto}</span>
      </div>
    </div>
  );
}

export const Kpis = ({ min = 220, children }) => <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit,minmax(${min}px,1fr))`, gap: "16px" }}>{children}</div>;

const AVISOS = {
  error: ["#FBEAEA", "#C62828", "aviso"],
  aviso: ["#FBF1E0", "#A15C07", "aviso"],
  info: ["#E8EDF8", "#1E3A8A", "aviso"],
  exito: ["#E8F3E9", "#2E7D32", "check"],
};
export function Aviso({ tipo = "info", icono, children, style }) {
  const [fondo, color, ic] = AVISOS[tipo];
  return (
    <div role={tipo === "error" ? "alert" : "status"} style={{ display: "flex", gap: "10px", alignItems: "flex-start", padding: "12px 14px", borderRadius: "12px", background: fondo, color, fontSize: "14px", fontWeight: 600, lineHeight: 1.4, ...style }}>
      <Icono nombre={icono || ic} tam={20} color={color} grosor={2} />
      <span>{children}</span>
    </div>
  );
}

// ---------- Tablas ----------
export const Th = ({ children, alinear = "left" }) => (
  <th scope="col" style={{ textAlign: alinear, padding: "10px 12px", fontSize: "13px", fontWeight: 600, color: "#5F5A54", borderBottom: "1px solid #E6E1D9" }}>
    {children}
  </th>
);
export const Td = ({ children, alinear, style }) => <td style={{ padding: "14px 12px", borderBottom: "1px solid #E6E1D9", fontSize: "15px", verticalAlign: "middle", textAlign: alinear, ...style }}>{children}</td>;

/** Tabla con scroll horizontal propio (RNF-08). */
export function Tabla({ columnas, minimo = 640, children, etiqueta }) {
  return (
    <div className="bi-tabla" role="region" aria-label={etiqueta} tabIndex={0}>
      <table style={{ width: "100%", minWidth: `${minimo}px`, borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {columnas.map((c, i) => (
              <Th key={i}>{c}</Th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** Paginación «1–5 de 128» (RNF-11). */
export function Paginacion({ datos, onPagina, nombre = "" }) {
  if (!datos) return null;
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", paddingTop: "6px" }}>
      <span style={{ fontSize: "14px", color: "#5F5A54" }} aria-live="polite">
        {datos.total ? `${datos.desde}–${datos.hasta} de ${datos.total}${nombre ? ` ${nombre}` : ""}` : "Sin resultados"}
      </span>
      <div style={{ display: "flex", gap: "8px" }}>
        <Boton variante="contorno" icono="atras" disabled={datos.pagina <= 1} onClick={() => onPagina(datos.pagina - 1)}>
          Anterior
        </Boton>
        <Boton variante="contorno" disabled={datos.pagina >= datos.paginas} onClick={() => onPagina(datos.pagina + 1)}>
          Siguiente
        </Boton>
      </div>
    </div>
  );
}

// ---------- Modales ----------
export function Modal({ abierto, titulo, onCerrar, children, ancho = 520 }) {
  const caja = useRef(null);
  useEffect(() => {
    if (!abierto) return undefined;
    const previo = document.activeElement;
    const enfocable = caja.current?.querySelector("input, select, textarea, button:not([aria-label='Cerrar'])");
    enfocable?.focus();
    const tecla = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("keydown", tecla);
      previo?.focus?.();
    };
  }, [abierto, onCerrar]);
  if (!abierto) return null;
  return (
    <div className="bi-modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div ref={caja} className="bi-modal" role="dialog" aria-modal="true" aria-label={titulo} style={{ maxWidth: `${ancho}px` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <Titulo tam={30}>{titulo}</Titulo>
          <button type="button" aria-label="Cerrar" onClick={onCerrar} style={{ width: "40px", height: "40px", border: 0, background: "#EFEBE4", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
            <Icono nombre="cerrar" tam={18} grosor={2} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Confirmación de acciones delicadas (desactivar, cancelar). */
export function Confirmar({ abierto, titulo, children, textoConfirmar, onConfirmar, onCerrar, enviando, error, peligro = true }) {
  return (
    <Modal abierto={abierto} titulo={titulo} onCerrar={onCerrar} ancho={460}>
      <div style={{ fontSize: "16px", lineHeight: 1.5, color: "#5F5A54" }}>{children}</div>
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <Boton variante={peligro ? "primario" : "oscuro"} onClick={onConfirmar} cargando={enviando}>
          {textoConfirmar}
        </Boton>
        <Boton variante="contorno" onClick={onCerrar} disabled={enviando}>
          No, regresar
        </Boton>
      </div>
    </Modal>
  );
}

// ---------- Estados de carga ----------
export function Cargando({ texto = "Cargando…" }) {
  return (
    <div role="status" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", padding: "48px 16px", color: "#5F5A54", fontSize: "15px" }}>
      <Girando /> {texto}
    </div>
  );
}

export function ErrorConexion({ error, onReintentar }) {
  const sinRed = !error || error.codigo === "SIN_CONEXION";
  return (
    <div role="alert" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", padding: "40px 16px", textAlign: "center" }}>
      <span style={{ width: "64px", height: "64px", borderRadius: "50%", background: "#FBEAEA", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icono nombre="aviso" tam={32} color="#C62828" />
      </span>
      <Titulo tam={30}>{sinRed ? "Sin conexión" : "Algo salió mal"}</Titulo>
      <p style={{ margin: 0, fontSize: "15px", color: "#5F5A54", maxWidth: "420px", lineHeight: 1.45 }}>
        {sinRed ? "No pudimos hablar con el servidor. No se perdió nada; intenta de nuevo." : error.message}
      </p>
      {onReintentar ? (
        <Boton variante="oscuro" icono="repetir" onClick={onReintentar}>
          Reintentar
        </Boton>
      ) : null}
    </div>
  );
}

export function Vacio({ icono = "calendario", titulo, texto }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", padding: "36px 16px", textAlign: "center" }}>
      <span style={{ width: "56px", height: "56px", borderRadius: "50%", background: "#EFEBE4", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icono nombre={icono} tam={26} color="#5F5A54" />
      </span>
      <Titulo tam={26}>{titulo}</Titulo>
      {texto ? <p style={{ margin: 0, fontSize: "15px", color: "#5F5A54" }}>{texto}</p> : null}
    </div>
  );
}

/** Cargando / error / contenido para una consulta de useApi. */
export function Consulta({ consulta, children }) {
  if (consulta.error && consulta.datos === undefined) return <ErrorConexion error={consulta.error} onReintentar={consulta.recargar} />;
  if (consulta.datos === undefined) return <Cargando />;
  return children(consulta.datos);
}

export const Columnas = ({ children, gap = 24 }) => <div style={{ display: "flex", flexWrap: "wrap", gap: `${gap}px`, alignItems: "flex-start" }}>{children}</div>;
export const Columna = ({ flex = "2 1 520px", gap = 24, children }) => <div style={{ flex, minWidth: 0, display: "flex", flexDirection: "column", gap: `${gap}px` }}>{children}</div>;

/** Enlace que navega con expo-router sin recargar la página. */
export function Enlace({ href, onClick, children, style }) {
  return (
    <a
      href={href || "#"}
      onClick={(e) => {
        e.preventDefault();
        onClick?.();
      }}
      style={{ fontWeight: 600, ...style }}
    >
      {children}
    </a>
  );
}
