import { Text } from "react-native";
import Hoja from "./Hoja";
import IconBox from "./IconBox";
import Button from "./Button";
import Aviso from "./Aviso";
import { bebas, txt } from "../theme/tipo";
import { etiquetaDia } from "../lib/tiempo";

/** Hoja de confirmación para cancelar. Cancelar no regresa el dinero (RF-M08). */
export default function HojaCancelar({ cita, onCancelar, onCerrar, enviando, error }) {
  return (
    <Hoja visible={!!cita} onCerrar={onCerrar} etiqueta="Cancelar cita">
      {cita && (
        <>
          <IconBox icono="calendario" tam={60} circulo fondo="#FBEAEA" color="#C62828" iconoTam={30} style={{ alignSelf: "center" }} />
          <Text style={bebas(32, { textAlign: "center" })} accessibilityRole="header">
            ¿Cancelar tu cita?
          </Text>
          <Text style={txt(15, "r", "#5F5A54", { textAlign: "center", lineHeight: 21.8 })}>
            {`${etiquetaDia(cita.fecha)} · ${cita.hora}, ${cita.servicio.nombre.toLowerCase()} con ${cita.barbero.corto}. `}
            {cita.estadoPago === "pagado" ? (
              <>
                {"Ya la pagaste: cancelar "}
                <Text style={txt(15, "b", "#1A1A1A", { lineHeight: 21.8 })}>no te regresa el dinero automáticamente</Text>
                {"."}
              </>
            ) : (
              "La hora quedará libre para otra persona."
            )}
          </Text>
          {error ? <Aviso tipo="error">{error}</Aviso> : null}
          <Button label="Sí, cancelar" onPress={onCancelar} cargando={enviando} />
          <Button label="No, conservarla" variante="contornoOscuro" onPress={onCerrar} disabled={enviando} />
        </>
      )}
    </Hoja>
  );
}
