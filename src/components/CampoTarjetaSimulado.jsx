import { forwardRef, useImperativeHandle, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";
import { formatearNumero, formatearVence, validarTarjeta } from "../logic/pagos";

/**
 * Campo de tarjeta simulado (modo prueba). Se ve igual que el del mockup.
 * La barbería nunca guarda el número completo ni el código: solo marca y últimos 4 dígitos.
 */
const CampoTarjeta = forwardRef(function CampoTarjeta({ error, onCambio }, ref) {
  const [numero, setNumero] = useState("4242 4242 4242 4242");
  const [vence, setVence] = useState("12/28");
  const [cvc, setCvc] = useState("123");

  useImperativeHandle(ref, () => ({
    obtener: async () => validarTarjeta({ numero, vence, cvc }),
  }));

  const cambio = (fn) => (v) => {
    fn(v);
    onCambio?.();
  };

  return (
    <View
      style={{
        alignItems: "center",
        gap: 10,
        height: 52,
        paddingRight: 14,
        paddingLeft: 14,
        borderRadius: 12,
        borderWidth: error ? 2 : 1.5,
        borderStyle: "solid",
        borderColor: error ? "#C62828" : "#E6E1D9",
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
      }}
    >
      <Icon name="tarjeta" size={22} color="#5F5A54" strokeWidth={1.8} />
      <TextInput
        style={{ flex: 1, minWidth: 0, color: "#1A1A1A", fontSize: 16, fontFamily: F.r, paddingTop: 0, paddingBottom: 0 }}
        value={numero}
        onChangeText={cambio((v) => setNumero(formatearNumero(v)))}
        keyboardType="number-pad"
        accessibilityLabel="Número de tarjeta"
        placeholder="1234 1234 1234 1234"
        placeholderTextColor="#8A857F"
        maxLength={19}
      />
      <TextInput
        style={{ width: 50, color: "#5F5A54", fontSize: 16, fontFamily: F.r, paddingTop: 0, paddingBottom: 0, textAlign: "right" }}
        value={vence}
        onChangeText={cambio((v) => setVence(formatearVence(v)))}
        keyboardType="number-pad"
        accessibilityLabel="Vencimiento (MM/AA)"
        placeholder="MM/AA"
        placeholderTextColor="#8A857F"
        maxLength={5}
      />
      <Text style={{ color: "#5F5A54", fontSize: 16, fontFamily: F.r }}>·</Text>
      <TextInput
        style={{ width: 34, color: "#5F5A54", fontSize: 16, fontFamily: F.r, paddingTop: 0, paddingBottom: 0 }}
        value={cvc}
        onChangeText={cambio((v) => setCvc(v.replace(/\D/g, "").slice(0, 4)))}
        keyboardType="number-pad"
        secureTextEntry
        accessibilityLabel="Código de seguridad"
        placeholder="CVC"
        placeholderTextColor="#8A857F"
        maxLength={4}
      />
    </View>
  );
});

export default CampoTarjeta;
