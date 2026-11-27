import { Slot } from "expo-router";

// En el celular no se carga el panel web; cada ruta muestra el aviso «Solo web».
export default function AdminShell() {
  return <Slot />;
}
