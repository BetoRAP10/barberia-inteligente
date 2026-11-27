import { Platform } from "react-native";
import Svg, { Defs, Pattern, Rect } from "react-native-svg";

// Oculta la franja a los lectores de pantalla (en la web con aria-hidden, en el celular con las props nativas).
const oculto = Platform.OS === "web" ? { "aria-hidden": true } : { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" };

// Franja de poste de barbería: rojo, blanco, azul, blanco a -45°, bandas de 8 px (igual al mockup)
export default function Stripe({ height = 6 }) {
  return (
    <Svg width="100%" height={height} {...oculto}>
      <Defs>
        <Pattern id="poste" patternUnits="userSpaceOnUse" width={45.25} height={45.25} patternTransform="rotate(45)">
          <Rect x={0} y={0} width={11.31} height={45.25} fill="#C62828" />
          <Rect x={11.31} y={0} width={11.31} height={45.25} fill="#FFFFFF" />
          <Rect x={22.63} y={0} width={11.31} height={45.25} fill="#1E3A8A" />
          <Rect x={33.94} y={0} width={11.31} height={45.25} fill="#FFFFFF" />
        </Pattern>
      </Defs>
      <Rect x={0} y={0} width="100%" height={height} fill="url(#poste)" />
    </Svg>
  );
}
