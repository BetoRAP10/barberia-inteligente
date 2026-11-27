// Datos de prueba: sucursales, catálogo, barberos, horarios, bloqueos e información de la barbería.

// Cada sucursal tiene su dirección, teléfono y horario de atención. El catálogo y los precios son
// los mismos en todas; lo que cambia es qué barberos atienden en cada una.
// horarioTexto es informativo (una línea por renglón); la disponibilidad real sale del horario de cada barbero.
const HORARIO_TEXTO = "Lun a Vie · 9:00 a 19:00\nSábado · 9:00 a 15:00\nDomingo cerrado";
export const sucursales = [
  { id: "su1", nombre: "Centro", direccion: "[Dirección de la sucursal Centro]", telefono: "[Teléfono Centro]", ubicacion: "[Enlace o coordenadas de Centro]", horarioTexto: HORARIO_TEXTO, activa: true, orden: 1 },
  { id: "su2", nombre: "Norte", direccion: "[Dirección de la sucursal Norte]", telefono: "[Teléfono Norte]", ubicacion: "[Enlace o coordenadas de Norte]", horarioTexto: HORARIO_TEXTO, activa: true, orden: 2 },
];

// especialidad: qué tipo de trabajo exige el servicio (los barberos declaran sus especialidades).
// ordenApp: orden en que la app móvil muestra los servicios de cada categoría.
export const servicios = [
  { id: "s1", nombre: "Corte clásico", categoria: "cortes", especialidad: "cortes", duracion: 30, precio: 180, icono: "tijeras", descripcion: "Máquina, tijera y navaja en nuca.", resumen: "máquina, tijera y navaja en nuca", activo: true, ordenApp: 1 },
  { id: "s2", nombre: "Corte fade", categoria: "cortes", especialidad: "cortes", duracion: 45, precio: 220, icono: "maquina", descripcion: "Degradado con máquina y tijera arriba.", resumen: "degradado y tijera arriba", activo: true, ordenApp: 2 },
  { id: "s4", nombre: "Corte infantil", categoria: "cortes", especialidad: "cortes", duracion: 30, precio: 150, icono: "peine", descripcion: "Para menores de 12 años.", resumen: "menores de 12 años", activo: true, ordenApp: 4 },
  { id: "s3", nombre: "Corte con diseño", categoria: "cortes", especialidad: "diseno", duracion: 60, precio: 260, icono: "navaja", descripcion: "Fade con líneas o figuras a navaja.", resumen: "líneas o figuras a navaja", activo: true, ordenApp: 3 },
  { id: "s5", nombre: "Arreglo de barba", categoria: "barba", especialidad: "barba", duracion: 30, precio: 150, icono: "bigote", descripcion: "Perfilado con navaja y toalla caliente.", resumen: "perfilado con navaja y toalla caliente", activo: true, ordenApp: 1 },
  { id: "s6", nombre: "Afeitado con toalla", categoria: "barba", especialidad: "afeitado", duracion: 40, precio: 200, icono: "toalla", descripcion: "Afeitado clásico con toalla caliente y navaja.", resumen: "afeitado clásico con navaja", activo: true, ordenApp: 2 },
  { id: "s7", nombre: "Corte + barba", categoria: "paquetes", especialidad: "paquetes", duracion: 75, precio: 330, icono: "brocha", descripcion: "Corte a elegir y arreglo de barba.", resumen: "corte a elegir y arreglo de barba", activo: true, ordenApp: 1 },
  { id: "s8", nombre: "Barba express", categoria: "barba", especialidad: "barba", duracion: 20, precio: 110, icono: "navaja", descripcion: "Contorno rápido a máquina, sin toalla.", resumen: "contorno rápido a máquina", activo: true, ordenApp: 3 },
  { id: "s9", nombre: "Corte + afeitado", categoria: "paquetes", especialidad: "paquetes", duracion: 80, precio: 380, icono: "toalla", descripcion: "Corte a elegir y afeitado con toalla caliente.", resumen: "corte a elegir y afeitado con toalla", activo: true, ordenApp: 2 },
  { id: "s10", nombre: "Papá e hijo", categoria: "paquetes", especialidad: "paquetes", duracion: 60, precio: 330, icono: "clientes", descripcion: "Corte de adulto y corte infantil, uno tras otro.", resumen: "corte de adulto y corte infantil", activo: true, ordenApp: 3 },
];

export const CATEGORIAS = [
  { id: "cortes", nombre: "Cortes", icono: "tijeras" },
  { id: "barba", nombre: "Barba", icono: "bigote" },
  { id: "paquetes", nombre: "Paquetes", icono: "brocha" },
];

export const ESPECIALIDADES = [
  { id: "cortes", nombre: "Cortes" },
  { id: "barba", nombre: "Barba" },
  { id: "diseno", nombre: "Diseño" },
  { id: "afeitado", nombre: "Afeitado" },
  { id: "paquetes", nombre: "Paquetes" },
];

export const barberos = [
  { id: "b1", nombre: "Diego Salas", corto: "Diego", correo: "diego@barberia.mx", telefono: "(662) 555-0101", presentacion: "Especialista en fades y barba.", especialidades: ["cortes", "barba", "paquetes"], sucursalId: "su1", activo: true },
  { id: "b2", nombre: "Marco Ruiz", corto: "Marco", correo: "marco@barberia.mx", telefono: "(662) 555-0102", presentacion: "Cortes clásicos y diseños a navaja.", especialidades: ["cortes", "diseno"], sucursalId: "su1", activo: true },
  { id: "b3", nombre: "Iván Torres", corto: "Iván", correo: "ivan@barberia.mx", telefono: "(662) 555-0103", presentacion: "Afeitado clásico con toalla caliente.", especialidades: ["cortes", "afeitado"], sucursalId: "su2", activo: true },
  { id: "b5", nombre: "Rafael Mora", corto: "Rafael", correo: "rafael@barberia.mx", telefono: "(662) 555-0105", presentacion: "Barba, paquetes y cortes de todos los días.", especialidades: ["cortes", "barba", "paquetes"], sucursalId: "su2", activo: true },
  { id: "b4", nombre: "Pablo Ríos", corto: "Pablo", correo: "pablo@barberia.mx", telefono: "(662) 555-0104", presentacion: "", especialidades: ["cortes"], sucursalId: "su2", activo: false },
];

// Horario semanal (0 = domingo). Igual para todos los barberos al inicio; el superadmin lo cambia por barbero.
const SEMANA = {
  1: { abre: true, entra: "09:00", sale: "19:00", descanso: ["14:00", "15:00"] },
  2: { abre: true, entra: "09:00", sale: "19:00", descanso: ["14:00", "15:00"] },
  3: { abre: true, entra: "09:00", sale: "19:00", descanso: ["14:00", "15:00"] },
  4: { abre: true, entra: "09:00", sale: "19:00", descanso: ["14:00", "15:00"] },
  5: { abre: true, entra: "09:00", sale: "19:00", descanso: ["14:00", "15:00"] },
  6: { abre: true, entra: "09:00", sale: "15:00", descanso: null },
  0: { abre: false, entra: null, sale: null, descanso: null },
};
export const horarios = Object.fromEntries(barberos.map((b) => [b.id, JSON.parse(JSON.stringify(SEMANA))]));

export const bloqueos = [
  { id: "bl1", barberoId: "b1", fecha: "2026-11-13", desde: "16:00", hasta: "18:00", motivo: "Cita médica" },
  { id: "bl2", barberoId: "b1", fecha: "2026-11-16", desde: "09:00", hasta: "19:00", motivo: "Día personal", todoElDia: true },
  { id: "bl3", barberoId: "b1", fecha: "2026-11-21", desde: "09:00", hasta: "11:00", motivo: "Trámite" },
];

// Información general (la de cada local está en `sucursales`).
export const barberia = {
  quienesSomos: "Barbería de barrio desde 2015. Cortes clásicos, fades y afeitado con toalla caliente.",
  correo: "[Correo de contacto]",
};
