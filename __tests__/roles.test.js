import { redireccionPara, inicioDe } from "../src/logic/roles";

describe("protección por rol (RF-C02, RF-M02)", () => {
  test("cada rol tiene su inicio", () => {
    expect(inicioDe("cliente")).toBe("/inicio");
    expect(inicioDe("barbero")).toBe("/barbero/agenda");
    expect(inicioDe("superadmin")).toBe("/admin/inicio");
  });

  test("sin sesión solo se ven las pantallas públicas", () => {
    expect(redireccionPara(null, "/")).toBeNull();
    expect(redireccionPara(null, "/registro")).toBeNull();
    expect(redireccionPara(null, "/olvide")).toBeNull();
    expect(redireccionPara(null, "/inicio")).toBe("/");
    expect(redireccionPara(null, "/barbero/agenda")).toBe("/");
    expect(redireccionPara(null, "/admin")).toBeNull();
    expect(redireccionPara(null, "/admin/pagos")).toBe("/admin");
  });

  test("el cliente no entra a /barbero ni a /admin", () => {
    expect(redireccionPara("cliente", "/citas")).toBeNull();
    expect(redireccionPara("cliente", "/barbero/agenda")).toBe("/inicio");
    expect(redireccionPara("cliente", "/admin/inicio")).toBe("/admin/sin-acceso");
  });

  test("el barbero no entra a /admin ni a pantallas del cliente", () => {
    expect(redireccionPara("barbero", "/barbero/panel")).toBeNull();
    expect(redireccionPara("barbero", "/contrasena")).toBeNull();
    expect(redireccionPara("barbero", "/citas")).toBe("/barbero/agenda");
    expect(redireccionPara("barbero", "/admin/agenda")).toBe("/admin/sin-acceso");
  });

  test("el superadmin solo usa /admin", () => {
    expect(redireccionPara("superadmin", "/admin/agenda")).toBeNull();
    expect(redireccionPara("superadmin", "/admin")).toBe("/admin/inicio");
    expect(redireccionPara("superadmin", "/inicio")).toBe("/admin/inicio");
    expect(redireccionPara("superadmin", "/barbero/agenda")).toBe("/admin/inicio");
  });

  test("con sesión, Entrar manda al inicio del rol", () => {
    expect(redireccionPara("cliente", "/")).toBe("/inicio");
    expect(redireccionPara("barbero", "/")).toBe("/barbero/agenda");
  });
});
