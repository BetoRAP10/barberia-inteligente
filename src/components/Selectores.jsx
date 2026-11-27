import { Pressable, Text, View } from "react-native";
import { F } from "../theme/tipo";
import { Icon } from "../theme/icons";
import { iniciales } from "../lib/formato";
import { etiquetaDia, diaCorto, numDia, hoy } from "../lib/tiempo";

/** Fila de días (Jue 12, Vie 13…). `compacto` es la versión de la agenda del barbero. */
export function DiaSelector({ dias, valor, onCambio, compacto = false, conHoy = false }) {
  return (
    <View style={{ gap: compacto ? 6 : 8, flexDirection: "row" }} accessibilityRole="radiogroup" accessibilityLabel="Día">
      {dias.map((f) => {
        const sel = f === valor;
        const color = sel ? "#FFFFFF" : "#1A1A1A";
        const etiqueta = conHoy && f === hoy() ? "Hoy" : diaCorto(f);
        return (
          <Pressable
            key={f}
            accessibilityRole="radio"
            accessibilityState={{ selected: sel }}
            accessibilityLabel={etiquetaDia(f)}
            onPress={() => onCambio(f)}
            style={{
              flex: 1,
              height: compacto ? 60 : 68,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: compacto ? 0 : 2,
              borderRadius: compacto ? 12 : 14,
              borderWidth: 0,
              backgroundColor: sel ? "#1E3A8A" : "#FFFFFF",
            }}
          >
            <Text style={{ color, fontSize: compacto ? 12.5 : 13, fontFamily: F.r }}>{etiqueta}</Text>
            <Text style={{ color, fontSize: compacto ? 22 : 26, fontFamily: F.bebas, lineHeight: compacto ? 22 : 26 }}>{numDia(f)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Rejilla de horas libres en filas de 3. */
export function HoraGrid({ horas, valor, onCambio }) {
  const filas = [];
  for (let i = 0; i < horas.length; i += 3) filas.push(horas.slice(i, i + 3));
  return (
    <View style={{ flexDirection: "column", gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel="Hora">
      {filas.map((fila, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 8 }}>
          {[0, 1, 2].map((j) => {
            const h = fila[j];
            if (!h) return <View key={j} style={{ flex: 1, minWidth: 0 }} />;
            const sel = h === valor;
            return (
              <View key={h} style={{ flex: 1, minWidth: 0 }}>
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                  accessibilityLabel={`${h} horas`}
                  onPress={() => onCambio(h)}
                  style={{ height: 50, borderRadius: 12, borderWidth: 0, backgroundColor: sel ? "#1E3A8A" : "#FFFFFF", alignItems: "center", justifyContent: "center" }}
                >
                  <Text style={{ color: sel ? "#FFFFFF" : "#1A1A1A", fontSize: 16, fontFamily: F.s }}>{h}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/**
 * Selector de sucursal: tarjetas blancas de 2 en 2; la elegida en azul.
 * Si en una sucursal nadie hace el servicio, se muestra apagada y no se puede elegir.
 */
export function SucursalSelector({ sucursales, valor, onCambio }) {
  const filas = [];
  for (let i = 0; i < sucursales.length; i += 2) filas.push(sucursales.slice(i, i + 2));
  return (
    <View style={{ flexDirection: "column", gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel="Sucursal">
      {filas.map((fila, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 8 }}>
          {fila.map((s) => {
            const sel = s.id === valor;
            const sinBarbero = s.barberos === 0;
            const color = sel ? "#FFFFFF" : "#1A1A1A";
            const detalle = sinBarbero ? "Nadie hace este servicio aquí" : s.direccion;
            return (
              <Pressable
                key={s.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: sel, disabled: sinBarbero }}
                accessibilityLabel={`Sucursal ${s.nombre}. ${detalle}`}
                disabled={sinBarbero}
                onPress={() => onCambio(s.id)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  minHeight: 64,
                  paddingTop: 10,
                  paddingBottom: 10,
                  paddingLeft: 12,
                  paddingRight: 12,
                  borderRadius: 14,
                  backgroundColor: sel ? "#1E3A8A" : "#FFFFFF",
                  opacity: sinBarbero ? 0.5 : 1,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <Icon name="ubicacion" size={20} color={sel ? "#FFFFFF" : "#5F5A54"} strokeWidth={1.8} />
                <View style={{ flex: 1, minWidth: 0, flexDirection: "column", gap: 2 }}>
                  <Text style={{ color, fontSize: 16, fontFamily: F.b }}>{s.nombre}</Text>
                  <Text numberOfLines={1} style={{ color: sel ? "#DCE3F5" : "#5F5A54", fontSize: 12.5, fontFamily: F.r }}>
                    {detalle}
                  </Text>
                </View>
              </Pressable>
            );
          })}
          {fila.length === 1 && sucursales.length > 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}

/** Selector de barbero con avatares («Cualquiera» incluido). */
export function BarberoSelector({ barberos, valor, onCambio }) {
  const opciones = [{ id: "cualquiera", corto: "Cualquiera", nombre: "Cualquiera" }, ...barberos];
  return (
    <View style={{ gap: 4, flexDirection: "row" }} accessibilityRole="radiogroup" accessibilityLabel="Barbero">
      {opciones.map((b) => {
        const sel = b.id === valor;
        const circulo = (
          <View
            style={{ width: 58, height: 58, flexGrow: 0, flexShrink: 0, borderRadius: 9999, backgroundColor: sel ? "#1E3A8A" : "#FFFFFF", alignItems: "center", justifyContent: "center", flexDirection: "row" }}
          >
            <Text style={{ color: sel ? "#FFFFFF" : "#1A1A1A", fontSize: 20, fontFamily: F.b }}>{b.id === "cualquiera" ? "★" : iniciales(b.nombre)}</Text>
          </View>
        );
        return (
          <Pressable
            key={b.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: sel }}
            accessibilityLabel={b.nombre}
            onPress={() => onCambio(b.id)}
            style={{ flex: 1, flexDirection: "column", alignItems: "center", gap: 8, paddingTop: 6, paddingBottom: 6, borderWidth: 0, backgroundColor: "transparent" }}
          >
            {sel ? (
              <View style={{ width: 68, height: 68, margin: -5, borderRadius: 9999, borderWidth: 2, borderColor: "#1E3A8A", padding: 3, alignItems: "center", justifyContent: "center" }}>{circulo}</View>
            ) : (
              circulo
            )}
            <Text style={{ color: "#1A1A1A", fontSize: 14, fontFamily: sel ? F.b : F.m }}>{b.corto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
