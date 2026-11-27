import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { router, useLocalSearchParams } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Avatar from "../src/components/Avatar";
import Field from "../src/components/Field";
import Button from "../src/components/Button";
import Aviso from "../src/components/Aviso";
import IconBox from "../src/components/IconBox";
import { Consulta, Vacio } from "../src/components/Estados";
import { ICONS } from "../src/theme/icons";
import { bebas, txt } from "../src/theme/tipo";
import { useApi, useAccion } from "../src/hooks/useApi";
import { calificar, getCita } from "../src/services/api";
import { fechaLargaSinDia } from "../src/lib/tiempo";

const ETIQUETAS = ["", "Mal", "Regular", "Bien", "Muy bien", "¡Excelente!"];

// M-Evaluar: de 1 a 5 estrellas, una vez por cita terminada (RN-08).
export default function MEvaluar() {
  const { id } = useLocalSearchParams();
  const consulta = useApi(() => getCita(id), [id]);
  const [estrellas, setEstrellas] = useState(0);
  const [comentario, setComentario] = useState("");
  const [listo, setListo] = useState(false);
  const enviar = useAccion(calificar);
  const c = consulta.datos;
  const puede = c && c.estado === "terminada" && !c.calificacion;

  const mandar = async () => {
    try {
      await enviar.ejecutar(c.id, { estrellas, comentario });
      setListo(true);
    } catch {
      // se muestra abajo
    }
  };

  if (listo) {
    return (
      <Pantalla pie={<Button label="Volver a mi historial" variante="oscuro" rol="link" onPress={() => router.replace("/historial")} />}>
        <Cuerpo padding={[36, 20, 12, 20]} centrado gap={12}>
          <IconBox icono="estrella" tam={84} circulo fondo="#FBF1E0" color="#C4880F" iconoTam={44} />
          <Text style={bebas(40, { textAlign: "center" })} accessibilityRole="header">
            ¡Gracias!
          </Text>
          <Text style={txt(16, "r", "#5F5A54", { textAlign: "center", lineHeight: 23.2 })}>Tu calificación ayuda a la barbería a mejorar.</Text>
        </Cuerpo>
      </Pantalla>
    );
  }

  return (
    <Pantalla
      pie={
        puede ? (
          <>
            <Button label="Enviar calificación" disabled={estrellas === 0} cargando={enviar.enviando} onPress={mandar} />
            <Text style={txt(13, "r", "#5F5A54", { alignSelf: "center" })}>Solo puedes calificar una vez por cita.</Text>
          </>
        ) : null
      }
    >
      <Encabezado titulo="Calificar" volverA="/historial" />
      <Consulta consulta={consulta}>
        {(cita) =>
          !puede ? (
            <Vacio icono="estrella" titulo={cita?.calificacion ? "Ya calificaste esta cita" : "Aún no se puede calificar"} texto={cita?.calificacion ? `Le diste ${cita.calificacion.estrellas} de 5 estrellas.` : "Solo se califican citas terminadas."} />
          ) : (
            <Cuerpo padding={[20, 20, 12, 20]} centrado gap={18}>
              <Avatar nombre={cita.barbero.nombre} tam={84} tamTexto={30} />
              <View style={{ flexDirection: "column", gap: 4 }}>
                <Text style={bebas(34, { textAlign: "center" })} accessibilityRole="header">{`¿Cómo te fue con ${cita.barbero.corto}?`}</Text>
                <Text style={txt(15, "r", "#5F5A54", { textAlign: "center", lineHeight: 21.8 })}>{`${cita.servicio.nombre} · ${fechaLargaSinDia(cita.fecha)}`}</Text>
              </View>
              <View style={{ gap: 2, flexDirection: "row" }} accessibilityRole="radiogroup" accessibilityLabel="Estrellas">
                {[1, 2, 3, 4, 5].map((n) => {
                  const llena = n <= estrellas;
                  return (
                    <Pressable
                      key={n}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: n === estrellas }}
                      accessibilityLabel={n === 1 ? "1 estrella" : `${n} estrellas`}
                      onPress={() => setEstrellas(n)}
                      style={{ width: 56, height: 56, alignItems: "center", justifyContent: "center" }}
                    >
                      <Svg width={46} height={46} viewBox="0 0 24 24" fill={llena ? "#E0A526" : "none"} stroke={llena ? "#C4880F" : "#B9BEC4"} strokeWidth={1.5} strokeLinejoin="round">
                        <Path d={ICONS.estrella} />
                      </Svg>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={txt(18, "b", "#1A1A1A", { textAlign: "center" })}>{estrellas ? ETIQUETAS[estrellas] : "Toca las estrellas"}</Text>
              {enviar.error ? <Aviso tipo="error" style={{ width: "100%" }}>{enviar.error.codigo === "SIN_CONEXION" ? "No hay conexión. Intenta de nuevo." : enviar.error.message}</Aviso> : null}
              <View style={{ width: "100%" }}>
                <Field label="Cuéntanos más (opcional)" value={comentario} onChangeText={setComentario} multiline placeholder="¿Qué te gustó?" />
              </View>
            </Cuerpo>
          )
        }
      </Consulta>
    </Pantalla>
  );
}
