import { Platform } from "react-native";

/** Props para ocultar algo decorativo a los lectores de pantalla (web y celular). */
export const oculto = Platform.OS === "web" ? { "aria-hidden": true } : { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" };
