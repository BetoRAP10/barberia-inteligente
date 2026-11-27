# Barbería Inteligente · Front-end

Un solo proyecto **Expo SDK 58 + Expo Router + JavaScript** con:

- **App móvil** para el **cliente** y el **barbero** (Android con Expo Go).
- **Panel web** del **superadmin** (rutas `/admin/...` en el navegador).

Es **solo front-end**: no hay backend, base de datos, Stripe real ni correo real. Todo funciona con datos de prueba
guardados en el propio dispositivo (AsyncStorage en el celular, `localStorage` en la web). Las pantallas solo hablan con
`src/services/api.js`, así que el backend (Node + Express + MySQL) podrá reemplazar esas funciones sin tocar pantallas.

## Cómo correrlo

1. Node.js 20 o superior.
2. En esta carpeta: `npm install`
3. `npx expo start`
   - **App móvil:** abre **Expo Go** en Android y escanea el QR (Expo Go debe ser compatible con SDK 58; si no, `npx expo run:android`).
   - **Panel web del superadmin:** presiona `w` (o `npm run web`) y entra a **http://localhost:8081/admin**.
   - La app del cliente y del barbero también se puede abrir en el navegador (http://localhost:8081) para revisarla.

Otros comandos: `npm test` (pruebas con Jest) · `npm run lint` (ESLint) · `npm run export:web` (versión web estática).

## Cuentas de prueba

Todas usan la contraseña **`demo1234`**.

| Rol | Correo | Dónde entra |
|---|---|---|
| Cliente (Luis Ramírez) | `cliente@demo.mx` | App móvil → `/inicio` |
| Barbero (Diego Salas) | `barbero@demo.mx` | App móvil → `/barbero/agenda` |
| Superadmin (Ana Paredes) | `admin@demo.mx` | Web → `/admin/inicio` |

También entran con sus correos los barberos `marco@barberia.mx` (Centro), `ivan@barberia.mx` y `rafael@barberia.mx` (Norte), el superadmin
`roberto@barberia.mx` y cualquier cliente de la lista (`jorge.pena@example.com`, etc.).

- Si el correo o la contraseña fallan, el mensaje es siempre el mismo: «Correo o contraseña incorrectos.»
- El cliente no entra a `/barbero` ni a `/admin`; el barbero no entra a `/admin`; el superadmin solo usa `/admin`.
- La cuenta de superadmin no entra a la app móvil, y las de cliente/barbero ven «Este panel es solo del superadmin» en la web.
- Cerrar sesión regresa a Entrar y «atrás» ya no muestra datos.

## Tarjetas de prueba (Stripe, modo prueba)

La cita se **paga completa con tarjeta al agendar**. El pago pasa por **En proceso → Pagado / Falló**.

| Tarjeta | Resultado |
|---|---|
| `4242 4242 4242 4242` | Pagado (Visa) |
| `5555 5555 5555 4444` | Pagado (Mastercard) |
| `4000 0000 0000 0002` | Falló (tarjeta rechazada) → se puede reintentar |

Vencimiento: cualquier fecha futura (MM/AA). CVC: cualquier número de 3 dígitos.

**Stripe real (opcional, solo app móvil):** crea un archivo `.env` con
`EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...`. Con esa llave la app muestra el campo oficial de tarjeta de
`@stripe/stripe-react-native`. Como todavía no hay backend que cree el cobro, el resultado se decide con la tarjeta de prueba
usada. Sin llave, o en la web, se usa el campo simulado.

## Sucursales

La barbería tiene **varias sucursales** (en los datos de prueba: **Centro** con Diego y Marco, y **Norte** con Iván y Rafael;
Pablo está inactivo). El catálogo y los precios son los mismos en todas; lo que cambia es **qué barberos atienden en cada una**.

- **Cliente:** en el paso 2 elige primero la **sucursal** y después solo ve a los barberos de esa sucursal («Cualquiera» =
  cualquiera de esa sucursal). Se preselecciona la sucursal de su última cita. Si en una sucursal nadie hace el servicio, aparece
  apagada. La sucursal sale en el resumen de pago, el comprobante, Mis citas, el detalle de la cita e Historial.
  «Cambiar» solo mueve día y hora (mismo barbero y sucursal). «Repetir mi último corte» sigue al barbero: si se cambió de
  sucursal, lo avisa. «La barbería» muestra una tarjeta por sucursal con su dirección, teléfono, horario, Maps y Llamar.
- **Barbero:** ve su sucursal en «Mi agenda» y en su perfil; no la puede cambiar.
- **Superadmin:** nueva página **Sucursales** (alta, edición y cierre). Ahí mismo **pone y quita barberos** de cada
  sucursal, y al crear una sucursal puede elegir de una vez qué barberos atenderán ahí. Quitar a un barbero lo deja
  «sin sucursal»: no aparece al agendar hasta que lo asignes a otra. En Inicio, Agenda, Horarios, Barberos, Pagos y
  Calificaciones hay un selector **«Todas las sucursales / Centro / Norte»** en el encabezado (se recuerda en el navegador).
  Inicio muestra una tabla «Por sucursal». Cada barbero tiene una sucursal (se asigna en «Barberos»). «Nueva cita» pide sucursal.
- **Reglas:** cada cita guarda su sucursal. No se puede mover a un barbero de sucursal si tiene citas próximas. Una sucursal
  solo se cierra si ya no tiene barberos activos ni citas próximas, y siempre debe quedar una abierta. No se repiten nombres.

## Qué se puede probar

- **Agendar en 3 pasos:** categoría (Cortes / Barba / Paquetes) → servicio → sucursal, barbero («Cualquiera» incluido), día y hora.
  Solo aparecen horas libres donde cabe todo el servicio (horario, descanso, bloqueos y otras citas). Paso 3: indicaciones
  opcionales y pago. El botón se bloquea mientras cobra (no hay doble cobro).
- La cita creada aparece en **Mis citas**, en la **agenda del barbero** asignado y en la **agenda web**.
- **Cambiar** (si la hora se ocupa, se conserva la original) y **cancelar** (hoja de confirmación; no reembolsa).
- **Calificar** de 1 a 5 estrellas, una vez por cita terminada.
- **Repetir mi último corte:** toma la ficha, muestra el precio actual y pide horario; si el servicio o el barbero ya no
  están activos, pide una alternativa.
- **Ficha y foto:** el cliente autoriza o quita la foto; la foto (JPEG o PNG de hasta 5 MiB) solo se sube si hay autorización.
- **Web:** filtro por sucursal, filtros y vistas Día / Semana / Lista en la agenda, nueva cita, horarios y bloqueos (avisa las
  citas que chocan), servicios, sucursales, barberos, clientes (paginado), fichas, pagos con comprobante, calificaciones, buzón,
  «La barbería» y cuentas.
- **Sin conexión (RNF-15):** en la web agrega `?sinconexion=1` a la dirección; en el celular arranca con
  `EXPO_PUBLIC_SIN_CONEXION=1`. Cada pantalla muestra «Sin conexión» con **Reintentar**.
- **Volver a los datos de prueba:** borra los datos del sitio en el navegador (o los datos de Expo Go en el celular).
  Al agregar sucursales cambió la clave de los datos guardados (`bi.db.v2`), así que la primera vez se cargan los datos nuevos solos.

### Reloj de demostración

Los datos de prueba están fechados alrededor del **jueves 12 de noviembre de 2026, 10:24** (hora de Hermosillo). Para que
todo cuadre, la app usa ese reloj (`RELOJ_DEMO` en `src/config.js`). Pon `RELOJ_DEMO = null` para usar la hora real.
Todas las fechas y horas se muestran en **America/Hermosillo** (dayjs con timezone).

## Estructura

```
app/                      rutas (Expo Router)
  _layout.jsx             fuentes, splash, proveedores y protección por rol
  index.jsx · registro · olvide            acceso
  inicio · servicio · reservar · confirmar · comprobante · comprobantes
  citas · cita · cambiar · evaluar · historial · ficha · repetir
  barberia · perfil · contrasena           pantallas del cliente
  barbero/                agenda · panel · perfil
  admin/                  rutas del panel web, incluida sucursales (en el celular muestran «Solo web»)
src/
  components/             componentes de la app (Button, StatusLabel, Field, Card, Avatar, IconBox,
                          Stripe, BottomNav, Pantalla, Encabezado, Segmentado, Selectores, Estados,
                          PagoTarjeta, CampoTarjeta(.native), StripeRaiz(.native), Hoja…)
  admin/
    components/           Sidebar, Header, Pagina, NuevaCita y ui.jsx (Boton, Seccion, Tabla, Modal…)
    pages/                pantallas web (*.web.jsx) y aviso para celular (*.jsx)
    admin.css             base y reglas responsivas (360 / 768 / 1366 px)
  context/                Sesion (sesión) y Reserva (reserva en curso)
  hooks/useApi.js         carga, error, reintento y actualización automática
  services/
    api.js                ÚNICA puerta a los datos (aquí se conectará el backend)
    db.js                 «base de datos» de prueba en memoria + persistencia
    sesion.js             sesión en AsyncStorage / localStorage
  logic/                  reglas puras con pruebas: disponibilidad, validaciones, roles, pagos
  mocks/                  datos de prueba: sucursales, catálogo, barberos, horarios, bloqueos, clientes,
                          cuentas, citas, pagos, calificaciones, fichas y mensajes
  lib/                    tiempo (dayjs + zona horaria), formato, elegirFoto, salir, a11y
  theme/                  tokens, tipografía e íconos
  config.js               reloj de demostración, demoras simuladas, Stripe
__tests__/                pruebas con Jest
assets/                   ícono, ícono adaptable de Android, favicon y splash
```

## Notas

- Este front-end simula en `api.js` las reglas que hará cumplir el servidor (rol, propiedad de la cita, revalidación de
  la hora al guardar, sucursal del barbero, idempotencia del cobro), pero **el backend real debe volver a validarlas**.
- **Sucursales es un cambio de alcance:** el SRS original habla de una sola barbería (2.1, 2.3 y RNF-11 «no implica operación
  multibarbería»). Antes de construir el backend conviene actualizar el SRS: entidad Sucursal, barbero ↔ sucursal, cita ↔
  sucursal, reportes por sucursal y los RF del cliente y del superadmin que cambian.
- Los correos (confirmación, cambios, recuperación de contraseña) se muestran como mensajes en pantalla; no se envía nada.
