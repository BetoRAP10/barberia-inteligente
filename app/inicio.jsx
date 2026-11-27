import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import BottomNav from "../src/components/BottomNav";
import Logo from "../src/components/Logo";
import Avatar from "../src/components/Avatar";
import Card from "../src/components/Card";
import IconBox from "../src/components/IconBox";
import Button from "../src/components/Button";
import { EstadosCita } from "../src/components/StatusLabel";
import { Cargando, ErrorConexion } from "../src/components/Estados";
import { Icon } from "../src/theme/icons";
import { bebas, sombra, txt } from "../src/theme/tipo";
import { useSesion } from "../src/context/Sesion";
import { useReserva } from "../src/context/Reserva";
import { useApi } from "../src/hooks/useApi";
import { getCitas, getUltimoCorte } from "../src/services/api";
import { dinero, primerNombre } from "../src/lib/formato";
import { etiquetaDia, fechaCorta } from "../src/lib/tiempo";

// M-Inicio del cliente
export default function MInicio() {
  const { sesion } = useSesion();
  const { reiniciar } = useReserva();
  const citas = useApi(getCitas);
  const ultimo = useApi(getUltimoCorte);
  const proxima = citas.datos?.proximas?.[0];

  const agendar = () => {
    reiniciar();
    router.push("/servicio");
  };

  return (
    <Pantalla nav={<BottomNav tipo="cliente" activo="inicio" />}>
      <Cuerpo padding={[18, 20, 20, 20]} gap={22}>
        <View style={{ justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
          <Logo variante="mini" />
          <Pressable accessibilityRole="link" accessibilityLabel="Mi perfil" onPress={() => router.push("/perfil")}>
            <Avatar nombre={sesion?.nombre} tam={44} />
          </Pressable>
        </View>
        <View style={{ flexDirection: "column", gap: 4 }}>
          <Text style={bebas(44)} accessibilityRole="header">{`Hola, ${primerNombre(sesion?.nombre)}`}</Text>
          <Text style={txt(16, "r", "#5F5A54", { lineHeight: 23.2 })}>¿Qué te hacemos hoy?</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Agendar cita. Elige corte, barbero y hora"
          style={({ pressed }) => ({ alignItems: "center", gap: 16, paddingTop: 22, paddingRight: 20, paddingBottom: 22, paddingLeft: 20, borderRadius: 18, backgroundColor: "#C62828", flexDirection: "row", opacity: pressed ? 0.9 : 1 })}
          onPress={agendar}
        >
          <IconBox icono="tijeras" tam={56} circulo fondo="rgba(255,255,255,0.16)" color="#FFFFFF" iconoTam={30} />
          <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
            <Text style={bebas(32, { color: "#FFFFFF", letterSpacing: 0.96 })}>Agendar cita</Text>
            <Text style={txt(14, "r", "#FFFFFF", { opacity: 0.9 })}>Elige corte, barbero y hora</Text>
          </View>
          <Icon name="siguiente" size={26} color="#FFFFFF" strokeWidth={2.2} />
        </Pressable>

        <Card padding={20} gap={14}>
          <Text style={txt(13, "b", "#5F5A54", { letterSpacing: 1.04 })}>TU PRÓXIMA CITA</Text>
          {citas.error && !citas.datos ? (
            <ErrorConexion error={citas.error} onReintentar={citas.recargar} />
          ) : !citas.datos ? (
            <Cargando />
          ) : !proxima ? (
            <Text style={txt(15, "r", "#5F5A54", { lineHeight: 21.8 })}>Aún no tienes citas. Agenda la primera y aquí la verás.</Text>
          ) : (
            <>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Ver cita de ${etiquetaDia(proxima.fecha)} a las ${proxima.hora}`}
                onPress={() => router.push({ pathname: "/cita", params: { id: proxima.id } })}
                style={{ alignItems: "center", gap: 14, flexDirection: "row" }}
              >
                <Avatar nombre={proxima.barbero.nombre} tam={52} />
                <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
                  <Text style={bebas(32, { letterSpacing: 0.64 })}>{`${etiquetaDia(proxima.fecha)} · ${proxima.hora}`}</Text>
                  <Text style={txt(15, "r", "#5F5A54")}>{`${proxima.servicio.nombre} con ${proxima.barbero.corto}${proxima.sucursal ? ` · ${proxima.sucursal.nombre}` : ""}`}</Text>
                </View>
              </Pressable>
              <EstadosCita cita={proxima} montoEnPago dinero={dinero} />
              {proxima.estadoPago === "pagado" ? (
                <Button
                  label="Ver comprobante"
                  variante="contorno"
                  alto={50}
                  icono="recibo"
                  rol="link"
                  onPress={() => router.push({ pathname: "/comprobante", params: { id: proxima.id } })}
                />
              ) : proxima.estado === "sin_apartar" ? (
                <Button label="Pagar y apartar" variante="oscuro" alto={50} icono="candado" onPress={() => router.push({ pathname: "/cita", params: { id: proxima.id } })} />
              ) : null}
            </>
          )}
        </Card>

        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Repetir mi último corte"
          style={{ alignItems: "center", gap: 14, paddingTop: 16, paddingRight: 16, paddingBottom: 16, paddingLeft: 16, borderRadius: 16, backgroundColor: "#FFFFFF", ...sombra, flexDirection: "row" }}
          onPress={() => router.push("/repetir")}
        >
          <IconBox icono="repetir" tam={48} fondo="#E8EDF8" color="#1E3A8A" iconoTam={24} />
          <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
            <Text style={txt(16, "b")}>Repetir mi último corte</Text>
            <Text style={txt(14, "r", "#5F5A54")}>
              {ultimo.datos ? `${ultimo.datos.servicio.nombre} · ${fechaCorta(ultimo.datos.cita.fecha)}` : ultimo.datos === null ? "Aún no hay cortes registrados" : "…"}
            </Text>
          </View>
          <Icon name="siguiente" size={22} color="#5F5A54" strokeWidth={2} />
        </Pressable>
      </Cuerpo>
    </Pantalla>
  );
}
