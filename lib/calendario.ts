import { negocio } from "./negocio";

/** Culiacán está todo el año en UTC−7: no hay horario de verano en Sinaloa. */
const DESFASE_HORAS = 7;

function utc(dia: string, hora: string, minutosExtra = 0) {
  const [a, m, d] = dia.split("-").map(Number);
  const [h, min] = hora.split(":").map(Number);
  const t = new Date(Date.UTC(a, m - 1, d, h + DESFASE_HORAS, min + minutosExtra));
  return t
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

const escapar = (t: string) => t.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");

/** Un evento .ics que abren Google Calendar, Apple y Outlook, con aviso un día antes. */
export function archivoDeCalendario({
  dia,
  hora,
  minutos,
  titulo,
  descripcion,
}: {
  dia: string;
  hora: string;
  minutos: number;
  titulo: string;
  descripcion: string;
}) {
  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${negocio.nombre}//Recorridos//ES`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:recorrido-${dia}-${hora.replace(":", "")}@quinta-tamarindo`,
    `DTSTAMP:${new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "")}`,
    `DTSTART:${utc(dia, hora)}`,
    `DTEND:${utc(dia, hora, minutos)}`,
    `SUMMARY:${escapar(titulo)}`,
    `DESCRIPTION:${escapar(descripcion)}`,
    `LOCATION:${escapar(negocio.direccion)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapar(titulo)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lineas.join("\r\n") + "\r\n";
}

export function descargarCalendario(nombreArchivo: string, contenido: string) {
  const url = URL.createObjectURL(new Blob([contenido], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const enlaceComoLlegar = () =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${negocio.nombre}, ${negocio.direccion}`)}`;
