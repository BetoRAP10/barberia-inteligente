import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Segmentado from "../src/components/Segmentado";
import IconBox from "../src/components/IconBox";
import Button from "../src/components/Button";
import { Consulta, Vacio } from "../src/components/Estados";
import { Icon } from "../src/theme/icons";
import { bebas, txt } from "../src/theme/tipo";
import { useReserva } from "../src/context/Reserva";
import { useApi } from "../src/hooks/useApi";
import { getServicios } from "../src/services/api";
import { dinero } from "../src/lib/formato";
import { CATEGORIAS } from "../src/mocks/catalogo";

// M-Servicio · Paso 1 de 3: categoría y servicio.
export default function MServicio() {
  const { reserva, actualizar } = useReserva();
  const servicios = useApi(() => getServicios({ categoria: reserva.categoria }), [reserva.categoria]);

  return (
    <Pantalla
      pie={<Button label="Siguiente" disabled={!reserva.servicioId} onPress={() => router.push("/reservar")} rol="link" />}
    >
      <Encabezado titulo="Agendar cita" volverA="/inicio" paso={1} />
      <Cuerpo padding={[14, 20, 12, 20]} gap={10}>
        <Text style={bebas(34)} accessibilityRole="header">
          ¿Qué te vas a hacer?
        </Text>
        <Text style={txt(13.5, "r", "#5F5A54")}>La cita se paga completa con tarjeta al agendar.</Text>
        <Segmentado
          etiqueta="Categoría"
          alto={42}
          pesoInactivo="r"
          style={{ marginTop: 4, marginBottom: 4 }}
          opciones={CATEGORIAS.map((c) => ({ valor: c.id, etiqueta: c.nombre, icono: c.icono }))}
          valor={reserva.categoria}
          onCambio={(categoria) => actualizar({ categoria })}
        />
        <Consulta consulta={servicios}>
          {(lista) =>
            lista.length === 0 ? (
              <Vacio icono="tijeras" titulo="Sin servicios por ahora" texto="La barbería todavía no tiene servicios en esta categoría." />
            ) : (
              lista.map((s) => {
                const sel = s.id === reserva.servicioId;
                return (
                  <Pressable
                    key={s.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: sel }}
                    accessibilityLabel={`${s.nombre}, ${s.duracion} minutos, ${dinero(s.precio)}`}
                    onPress={() => actualizar({ servicioId: s.id, hora: null, citaId: null })}
                    style={{
                      alignItems: "center",
                      gap: 14,
                      width: "100%",
                      paddingTop: 9,
                      paddingRight: 14,
                      paddingBottom: 9,
                      paddingLeft: 14,
                      borderRadius: 14,
                      borderWidth: 2,
                      borderStyle: "solid",
                      borderColor: sel ? "#1E3A8A" : "transparent",
                      backgroundColor: "#FFFFFF",
                      flexDirection: "row",
                    }}
                  >
                    <IconBox icono={s.icono} tam={44} fondo={sel ? "#E8EDF8" : "#EFEBE4"} color={sel ? "#1E3A8A" : "#1A1A1A"} iconoTam={22} />
                    <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
                      <Text style={txt(16, "s")}>{s.nombre}</Text>
                      <Text style={txt(13, "r", "#5F5A54", { lineHeight: 17.6 })}>{`${s.duracion} min · ${s.resumen}`}</Text>
                    </View>
                    <Text style={txt(17, "b")}>{dinero(s.precio)}</Text>
                    {sel ? (
                      <View style={{ width: 28, height: 28, borderRadius: 9999, backgroundColor: "#1E3A8A", alignItems: "center", justifyContent: "center" }}>
                        <Icon name="check" size={18} color="#FFFFFF" strokeWidth={2.6} />
                      </View>
                    ) : (
                      <View style={{ width: 28, height: 28, borderRadius: 9999, borderWidth: 2, borderStyle: "solid", borderColor: "#E6E1D9" }} />
                    )}
                  </Pressable>
                );
              })
            )
          }
        </Consulta>
      </Cuerpo>
    </Pantalla>
  );
}
