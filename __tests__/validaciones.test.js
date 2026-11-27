import { MSG, MSG_FOTO, validarBloqueo, validarCambioContrasena, validarFoto, validarRegistro, validarServicio, aNumero } from "../src/logic/validaciones";
import { validarTarjeta, resultadoCobro, estadoCitaTrasPago } from "../src/logic/pagos";

describe("registro (RF-M01)", () => {
  test("campos vacíos y contraseña corta", () => {
    expect(validarRegistro({ nombre: "", correo: "x", contrasena: "123" })).toEqual({ nombre: MSG.nombre, correo: MSG.correo, contrasena: MSG.contrasena });
  });
  test("correo repetido", () => {
    const e = validarRegistro({ nombre: "Luis", correo: "LUIS@x.mx ", contrasena: "12345678" }, (c) => c === "luis@x.mx");
    expect(e).toEqual({ correo: "Ya hay una cuenta con este correo." });
  });
  test("datos válidos no tienen errores", () => {
    expect(validarRegistro({ nombre: "Luis", correo: "luis@x.mx", contrasena: "12345678" }, () => false)).toEqual({});
  });
});

describe("servicios (RF-W04)", () => {
  test("duración debe ser mayor a 0", () => {
    expect(validarServicio({ nombre: "Corte", duracion: "0", precio: "100" }).duracion).toBe("Pon más de 0 minutos.");
    expect(validarServicio({ nombre: "Corte", duracion: "-5", precio: "100" }).duracion).toBe("Pon más de 0 minutos.");
  });
  test("precio no puede ser negativo", () => {
    expect(validarServicio({ nombre: "Corte", duracion: "30", precio: "-1" }).precio).toBe(MSG.precio);
  });
  test("acepta precios con $ y comas", () => {
    expect(aNumero("$1,220")).toBe(1220);
    expect(validarServicio({ nombre: "Corte", duracion: "30", precio: "$220" })).toEqual({});
  });
});

test("bloqueo: la hora final debe ser después de la inicial", () => {
  expect(validarBloqueo({ fecha: "2026-11-13", desde: "18:00", hasta: "16:00" }).hasta).toBe(MSG.rango);
  expect(validarBloqueo({ fecha: "2026-11-13", desde: "16:00", hasta: "18:00" })).toEqual({});
});

test("cambiar contraseña: deben coincidir", () => {
  expect(validarCambioContrasena({ actual: "demo1234", nueva: "nueva1234", repetir: "otra1234" }).repetir).toBe(MSG.contrasenasDistintas);
});

test("foto de ficha: JPEG o PNG de hasta 5 MiB", () => {
  expect(validarFoto({ tipo: "image/jpeg", bytes: 1024 })).toBeNull();
  expect(validarFoto({ tipo: "image/png", bytes: 5 * 1024 * 1024 })).toBeNull();
  expect(validarFoto({ tipo: "image/gif", bytes: 1024 })).toBe(MSG_FOTO);
  expect(validarFoto({ tipo: "image/png", bytes: 5 * 1024 * 1024 + 1 })).toBe(MSG_FOTO);
});

describe("pago de prueba (RF-C05)", () => {
  test("4242 se aprueba y 0002 se rechaza", () => {
    const ok = validarTarjeta({ numero: "4242 4242 4242 4242", vence: "12/28", cvc: "123" });
    expect(ok).toMatchObject({ ok: true, marca: "Visa", ultimos4: "4242" });
    expect(resultadoCobro(ok.ultimos4)).toBe("pagado");
    const no = validarTarjeta({ numero: "4000000000000002", vence: "12/28", cvc: "123" });
    expect(resultadoCobro(no.ultimos4)).toBe("fallo");
  });
  test("tarjetas que no son de prueba o datos incompletos", () => {
    expect(validarTarjeta({ numero: "1234 5678 9012 3456", vence: "12/28", cvc: "123" }).ok).toBe(false);
    expect(validarTarjeta({ numero: "4242424242424242", vence: "13/28", cvc: "123" }).ok).toBe(false);
    expect(validarTarjeta({ numero: "4242424242424242", vence: "12/28", cvc: "1" }).ok).toBe(false);
  });
  test("estado de la cita según el pago (RN-05)", () => {
    expect(estadoCitaTrasPago("pagado")).toBe("confirmada");
    expect(estadoCitaTrasPago("en_proceso")).toBe("por_confirmar");
    expect(estadoCitaTrasPago("fallo")).toBe("sin_apartar");
  });
});
