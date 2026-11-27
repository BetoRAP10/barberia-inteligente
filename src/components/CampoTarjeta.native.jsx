import { forwardRef, useImperativeHandle } from "react";
import { View } from "react-native";
import { STRIPE_HABILITADO } from "../config";
import { resultadoCobro } from "../logic/pagos";
import CampoSimulado from "./CampoTarjetaSimulado";

/** Campo oficial de Stripe (modo prueba). Solo se usa si hay llave pk_test_. */
const CampoStripe = forwardRef(function CampoStripe({ error, onCambio }, ref) {
  const { CardField, useStripe } = require("@stripe/stripe-react-native");
  const { createPaymentMethod } = useStripe();

  useImperativeHandle(ref, () => ({
    obtener: async () => {
      const { paymentMethod, error: e } = await createPaymentMethod({ paymentMethodType: "Card" });
      if (e) return { ok: false, error: e.localizedMessage || "Revisa los datos de la tarjeta." };
      const ultimos4 = paymentMethod.Card.last4;
      // Sin backend no se crea un PaymentIntent: el resultado se decide con la tarjeta de prueba usada.
      return { ok: true, marca: paymentMethod.Card.brand === "MasterCard" ? "Mastercard" : paymentMethod.Card.brand || "Visa", ultimos4, simulado: resultadoCobro(ultimos4) };
    },
  }));

  return (
    <View style={{ borderRadius: 12, borderWidth: error ? 2 : 1.5, borderColor: error ? "#C62828" : "#E6E1D9", backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      <CardField
        postalCodeEnabled={false}
        placeholders={{ number: "4242 4242 4242 4242" }}
        cardStyle={{ backgroundColor: "#FFFFFF", textColor: "#1A1A1A", fontSize: 16, placeholderColor: "#8A857F" }}
        style={{ width: "100%", height: 50 }}
        onCardChange={() => onCambio?.()}
        accessibilityLabel="Tarjeta"
      />
    </View>
  );
});

const CampoTarjeta = forwardRef(function CampoTarjeta(props, ref) {
  return STRIPE_HABILITADO ? <CampoStripe ref={ref} {...props} /> : <CampoSimulado ref={ref} {...props} />;
});

export default CampoTarjeta;
