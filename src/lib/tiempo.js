// Fechas y horas siempre en America/Hermosillo (RN-13).
// Convención: una fecha es "YYYY-MM-DD", una hora es "HH:mm" y un instante es "YYYY-MM-DDTHH:mm",
// todos expresados en la hora local de la barbería.
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { ZONA_HORARIA, RELOJ_DEMO } from "../config";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

let relojFijo = RELOJ_DEMO;
// Solo para pruebas: permite fijar otro "ahora".
export function fijarReloj(iso) {
  relojFijo = iso;
}

export function ahora() {
  return relojFijo ? dayjs.tz(relojFijo, ZONA_HORARIA) : dayjs().tz(ZONA_HORARIA);
}
export const hoy = () => ahora().format("YYYY-MM-DD");
export const ahoraISO = () => ahora().format("YYYY-MM-DDTHH:mm");

export const fecha = (f) => dayjs.tz(f.length > 10 ? f : `${f}T00:00`, ZONA_HORARIA);
export const sumarDias = (f, n) => fecha(f).add(n, "day").format("YYYY-MM-DD");
export const diaSemana = (f) => fecha(f).day(); // 0 = domingo

export const aMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
export const deMin = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
export const sumarMin = (hhmm, n) => deMin(aMin(hhmm) + n);
export const horaDe = (instante) => instante.slice(11, 16);
export const fechaDe = (instante) => instante.slice(0, 10);

export const nombreDia = (f) => DIAS[diaSemana(f)];
export const diaCorto = (f) => DIAS_CORTOS[diaSemana(f)];
export const numDia = (f) => String(fecha(f).date());
export const mesCorto = (f) => MESES_CORTOS[fecha(f).month()];
const may = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** «Hoy» o «Sáb 14» */
export const etiquetaDia = (f) => (f === hoy() ? "Hoy" : `${diaCorto(f)} ${numDia(f)}`);
/** «12 nov» */
export const fechaCorta = (f) => `${numDia(f)} ${mesCorto(f)}`;
/** «22 OCT» */
export const fechaCortaMayus = (f) => fechaCorta(f).toUpperCase();
/** «Sábado 14 nov» */
export const fechaMedia = (f) => `${may(nombreDia(f))} ${numDia(f)} ${mesCorto(f)}`;
/** «sábado 14» */
export const diaYNumero = (f) => `${nombreDia(f)} ${numDia(f)}`;
/** «Sáb 14 nov» */
export const fechaCortaConDia = (f) => `${diaCorto(f)} ${numDia(f)} ${mesCorto(f)}`;
/** «22 de octubre» */
export const fechaLargaSinDia = (f) => `${numDia(f)} de ${MESES[fecha(f).month()]}`;
/** «Jueves 12 de noviembre de 2026» */
export const fechaLarga = (f) => `${may(nombreDia(f))} ${numDia(f)} de ${MESES[fecha(f).month()]} de ${fecha(f).year()}`;
/** «Mar 2026» */
export const mesAnio = (f) => `${may(MESES_CORTOS[fecha(f).month()])} ${fecha(f).year()}`;
/** «12/11/2026» */
export const fechaNumerica = (f) => fecha(f).format("DD/MM/YYYY");
export const deFechaNumerica = (txt) => {
  const d = dayjs(txt.trim(), "DD/MM/YYYY", true);
  return d.isValid() ? d.format("YYYY-MM-DD") : null;
};

/** «Hoy 09:12», «Ayer 18:40», «10 nov» */
export function relativo(instante) {
  const f = fechaDe(instante);
  if (f === hoy()) return `Hoy ${horaDe(instante)}`;
  if (f === sumarDias(hoy(), -1)) return `Ayer ${horaDe(instante)}`;
  return fechaCorta(f);
}
/** «Hoy · 10:20», «10 nov · 18:02» */
export function relativoConHora(instante) {
  const f = fechaDe(instante);
  return `${f === hoy() ? "Hoy" : fechaCorta(f)} · ${horaDe(instante)}`;
}

/** Saludo según la hora local. */
export function saludo() {
  const h = ahora().hour();
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
}

/** Lunes de la semana de la fecha dada. */
export function inicioSemana(f) {
  const d = diaSemana(f);
  return sumarDias(f, d === 0 ? -6 : 1 - d);
}

export function rangoFechas(desde, hasta) {
  const out = [];
  for (let f = desde; f <= hasta; f = sumarDias(f, 1)) out.push(f);
  return out;
}
