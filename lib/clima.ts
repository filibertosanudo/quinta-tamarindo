import { aFecha, diaDelAnio } from "./fechas";

/**
 * El sol y el calor de Culiacán para una fecha: a qué hora se mete el sol (para
 * la ceremonia y las fotos) y qué tan caluroso está a las nueve de la noche
 * (para decidir entre el jardín y el salón con clima).
 */

const CULIACAN = { latitud: 24.8, longitud: -107.39, husoHorario: -7 };
const rad = (g: number) => (g * Math.PI) / 180;
const grad = (r: number) => (r * 180) / Math.PI;

/** Minutos desde medianoche, hora de Culiacán, en que se mete el sol. */
export function puestaDeSol(fecha: string): number {
  const n = diaDelAnio(fecha);
  const declinacion = rad(23.44 * Math.sin(rad((360 / 365) * (284 + n))));
  const b = rad((360 / 365) * (n - 81));
  const ecuacionTiempo = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const lat = rad(CULIACAN.latitud);
  // -0.833°: el borde de arriba del sol, con la refracción del aire.
  const cosH =
    (Math.sin(rad(-0.833)) - Math.sin(lat) * Math.sin(declinacion)) / (Math.cos(lat) * Math.cos(declinacion));
  const h = grad(Math.acos(cosH));
  const mediodia = 720 - 4 * (CULIACAN.longitud - 15 * CULIACAN.husoHorario) - ecuacionTiempo;
  return Math.round(mediodia + 4 * h);
}

/** "7:24 p. m." */
export function horaReloj(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, "0")}\u00a0${h < 12 ? "a.\u00a0m." : "p.\u00a0m."}`;
}

/**
 * Temperatura típica a las nueve de la noche en Culiacán, por mes, en °C.
 * Aproximada a partir de los promedios del clima de la ciudad.
 */
export const NOCHE_POR_MES = [19, 20, 22, 24, 27, 30, 31, 30, 30, 28, 24, 20] as const;

/** A partir de esta temperatura a las 9 de la noche, el jardín ya se siente pesado. */
export const CALOR = 28;

export function nocheTipica(fecha: string): number {
  return NOCHE_POR_MES[aFecha(fecha).getUTCMonth()];
}

/** La hora de la ceremonia que deja las fotos con la luz de la tarde: unos 45 minutos antes de que se meta el sol. */
export function horaDeCeremonia(fecha: string): number {
  return Math.round((puestaDeSol(fecha) - 45) / 15) * 15;
}
