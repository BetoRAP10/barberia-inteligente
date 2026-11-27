import * as ImagePicker from "expo-image-picker";
import { FOTO_MAX_BYTES } from "../config";
import { validarFoto } from "../logic/validaciones";

const tipoPorNombre = (n = "") => (/\.png$/i.test(n) ? "image/png" : /\.jpe?g$/i.test(n) ? "image/jpeg" : "");

/**
 * Abre la galería y valida la foto: JPEG o PNG de hasta 5 MiB.
 * Devuelve { uri, tipo, bytes } | { cancelado: true } | { error }.
 */
export async function elegirFoto() {
  const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted) return { error: "Necesitamos permiso para ver tus fotos." };
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.85, allowsEditing: true, aspect: [5, 6] });
  if (r.canceled || !r.assets?.length) return { cancelado: true };
  const a = r.assets[0];
  const tipo = a.mimeType || tipoPorNombre(a.fileName || a.uri);
  let bytes = a.fileSize;
  if (!bytes) {
    try {
      bytes = (await (await fetch(a.uri)).blob()).size;
    } catch {
      bytes = 0;
    }
  }
  const error = validarFoto({ tipo, bytes }, FOTO_MAX_BYTES);
  if (error) return { error };
  return { uri: a.uri, tipo, bytes };
}
