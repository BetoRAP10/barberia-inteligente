import Svg, { Path } from "react-native-svg";

// 42 íconos propios (rejilla 24, trazo 1.8, puntas redondas)
export const ICONS = {
  poste: "M8.5 2.5h7M7.5 4.5h9v2h-9zM8.5 6.5h7v11h-7zM8.5 10l7-3M8.5 14l7-3.5M8.5 17.5l7-3.5M7.5 17.5h9v2h-9zM10.5 19.5v2h3v-2",
  tijeras: "M8.5 6.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0zM8.5 17.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0zM8 8.2 20.5 18M8 15.8 20.5 6",
  maquina: "M8 7h8v11a4 4 0 0 1-8 0zM8 7V3.5h8V7M10 3.5V6M12 3.5V6M14 3.5V6M12 11v3.5",
  navaja: "M2.5 8.5h12.5l2 2.5H2.5zM17 11l3.5 9.5-1.8.6L15.5 11.5",
  peine: "M3 7.5h18V11H3zM5 11v5M8 11v6M11 11v5M14 11v6M17 11v5M20 11v4",
  silla: "M8 3v9M8 6.5h4.5M6 12h12v2.5H6zM18 12V9.5M12 14.5v4M7.5 21h9M12 18.5v2.5",
  brocha: "M8.5 13.5c0-5 1.2-9.5 3.5-9.5s3.5 4.5 3.5 9.5zM9 13.5h6l-.5 4.5h-5zM9.5 18h5v3h-5z",
  bigote:
    "M12 10.5c-1.5-2-4.5-2.5-6.5-.5-1 1-2 1.8-3.5 1.5 1 3.2 5 4 7.5 2L12 12l2.5 1.5c2.5 2 6.5 1.2 7.5-2-1.5.3-2.5-.5-3.5-1.5-2-2-5-1.5-6.5.5z",
  barbero:
    "M7 10a5 5 0 0 1 10 0M7 10v1.5c0 4.5 2.2 8.5 5 8.5s5-4 5-8.5V10M7 10c2.5 0 4-1 5-3 1 2 2.5 3 5 3M9.5 14.5c1.5.8 3.5.8 5 0M10 17.5h4",
  toalla: "M4 6.5h12a3 3 0 0 1 0 6H4zM4 12.5h13a3 3 0 0 1 0 6H4zM16 9.5h.01",
  tienda: "M3 9.5h18M4 9.5 5.5 4.5h13L20 9.5M4 9.5a2 2 0 0 0 4 0a2 2 0 0 0 4 0a2 2 0 0 0 4 0a2 2 0 0 0 4 0M5 11.5V20h14v-8.5M10 20v-5h4v5",
  inicio: "M3.5 11 12 4l8.5 7M5.5 9.5V20h13V9.5M10 20v-5.5h4V20",
  calendario: "M4 5.5h16v15H4zM4 10h16M8.5 3v4.5M15.5 3v4.5",
  reloj: "M12 3.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17zM12 7.5V12l3 2",
  ubicacion: "M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 7.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5z",
  estrella: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z",
  tarjeta: "M3 6h18v12H3zM3 10h18M6.5 14.5h4",
  recibo: "M6 3h12v18l-2.5-1.5L13 21l-2-1.5L9 21l-2.5-1.5L6 21zM9 8h6M9 12h6M9 16h3",
  repetir: "M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 3.5v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20.5v-5h5",
  mensaje: "M4 5h16v11H9l-5 4z",
  telefono: "M5 3.5h3.5l1.5 4.5-2.2 1.3a11 11 0 0 0 5 5l1.3-2.2 4.5 1.5V17a2.5 2.5 0 0 1-2.5 2.5A15 15 0 0 1 3.5 6 2.5 2.5 0 0 1 5 3.5z",
  correo: "M3.5 6h17v12h-17zM3.5 6.5l8.5 6.5 8.5-6.5",
  usuario: "M12 3.5a4 4 0 1 1 0 8a4 4 0 1 1 0-8zM4.5 20.5a7.5 7.5 0 0 1 15 0",
  clientes: "M9 4.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7zM2.5 20a6.5 6.5 0 0 1 13 0M16 5a3 3 0 0 1 0 6M18 14.5a5.5 5.5 0 0 1 3.5 5.5",
  listo: "M12 3.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17zM8 12.3l2.8 2.8L16 9.7",
  aviso: "M12 3.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17zM12 7.5v5.5M12 16v.5",
  bloqueo: "M12 3.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17zM6 6l12 12",
  check: "M5 12.5l4.5 4.5L19 7.5",
  cerrar: "M6 6l12 12M18 6 6 18",
  siguiente: "M9.5 6l6 6-6 6",
  atras: "M14.5 6l-6 6 6 6",
  mas: "M12 5v14M5 12h14",
  camara: "M4 7.5h3.5L9 5h6l1.5 2.5H20V19H4zM12 9.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7z",
  candado: "M6 11h12v9.5H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  salir: "M14 4.5h5.5v15H14M10 8l-4 4 4 4M6 12h9.5",
  grafica: "M4 20.5h16M6.5 20.5v-6M11 20.5V8M15.5 20.5v-9M20 20.5V5",
  dinero: "M3 6.5h18v11H3zM12 9.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5zM6 9.5v.01M18 14.5v.01",
  ajustes:
    "M12 9a3 3 0 1 1 0 6a3 3 0 1 1 0-6zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1",
  basura: "M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14",
  editar: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  ficha: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5",
  menu: "M4 7h16M4 12h16M4 17h16",
};

export function Icon({ name, size = 24, color = "#1A1A1A", strokeWidth = 1.8, label }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityLabel={label}
    >
      <Path d={ICONS[name]} />
    </Svg>
  );
}
