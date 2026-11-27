// Flujo de reserva contra api.js con los datos de prueba (sin demoras).
import * as api from "../src/services/api";
import { _fijarEstado, semilla } from "../src/services/db";
import { _fijarSesion } from "../src/services/sesion";

// jest.mock se eleva antes de los imports (babel-jest).
jest.mock("../src/config", () => ({
  ...jest.requireActual("../src/config"),
  DEMORA_API: 0,
  DEMORA_PAGO: 0,
}));


const comoCliente = () => _fijarSesion({ cuentaId: "u-c1", rol: "cliente", refId: "c1", nombre: "Luis Ramírez" });
const comoAdmin = () => _fijarSesion({ cuentaId: "u-a1", rol: "superadmin", refId: null, nombre: "Ana Paredes" });

beforeEach(() => {
  _fijarEstado(semilla());
  comoCliente();
});

test("login: mismo mensaje si falla el correo o la contraseña", async () => {
  await expect(api.login("nadie@demo.mx", "demo1234")).rejects.toMatchObject({ codigo: "CREDENCIALES", message: "Correo o contraseña incorrectos." });
  await expect(api.login("cliente@demo.mx", "mala")).rejects.toMatchObject({ codigo: "CREDENCIALES", message: "Correo o contraseña incorrectos." });
  await expect(api.login("cliente@demo.mx", "demo1234")).resolves.toMatchObject({ rol: "cliente", refId: "c1" });
});

test("el servidor simulado rechaza funciones de otro rol", async () => {
  await expect(api.getPagos()).rejects.toMatchObject({ codigo: "NO_AUTORIZADO" });
  _fijarSesion({ cuentaId: "u-b1", rol: "barbero", refId: "b1" });
  await expect(api.getCitas()).rejects.toMatchObject({ codigo: "NO_AUTORIZADO" });
});

test("los datos de prueba cuadran: 62 pagos por $14,410 en noviembre", async () => {
  comoAdmin();
  const p = await api.getPagos({ periodo: "mes" });
  expect(p.cantidadPagados).toBe(62);
  expect(p.totalCobrado).toBe(14410);
});

test("reservar y pagar: rechazo, reintento y comprobante", async () => {
  const cita = await api.crearCita({ servicioId: "s2", barberoId: "b2", fecha: "2026-11-14", hora: "11:00", claveIdem: "k1" });
  expect(cita.estado).toBe("sin_apartar");
  expect(cita.precio).toBe(220);

  // Misma clave: no se duplica.
  const otra = await api.crearCita({ servicioId: "s2", barberoId: "b2", fecha: "2026-11-14", hora: "11:00", claveIdem: "k1" });
  expect(otra.id).toBe(cita.id);

  const fallo = await api.pagarCita(cita.id, { marca: "Visa", ultimos4: "0002" });
  expect(fallo.estadoPago).toBe("fallo");
  expect(fallo.estado).toBe("sin_apartar");

  const ok = await api.pagarCita(cita.id, { marca: "Visa", ultimos4: "4242" });
  expect(ok.estadoPago).toBe("pagado");
  expect(ok.estado).toBe("confirmada");

  // Ya no se ofrece esa hora a nadie más.
  const horas = await api.getDisponibilidad({ servicioId: "s2", barberoId: "b2", fecha: "2026-11-14" });
  expect(horas.map((h) => h.hora)).not.toContain("11:00");

  // Pagar otra vez no cobra dos veces.
  const pagosAntes = (await api.getComprobantes()).length;
  await api.pagarCita(cita.id, { marca: "Visa", ultimos4: "4242" });
  expect((await api.getComprobantes()).length).toBe(pagosAntes);
});

test("hora ocupada al confirmar", async () => {
  await expect(api.crearCita({ servicioId: "s2", barberoId: "b2", fecha: "2026-11-14", hora: "10:00" })).rejects.toMatchObject({ codigo: "HORA_OCUPADA" });
});

test("cambiar a una hora ocupada conserva la original; cancelar no reembolsa", async () => {
  await expect(api.cambiarCita(1042, { fecha: "2026-11-12", hora: "16:00" })).rejects.toMatchObject({ codigo: "HORA_OCUPADA" });
  expect((await api.getCita(1042)).hora).toBe("10:30");
  const cancelada = await api.cancelarCita(1042);
  expect(cancelada.estado).toBe("cancelada");
  expect(cancelada.estadoPago).toBe("pagado");
});

test("calificar: una vez por cita terminada y de 1 a 5", async () => {
  await expect(api.calificar(1042, { estrellas: 5 })).rejects.toMatchObject({ codigo: "NO_DISPONIBLE" });
  await expect(api.calificar(851, { estrellas: 6 })).rejects.toMatchObject({ codigo: "VALIDACION" });
  await api.calificar(851, { estrellas: 4, comentario: "Bien" });
  await expect(api.calificar(851, { estrellas: 5 })).rejects.toMatchObject({ codigo: "YA_CALIFICADA" });
});

test("el cliente no ve citas ajenas", async () => {
  await expect(api.getCita(1040)).rejects.toMatchObject({ codigo: "NO_ENCONTRADO" });
});

test("el barbero ve si está pagada, pero no importes ni fotos (D-03)", async () => {
  _fijarSesion({ cuentaId: "u-b1", rol: "barbero", refId: "b1" });
  const agenda = await api.getAgendaBarbero("2026-11-12");
  const luis = agenda.items.find((i) => i.id === 1042);
  expect(luis.estadoPago).toBe("pagado");
  expect(luis.precio).toBeUndefined();
  expect(luis.pago.monto).toBeUndefined();
});

test("no se puede desactivar al último superadmin activo", async () => {
  comoAdmin();
  await api.cambiarEstadoCuenta("u-a2", false);
  await expect(api.cambiarEstadoCuenta("u-a1", false)).rejects.toBeTruthy();
});

// ---------- Sucursales ----------
test("sucursales: cada una ofrece solo sus barberos", async () => {
  const sucursales = await api.getSucursales({ servicioId: "s3" }); // Corte con diseño: solo Marco (Centro)
  expect(sucursales.map((s) => s.nombre)).toEqual(["Centro", "Norte"]);
  expect(sucursales.find((s) => s.id === "su1").barberos).toBe(1);
  expect(sucursales.find((s) => s.id === "su2").barberos).toBe(0);
  const centro = await api.getBarberos({ sucursalId: "su1" });
  expect(centro.map((b) => b.id).sort()).toEqual(["b1", "b2"]);
  const norte = await api.getBarberos({ sucursalId: "su2" });
  expect(norte.map((b) => b.id).sort()).toEqual(["b3", "b5"]); // Pablo (b4) está inactivo
});

test("«Cualquiera» solo asigna barberos de la sucursal elegida", async () => {
  const horas = await api.getDisponibilidad({ servicioId: "s1", sucursalId: "su2", barberoId: "cualquiera", fecha: "2026-11-14" });
  expect(horas.length).toBeGreaterThan(0);
  horas.forEach((h) => h.barberos.forEach((id) => expect(["b3", "b5"]).toContain(id)));
  const cita = await api.crearCita({ servicioId: "s1", sucursalId: "su2", barberoId: "cualquiera", fecha: "2026-11-14", hora: horas[0].hora, claveIdem: "suc1" });
  expect(cita.sucursalId).toBe("su2");
  expect(["b3", "b5"]).toContain(cita.barberoId);
  expect(cita.sucursal.nombre).toBe("Norte");
});

test("no se agenda con un barbero de otra sucursal", async () => {
  await expect(api.crearCita({ servicioId: "s2", sucursalId: "su2", barberoId: "b2", fecha: "2026-11-14", hora: "11:00" })).rejects.toMatchObject({ codigo: "HORA_OCUPADA" });
  await expect(api.crearCita({ servicioId: "s2", barberoId: "cualquiera", fecha: "2026-11-14", hora: "11:00" })).rejects.toMatchObject({ codigo: "VALIDACION" });
});

test("las citas viejas quedan en la sucursal de su barbero", async () => {
  const cita = await api.getCita(1042); // Luis con Diego
  expect(cita.sucursal.nombre).toBe("Centro");
});

test("no se mueve a un barbero con citas próximas ni se cierra una sucursal ocupada", async () => {
  comoAdmin();
  const diego = (await api.getBarberosAdmin()).find((b) => b.id === "b1");
  await expect(api.guardarBarbero({ ...diego, sucursalId: "su2" })).rejects.toMatchObject({ campos: { sucursalId: expect.stringMatching(/citas? próximas? en Centro/) } });
  const norte = (await api.getSucursalesAdmin()).find((s) => s.id === "su2");
  await expect(api.guardarSucursal({ ...norte, activa: false })).rejects.toMatchObject({ codigo: "SUCURSAL_OCUPADA" });
  // Una sucursal nueva sin barberos ni citas sí se puede cerrar.
  const nueva = await api.guardarSucursal({ nombre: "Sur", direccion: "Calle 1", telefono: "662 000 0000" });
  await expect(api.guardarSucursal({ ...nueva, activa: false })).resolves.toMatchObject({ activa: false });
  await expect(api.guardarSucursal({ nombre: "centro", direccion: "x", telefono: "1" })).rejects.toMatchObject({ campos: { nombre: "Ya hay una sucursal con ese nombre." } });
});

test("desde Sucursales se ponen y quitan barberos", async () => {
  comoAdmin();
  // Pablo (inactivo, sin citas) se puede mover y quitar.
  await expect(api.asignarBarberoSucursal("b4", "su1")).resolves.toMatchObject({ sucursalId: "su1", sucursal: "Centro" });
  await expect(api.asignarBarberoSucursal("b4", null)).resolves.toMatchObject({ sucursalId: null });
  // Diego tiene citas próximas en Centro: no se quita.
  await expect(api.asignarBarberoSucursal("b1", null)).rejects.toMatchObject({ codigo: "NO_SE_PUEDE_MOVER", message: expect.stringMatching(/quitarlo de Centro/) });
  // Un barbero sin sucursal no aparece al agendar en ninguna.
  await api.asignarBarberoSucursal("b4", null);
  const todos = [...(await api.getBarberos({ sucursalId: "su1" })), ...(await api.getBarberos({ sucursalId: "su2" }))];
  expect(todos.map((b) => b.id)).not.toContain("b4");
});

test("al crear una sucursal se eligen sus barberos", async () => {
  comoAdmin();
  const sur = await api.guardarSucursal({ nombre: "Sur", direccion: "Calle 1", telefono: "662 000 0000", barberos: ["b4"] });
  expect((await api.getBarberosAdmin()).find((b) => b.id === "b4").sucursalId).toBe(sur.id);
  // Con un barbero que tiene citas próximas, no se crea nada.
  const antes = (await api.getSucursalesAdmin()).length;
  await expect(api.guardarSucursal({ nombre: "Oeste", direccion: "Calle 2", telefono: "662 111 1111", barberos: ["b1"] })).rejects.toMatchObject({ codigo: "NO_SE_PUEDE_MOVER" });
  expect((await api.getSucursalesAdmin()).length).toBe(antes);
});

test("el panel filtra por sucursal y los totales cuadran", async () => {
  comoAdmin();
  const todas = await api.getPagos({ periodo: "mes" });
  const centro = await api.getPagos({ periodo: "mes", sucursalId: "su1" });
  const norte = await api.getPagos({ periodo: "mes", sucursalId: "su2" });
  expect(centro.totalCobrado + norte.totalCobrado).toBe(todas.totalCobrado);
  const agenda = await api.getAgendaAdmin({ fecha: "2026-11-12", vista: "dia", sucursalId: "su2" });
  agenda.columnas.forEach((col) => expect(col.barbero.sucursalId).toBe("su2"));
});

test("foto: solo con autorización del cliente", async () => {
  await api.autorizarFoto("f902", false);
  await expect(api.subirFoto("f902", { uri: "x.jpg", tipo: "image/jpeg", bytes: 10 })).rejects.toMatchObject({ codigo: "SIN_AUTORIZACION" });
  await api.autorizarFoto("f902", true);
  await expect(api.subirFoto("f902", { uri: "x.jpg", tipo: "image/jpeg", bytes: 10 })).resolves.toBeTruthy();
});
