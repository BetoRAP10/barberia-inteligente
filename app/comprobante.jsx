import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Card from "../src/components/Card";
import IconBox from "../src/components/IconBox";
import Button, { Enlace } from "../src/components/Button";
import StatusLabel from "../src/components/StatusLabel";
import { ModoPrueba } from "../src/components/Aviso";
import { Consulta, Vacio } from "../src/components/Estados";
import { bebas, txt } from "../src/theme/tipo";
import { useApi } from "../src/hooks/useApi";
import { getComprobante } from "../src/services/api";
import { dineroExacto } from "../src/lib/formato";
import { diaYNumero, fechaCorta, fechaCortaConDia, fechaDe, horaDe } from "../src/lib/tiempo";

function Fila({ etiqueta, valor }) {
  return (
    <View style={{ justifyContent: "space-between", gap: 12, flexDirection: "row" }}>
      <Text style={txt(14.5, "r", "#5F5A54")}>{etiqueta}</Text>
      <Text style={txt(14.5, "s", "#1A1A1A", { textAlign: "right", flexShrink: 1 })}>{valor}</Text>
    </View>
  );
}

// M-Comprobante: pago de prueba, no es factura fiscal (RF-M10).
export default function MComprobante() {
  const { id, nuevo } = useLocalSearchParams();
  const consulta = useApi(() => getComprobante(id), [id]);
  const esNuevo = nuevo === "1";

  const pie = esNuevo ? (
    <>
      <Button label="Ver mis citas" variante="oscuro" rol="link" onPress={() => router.replace("/citas")} />
      <Enlace label="Volver al inicio" tam={15} padding={[6, 6, 6, 6]} style={{ alignSelf: "center" }} onPress={() => router.replace("/inicio")} />
    </>
  ) : null;

  return (
    <Pantalla pie={pie}>
      {!esNuevo && <Encabezado titulo="Comprobante" volverA="/citas" />}
      <Consulta consulta={consulta}>
        {(c) =>
          !c || c.estadoPago !== "pagado" ? (
            <Vacio icono="recibo" titulo="Sin comprobante" texto="Esta cita todavía no tiene un pago confirmado." />
          ) : (
            <Cuerpo padding={esNuevo ? [36, 20, 12, 20] : [14, 20, 20, 20]} gap={22}>
              {esNuevo && (
                <View style={{ flexDirection: "column", alignItems: "center", gap: 12 }}>
                  <IconBox icono="check" tam={84} circulo fondo="#E8F3E9" color="#2E7D32" iconoTam={46} grosor={2.6} />
                  <Text style={bebas(40, { textAlign: "center" })} accessibilityRole="header">
                    ¡Listo, ya pagaste!
                  </Text>
                  <Text style={txt(16, "r", "#5F5A54", { textAlign: "center", lineHeight: 23.2 })}>
                    {"Te esperamos el "}
                    <Text style={txt(16, "b", "#1A1A1A", { lineHeight: 23.2 })}>{`${diaYNumero(c.fecha)} a las ${c.hora}`}</Text>
                    {c.sucursal ? " en " : ""}
                    {c.sucursal ? <Text style={txt(16, "b", "#1A1A1A", { lineHeight: 23.2 })}>{c.sucursal.nombre}</Text> : null}
                    {".\nTe mandamos la confirmación a tu correo."}
                  </Text>
                </View>
              )}
              <Card padding={20} gap={10}>
                <View style={{ justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
                  <Text style={bebas(24)}>Comprobante</Text>
                  <ModoPrueba />
                </View>
                <Fila etiqueta="Servicio" valor={c.servicio.nombre} />
                {c.sucursal ? <Fila etiqueta="Sucursal" valor={c.sucursal.nombre} /> : null}
                {c.sucursal ? <Fila etiqueta="Dirección" valor={c.sucursal.direccion} /> : null}
                <Fila etiqueta="Barbero" valor={c.barbero.nombre} />
                <Fila etiqueta="Cita" valor={`${fechaCortaConDia(c.fecha)} · ${c.hora}`} />
                <Fila etiqueta="Tarjeta" valor={`${c.pago.marca} •••• ${c.pago.ultimos4}`} />
                <Fila etiqueta="Pagado" valor={`${fechaCorta(fechaDe(c.pago.fecha))} · ${horaDe(c.pago.fecha)}`} />
                <Fila etiqueta="Folio" valor={c.pago.folio} />
                <View style={{ height: 1, backgroundColor: "#E6E1D9" }} />
                <View style={{ justifyContent: "space-between", alignItems: "baseline", flexDirection: "row" }}>
                  <StatusLabel tipo="pagado" texto="Pagado completo" tam="l" />
                  <Text style={bebas(30)}>{dineroExacto(c.pago.monto)}</Text>
                </View>
                <Text style={txt(12.5, "r", "#5F5A54", { textAlign: "center" })}>Pago de prueba · no es una factura fiscal</Text>
              </Card>
            </Cuerpo>
          )
        }
      </Consulta>
    </Pantalla>
  );
}
