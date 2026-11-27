import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import BottomNav from "../src/components/BottomNav";
import Card from "../src/components/Card";
import Avatar from "../src/components/Avatar";
import Button, { BotonSuave } from "../src/components/Button";
import Segmentado from "../src/components/Segmentado";
import { EstadosCita } from "../src/components/StatusLabel";
import HojaCancelar from "../src/components/HojaCancelar";
import { Consulta, Vacio } from "../src/components/Estados";
import { Icon } from "../src/theme/icons";
import { bebas, txt } from "../src/theme/tipo";
import { useApi, useAccion } from "../src/hooks/useApi";
import { cancelarCita, getCitas } from "../src/services/api";
import { useReserva } from "../src/context/Reserva";
import { etiquetaDia, fechaCorta } from "../src/lib/tiempo";

function TarjetaCita({ cita, onCancelar }) {
  const activa = ["confirmada", "por_confirmar", "sin_apartar"].includes(cita.estado);
  return (
    <Card padding={18} gap={14}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Ver detalle de la cita de ${etiquetaDia(cita.fecha)} a las ${cita.hora}`}
        onPress={() => router.push({ pathname: "/cita", params: { id: cita.id } })}
        style={{ alignItems: "center", gap: 14, flexDirection: "row" }}
      >
        <Avatar nombre={cita.barbero.nombre} tam={48} />
        <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
          <Text style={bebas(28, { letterSpacing: 0.56 })}>{`${activa ? etiquetaDia(cita.fecha) : fechaCorta(cita.fecha)} · ${cita.hora}`}</Text>
          <Text style={txt(14.5, "r", "#5F5A54")}>{`${cita.servicio.nombre} con ${cita.barbero.corto}${cita.sucursal ? ` · ${cita.sucursal.nombre}` : ""}`}</Text>
        </View>
        <Icon name="siguiente" size={20} color="#5F5A54" />
      </Pressable>
      <EstadosCita cita={cita} />
      {cita.estadoPago === "pagado" && (
        <Button label="Ver comprobante" variante="contorno" alto={48} icono="recibo" rol="link" onPress={() => router.push({ pathname: "/comprobante", params: { id: cita.id } })} />
      )}
      {cita.estado === "sin_apartar" && (
        <Button label="Pagar y apartar" variante="oscuro" alto={48} icono="candado" onPress={() => router.push({ pathname: "/cita", params: { id: cita.id } })} />
      )}
      {["confirmada", "por_confirmar"].includes(cita.estado) && (
        <View style={{ gap: 8, flexDirection: "row" }}>
          <BotonSuave label="Cambiar" rol="link" onPress={() => router.push({ pathname: "/cambiar", params: { id: cita.id } })} />
          <BotonSuave label="Cancelar" color="#C62828" onPress={() => onCancelar(cita)} />
        </View>
      )}
      {cita.estado === "sin_apartar" && (
        <View style={{ gap: 8, flexDirection: "row" }}>
          <BotonSuave label="Cancelar" color="#C62828" onPress={() => onCancelar(cita)} />
        </View>
      )}
    </Card>
  );
}

// M-Citas: próximas y pasadas. Estado de cita y de pago siempre separados (RN-05).
export default function MCitas() {
  const consulta = useApi(getCitas);
  const [vista, setVista] = useState("proximas");
  const [aCancelar, setACancelar] = useState(null);
  const cancelar = useAccion(cancelarCita);
  const { reiniciar } = useReserva();

  const confirmarCancelacion = async () => {
    try {
      await cancelar.ejecutar(aCancelar.id);
      setACancelar(null);
    } catch {
      // el error se muestra en la hoja
    }
  };

  return (
    <Pantalla
      nav={<BottomNav tipo="cliente" activo="citas" />}
      encima={
        <HojaCancelar
          cita={aCancelar}
          enviando={cancelar.enviando}
          error={cancelar.error ? (cancelar.error.codigo === "SIN_CONEXION" ? "No hay conexión. Tu cita sigue igual." : cancelar.error.message) : null}
          onCancelar={confirmarCancelacion}
          onCerrar={() => {
            setACancelar(null);
            cancelar.setError(null);
          }}
        />
      }
    >
      <Cuerpo padding={[18, 20, 20, 20]} gap={14}>
        <View style={{ justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
          <Text style={bebas(40)} accessibilityRole="header">
            Mis citas
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Agendar cita"
            style={{ width: 48, height: 48, borderRadius: 9999, backgroundColor: "#C62828", alignItems: "center", justifyContent: "center", flexDirection: "row" }}
            onPress={() => {
              reiniciar();
              router.push("/servicio");
            }}
          >
            <Icon name="mas" size={26} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>
        <Segmentado
          etiqueta="Ver citas"
          opciones={[
            { valor: "proximas", etiqueta: "Próximas" },
            { valor: "pasadas", etiqueta: "Pasadas" },
          ]}
          valor={vista}
          onCambio={setVista}
        />
        <Consulta consulta={consulta}>
          {(d) => {
            const lista = vista === "proximas" ? d.proximas : d.pasadas;
            if (lista.length === 0)
              return (
                <Vacio
                  icono="calendario"
                  titulo={vista === "proximas" ? "Aún no tienes citas" : "Sin citas pasadas"}
                  texto={vista === "proximas" ? "Agenda tu corte y aquí lo verás, con su estado y su pago." : "Aquí verás las citas que ya pasaron."}
                />
              );
            return lista.map((c) => <TarjetaCita key={c.id} cita={c} onCancelar={setACancelar} />);
          }}
        </Consulta>
      </Cuerpo>
    </Pantalla>
  );
}
