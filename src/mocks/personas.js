// Datos de prueba: clientes y cuentas de acceso.
// Las contraseñas de prueba se guardan en claro SOLO porque es una simulación de front-end;
// el backend real guardará un hash con sal (RNF-03).

export const CONTRASENA_DEMO = "demo1234";

// Los primeros clientes son los que aparecen en el mockup; el resto se genera para tener 128.
const fijos = [
  { id: "c1", nombre: "Luis Ramírez", correo: "luis.ramirez@example.com", telefono: "(662) 555-0142", desde: "2026-03-19", activo: true },
  { id: "c2", nombre: "Jorge Peña", correo: "jorge.pena@example.com", telefono: "(662) 555-0177", desde: "2026-04-02", activo: true },
  { id: "c3", nombre: "Andrés Molina", correo: "andres.m@example.com", telefono: "(662) 555-0108", desde: "2026-05-11", activo: true },
  { id: "c4", nombre: "Carlos Vega", correo: "carlos.vega@example.com", telefono: "(662) 555-0123", desde: "2026-09-30", activo: true },
  { id: "c5", nombre: "Hugo Lara", correo: "hugo.lara@example.com", telefono: "(662) 555-0190", desde: "2026-09-01", activo: false },
  { id: "c6", nombre: "Raúl Castro", correo: "raul.castro@example.com", telefono: "(662) 555-0131", desde: "2026-06-14", activo: true },
  { id: "c7", nombre: "Emilio Ortiz", correo: "emilio.ortiz@example.com", telefono: "(662) 555-0155", desde: "2026-07-03", activo: true },
  { id: "c8", nombre: "Daniel Soto", correo: "daniel.soto@example.com", telefono: "(662) 555-0166", desde: "2026-08-20", activo: true },
  { id: "c9", nombre: "Martín León", correo: "martin.leon@example.com", telefono: "(662) 555-0119", desde: "2026-08-08", activo: true },
  { id: "c10", nombre: "Tomás Ibarra", correo: "tomas.ibarra@example.com", telefono: "(662) 555-0184", desde: "2026-10-01", activo: true },
  { id: "c11", nombre: "Óscar Gil", correo: "oscar.gil@example.com", telefono: "(662) 555-0172", desde: "2026-10-17", activo: true },
];

const NOMBRES = ["Alejandro", "Bruno", "César", "David", "Eduardo", "Fernando", "Gabriel", "Héctor", "Ignacio", "Javier", "Kevin", "Leonardo", "Manuel", "Néstor", "Omar", "Pedro", "Ricardo", "Sergio", "Ulises", "Víctor"];
const APELLIDOS = ["Acosta", "Beltrán", "Cárdenas", "Durán", "Escobar", "Figueroa", "Galindo", "Herrera", "Islas", "Juárez", "Lozano", "Medina", "Navarro", "Orozco", "Quintero", "Robles", "Serrano", "Valdez"];
const sinAcentos = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const generados = Array.from({ length: 117 }, (_, i) => {
  const n = NOMBRES[i % NOMBRES.length];
  const a = APELLIDOS[(i * 7) % APELLIDOS.length];
  const mes = String(3 + (i % 8)).padStart(2, "0");
  return {
    id: `c${12 + i}`,
    nombre: `${n} ${a}`,
    correo: `${sinAcentos(n)}.${sinAcentos(a)}${i}@example.com`,
    telefono: `(662) 555-${String(200 + i).padStart(4, "0")}`,
    desde: `2026-${mes}-${String(1 + (i % 27)).padStart(2, "0")}`,
    activo: i % 23 !== 5,
  };
});

export const clientes = [...fijos, ...generados];

// Cuentas para entrar. `alias` permite usar las cuentas de prueba del README.
export const cuentas = [
  { id: "u-c1", rol: "cliente", correo: "luis.ramirez@example.com", alias: "cliente@demo.mx", contrasena: CONTRASENA_DEMO, refId: "c1", activo: true },
  { id: "u-b1", rol: "barbero", correo: "diego@barberia.mx", alias: "barbero@demo.mx", contrasena: CONTRASENA_DEMO, refId: "b1", activo: true },
  { id: "u-b2", rol: "barbero", correo: "marco@barberia.mx", contrasena: CONTRASENA_DEMO, refId: "b2", activo: true },
  { id: "u-b3", rol: "barbero", correo: "ivan@barberia.mx", contrasena: CONTRASENA_DEMO, refId: "b3", activo: true },
  { id: "u-b5", rol: "barbero", correo: "rafael@barberia.mx", contrasena: CONTRASENA_DEMO, refId: "b5", activo: true },
  { id: "u-b4", rol: "barbero", correo: "pablo@barberia.mx", contrasena: CONTRASENA_DEMO, refId: "b4", activo: false },
  { id: "u-a1", rol: "superadmin", correo: "ana.paredes@barberia.mx", alias: "admin@demo.mx", contrasena: CONTRASENA_DEMO, nombre: "Ana Paredes", ultimoAcceso: "2026-11-12T10:20", activo: true },
  { id: "u-a2", rol: "superadmin", correo: "roberto@barberia.mx", contrasena: CONTRASENA_DEMO, nombre: "Roberto Díaz", ultimoAcceso: "2026-11-10T18:02", activo: true },
  // Los demás clientes pueden entrar con su correo y la contraseña de prueba.
  ...clientes.slice(1).map((c) => ({ id: `u-${c.id}`, rol: "cliente", correo: c.correo, contrasena: CONTRASENA_DEMO, refId: c.id, activo: c.activo })),
];
