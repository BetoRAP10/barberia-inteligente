// Configuración del front-end. Todo funciona con datos de prueba locales.

// Zona horaria única del negocio (RN-13).
export const ZONA_HORARIA = "America/Hermosillo";

// Reloj de demostración: los datos de prueba están fechados alrededor del
// jueves 12 de noviembre de 2026. Pon `null` para usar la hora real del dispositivo.
export const RELOJ_DEMO = "2026-11-12T10:24:00";

// Demora simulada de cada llamada al «servidor» (ms).
export const DEMORA_API = 350;

// Duración simulada del cobro con Stripe en modo prueba (ms).
export const DEMORA_PAGO = 1400;

// Stripe real (opcional): si defines EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY con una
// llave pk_test_..., la app móvil usa el campo de tarjeta oficial de Stripe.
// Sin llave (o en la web) se usa el campo simulado.
export const STRIPE_LLAVE_PUBLICA = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
export const STRIPE_HABILITADO = /^pk_test_/.test(STRIPE_LLAVE_PUBLICA);

// Fotos de ficha: JPEG o PNG de hasta 5 MiB (RNF-13, D-04).
export const FOTO_MAX_BYTES = 5 * 1024 * 1024;

// Tamaño de página en las tablas del panel web (RNF-11).
export const TAM_PAGINA = 5;

// Intervalo entre horas ofrecidas al agendar (minutos).
export const PASO_HORAS = 30;
