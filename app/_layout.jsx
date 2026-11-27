import { useEffect } from "react";
import { View } from "react-native";
import { Stack, usePathname, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";
import { BebasNeue_400Regular } from "@expo-google-fonts/bebas-neue";
import { Yellowtail_400Regular } from "@expo-google-fonts/yellowtail";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ProveedorSesion, useSesion } from "../src/context/Sesion";
import { ProveedorReserva } from "../src/context/Reserva";
import StripeRaiz from "../src/components/StripeRaiz";
import { redireccionPara } from "../src/logic/roles";

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Manda a cada rol a su inicio y bloquea las rutas que no le tocan (RF-C02). */
function Guardia() {
  const { cargando, sesion } = useSesion();
  const ruta = usePathname();
  const router = useRouter();
  const destino = cargando ? null : redireccionPara(sesion?.rol ?? null, ruta);

  useEffect(() => {
    if (destino) router.replace(destino);
  }, [destino, router]);

  useEffect(() => {
    if (!cargando) SplashScreen.hideAsync().catch(() => {});
  }, [cargando]);

  // Mientras se decide (o se redirige) se tapa el contenido: «atrás» nunca muestra datos ajenos.
  if (!cargando && !destino) return null;
  return <View style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, backgroundColor: "#F6F3EE" }} />;
}

export default function RootLayout() {
  const [cargadas] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    BebasNeue_400Regular,
    Yellowtail_400Regular,
  });
  if (!cargadas) return null;
  return (
    <SafeAreaProvider>
      <StripeRaiz>
        <ProveedorSesion>
          <ProveedorReserva>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false, animation: "fade", contentStyle: { backgroundColor: "#F6F3EE" } }} />
            <Guardia />
          </ProveedorReserva>
        </ProveedorSesion>
      </StripeRaiz>
    </SafeAreaProvider>
  );
}
