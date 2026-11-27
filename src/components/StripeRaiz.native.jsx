import { STRIPE_HABILITADO, STRIPE_LLAVE_PUBLICA } from "../config";

// Con una llave pk_test_ se activa el SDK oficial de Stripe (modo prueba). Sin llave no se carga.
export default function StripeRaiz({ children }) {
  if (!STRIPE_HABILITADO) return children;
  const { StripeProvider } = require("@stripe/stripe-react-native");
  return <StripeProvider publishableKey={STRIPE_LLAVE_PUBLICA}>{children}</StripeProvider>;
}
