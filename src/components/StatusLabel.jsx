import { Text, View } from "react-native";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";

// Estados siempre con ícono + palabra, nunca solo color (RNF-10).
// Estado de la cita y estado del pago van en etiquetas separadas (RN-05).
export const ESTADOS = {
  // Cita
  confirmada: { icono: "listo", color: "#1E3A8A", texto: "Confirmada" },
  por_confirmar: { icono: "reloj", color: "#A15C07", texto: "Por confirmar" },
  sin_apartar: { icono: "bloqueo", color: "#5F5A54", texto: "Sin apartar" },
  terminada: { icono: "check", color: "#2E7D32", texto: "Terminada" },
  cancelada: { icono: "bloqueo", color: "#5F5A54", texto: "Cancelada" },
  // Pago
  pagado: { icono: "listo", color: "#2E7D32", texto: "Pagada" },
  en_proceso: { icono: "reloj", color: "#A15C07", texto: "Pago en proceso" },
  fallo: { icono: "aviso", color: "#C62828", texto: "Pago falló" },
  // Otros
  activo: { icono: "listo", color: "#1E3A8A", texto: "Activo" },
  inactivo: { icono: "bloqueo", color: "#5F5A54", texto: "Inactivo" },
  bloqueado: { icono: "bloqueo", color: "#5F5A54", texto: "Bloqueado" },
  exito: { icono: "check", color: "#2E7D32", texto: "Listo" },
  aviso: { icono: "reloj", color: "#A15C07", texto: "" },
  info: { icono: "listo", color: "#1E3A8A", texto: "" },
};

const TAMANOS = { s: [17, 13], m: [18, 14], l: [19, 15] };

export default function StatusLabel({ tipo, texto, tam = "m", icono }) {
  const e = ESTADOS[tipo] || ESTADOS.info;
  const [ic, tx] = TAMANOS[tam];
  return (
    <View style={{ alignItems: "center", gap: 6, flexDirection: "row" }} accessible accessibilityLabel={texto || e.texto}>
      <Icon name={icono || e.icono} size={ic} color={e.color} strokeWidth={2} />
      <Text style={{ color: e.color, fontSize: tx, fontFamily: F.s }}>{texto || e.texto}</Text>
    </View>
  );
}

/** Par de etiquetas de cita y pago, como en «Tu próxima cita». */
export function EstadosCita({ cita, tam = "m", montoEnPago = false, dinero }) {
  const pagoTexto =
    cita.estadoPago === "pagado"
      ? montoEnPago && dinero
        ? `Pagada · ${dinero(cita.precio)}`
        : "Pagada"
      : undefined;
  return (
    <View style={{ gap: tam === "s" ? 14 : 16, flexWrap: "wrap", flexDirection: "row" }}>
      <StatusLabel tipo={cita.estado} tam={tam} />
      {cita.estadoPago && <StatusLabel tipo={cita.estadoPago} texto={pagoTexto} tam={tam} />}
    </View>
  );
}
