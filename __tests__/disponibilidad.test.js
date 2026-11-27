import { chocan, horasLibres, horasLibresVarios, sigueLibre, citasQueChocan, barberoPuede } from "../src/logic/disponibilidad";

const SEMANA = {
  1: { abre: true, entra: "09:00", sale: "19:00", descanso: ["14:00", "15:00"] },
  4: { abre: true, entra: "09:00", sale: "19:00", descanso: ["14:00", "15:00"] },
  6: { abre: true, entra: "09:00", sale: "15:00", descanso: null },
  0: { abre: false },
};
// 2026-11-12 es jueves, 2026-11-14 sábado, 2026-11-15 domingo.
const base = { barberoId: "b1", horario: SEMANA, bloqueos: [], citas: [], paso: 30 };

describe("intervalos [inicio, fin)", () => {
  test("se cruzan si A.inicio < B.fin y B.inicio < A.fin", () => {
    expect(chocan(600, 645, 630, 660)).toBe(true);
    expect(chocan(600, 645, 645, 690)).toBe(false); // contiguas se permiten (RN-02)
  });
});

describe("horasLibres (RN-03)", () => {
  test("todo el servicio debe caber antes del cierre", () => {
    const h = horasLibres({ ...base, fecha: "2026-11-14", duracion: 45 });
    expect(h[0]).toBe("09:00");
    expect(h).toContain("14:00"); // 14:00 + 45 = 14:45 <= 15:00
    expect(h).not.toContain("14:30"); // terminaría 15:15
  });

  test("no ofrece horas que chocan con el descanso", () => {
    const h = horasLibres({ ...base, fecha: "2026-11-12", duracion: 75 });
    expect(h).toContain("12:30"); // termina 13:45
    expect(h).not.toContain("13:00"); // terminaría 14:15, choca con la comida
    expect(h).not.toContain("14:00");
    expect(h).toContain("15:00");
  });

  test("no ofrece horas ocupadas por otra cita, pero sí las contiguas", () => {
    const citas = [{ id: 1, barberoId: "b1", fecha: "2026-11-12", hora: "10:00", duracion: 60, estado: "confirmada" }];
    const h = horasLibres({ ...base, citas, fecha: "2026-11-12", duracion: 30 });
    expect(h).not.toContain("10:00");
    expect(h).not.toContain("10:30");
    expect(h).toContain("09:30"); // termina justo a las 10:00
    expect(h).toContain("11:00");
  });

  test("una cita cancelada o sin apartar libera el horario", () => {
    const citas = [
      { id: 1, barberoId: "b1", fecha: "2026-11-12", hora: "10:00", duracion: 30, estado: "cancelada" },
      { id: 2, barberoId: "b1", fecha: "2026-11-12", hora: "11:00", duracion: 30, estado: "sin_apartar" },
    ];
    const h = horasLibres({ ...base, citas, fecha: "2026-11-12", duracion: 30 });
    expect(h).toContain("10:00");
    expect(h).toContain("11:00");
  });

  test("respeta los bloqueos del barbero", () => {
    const bloqueos = [{ barberoId: "b1", fecha: "2026-11-12", desde: "16:00", hasta: "18:00" }];
    const h = horasLibres({ ...base, bloqueos, fecha: "2026-11-12", duracion: 30 });
    expect(h).not.toContain("16:00");
    expect(h).not.toContain("17:30");
    expect(h).toContain("18:00");
  });

  test("domingo cerrado no tiene horas", () => {
    expect(horasLibres({ ...base, fecha: "2026-11-15", duracion: 30 })).toEqual([]);
  });

  test("hoy solo ofrece horas futuras", () => {
    const h = horasLibres({ ...base, fecha: "2026-11-12", duracion: 30, ahora: { fecha: "2026-11-12", hora: "10:24" } });
    expect(h[0]).toBe("10:30");
  });

  test("al cambiar una cita se excluye a sí misma", () => {
    const citas = [{ id: 7, barberoId: "b1", fecha: "2026-11-12", hora: "10:00", duracion: 30, estado: "confirmada" }];
    expect(sigueLibre({ ...base, citas, fecha: "2026-11-12", hora: "10:00", duracion: 30 })).toBe(false);
    expect(sigueLibre({ ...base, citas, fecha: "2026-11-12", hora: "10:00", duracion: 30, excluirCitaId: 7 })).toBe(true);
  });
});

describe("«Cualquiera»", () => {
  test("une las horas libres de varios barberos", () => {
    const citas = [{ id: 1, barberoId: "b1", fecha: "2026-11-12", hora: "09:00", duracion: 30, estado: "confirmada" }];
    const r = horasLibresVarios({ barberos: [{ id: "b1" }, { id: "b2" }], horarios: { b1: SEMANA, b2: SEMANA }, citas, bloqueos: [], fecha: "2026-11-12", duracion: 30, paso: 30 });
    expect(r.find((x) => x.hora === "09:00").barberos).toEqual(["b2"]);
    expect(r.find((x) => x.hora === "09:30").barberos).toEqual(["b1", "b2"]);
  });

  test("solo barberos activos con la especialidad del servicio", () => {
    const servicio = { activo: true, especialidad: "barba" };
    expect(barberoPuede({ activo: true, especialidades: ["cortes", "barba"] }, servicio)).toBe(true);
    expect(barberoPuede({ activo: true, especialidades: ["cortes"] }, servicio)).toBe(false);
    expect(barberoPuede({ activo: false, especialidades: ["barba"] }, servicio)).toBe(false);
  });
});

test("citasQueChocan detecta las citas que un bloqueo deja por revisar", () => {
  const citas = [
    { id: 1, barberoId: "b1", fecha: "2026-11-13", hora: "16:00", duracion: 45, estado: "confirmada" },
    { id: 2, barberoId: "b1", fecha: "2026-11-13", hora: "18:00", duracion: 30, estado: "confirmada" },
    { id: 3, barberoId: "b1", fecha: "2026-11-13", hora: "17:00", duracion: 30, estado: "cancelada" },
  ];
  expect(citasQueChocan({ barberoId: "b1", fecha: "2026-11-13", desde: "16:00", hasta: "18:00", citas }).map((c) => c.id)).toEqual([1]);
});
