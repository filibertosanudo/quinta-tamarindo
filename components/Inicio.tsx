"use client";

import { useState } from "react";
import { CALOR, horaDeCeremonia, horaReloj, nocheTipica, puestaDeSol } from "@/lib/clima";
import {
  diaDeLaSemana,
  diasDelMes,
  fechaLarga,
  inicioDeMes,
  nombreMes,
  sumarDias,
  sumarMeses,
} from "@/lib/fechas";
import { TIPOS } from "@/lib/quinta";
import { primerSabadoLibre, useEvento } from "./Evento";

/** La guirnalda de focos que cuelga sobre el inicio; se enciende una sola vez al cargar. */
export function Guirnalda() {
  const focos = Array.from({ length: 15 }, (_, i) => {
    const t = (i + 0.5) / 15;
    const x = t * 1200;
    // Dos tramos colgando entre tres postes.
    const tramo = (t * 2) % 1;
    const y = 18 + Math.sin(tramo * Math.PI) * 46;
    return { x, y, retraso: 0.15 + i * 0.07 };
  });
  return (
    <svg
      viewBox="0 0 1200 110"
      preserveAspectRatio="xMidYMin slice"
      className="pointer-events-none absolute inset-x-0 top-0 h-24 w-full sm:h-28"
      aria-hidden
    >
      <defs>
        <radialGradient id="brillo">
          <stop offset="0" stopColor="#ffd36e" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd36e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 18 Q150 110 300 18 T600 18 T900 18 T1200 18" fill="none" stroke="#2c5244" strokeWidth="2" />
      {focos.map((f) => (
        <g key={f.x} className="foco" style={{ animationDelay: `${f.retraso}s` }}>
          <circle cx={f.x} cy={f.y + 10} r="22" fill="url(#brillo)" />
          <line x1={f.x} y1={f.y - 2} x2={f.x} y2={f.y + 4} stroke="#2c5244" strokeWidth="2" />
          <circle cx={f.x} cy={f.y + 10} r="5.5" fill="#ffd36e" />
        </g>
      ))}
    </svg>
  );
}

const SEMANA = [
  ["D", "domingo"],
  ["L", "lunes"],
  ["M", "martes"],
  ["M", "miércoles"],
  ["J", "jueves"],
  ["V", "viernes"],
  ["S", "sábado"],
] as const;

function Calendario() {
  const { hoy, fecha, fechas, miEspera, elegirFecha } = useEvento();
  const [mesPropio, setMes] = useState<string | null>(null);
  const mes = mesPropio ?? (fecha ? inicioDeMes(fecha) : hoy ? inicioDeMes(hoy) : null);

  if (!hoy || !mes || !fechas) {
    return (
      <div
        className="h-[25rem] animate-pulse rounded-3xl bg-noche-2/60 motion-reduce:animate-none"
        aria-hidden
      />
    );
  }

  const primerMes = inicioDeMes(hoy);
  const ultimoMes = sumarMeses(hoy, 12);
  const vacios = diaDeLaSemana(mes);
  const dias = Array.from({ length: diasDelMes(mes) }, (_, i) => sumarDias(mes, i));
  const semanas: (string | null)[][] = [];
  const celdas = [...Array<null>(vacios).fill(null), ...dias];
  while (celdas.length % 7) celdas.push(null);
  for (let i = 0; i < celdas.length; i += 7) semanas.push(celdas.slice(i, i + 7));

  const sabadosLibres = dias.filter((d) => diaDeLaSemana(d) === 6 && d > hoy && !fechas.has(d)).length;
  const titulo = `${nombreMes(mes)} ${mes.slice(0, 4)}`;

  return (
    <div className="rounded-3xl bg-noche-2/70 p-4 ring-1 ring-noche-3 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMes(sumarMeses(mes, -1))}
          disabled={mes <= primerMes}
          className="grid size-11 place-items-center rounded-full text-2xl hover:bg-noche-3 disabled:opacity-25"
          aria-label="Mes anterior"
        >
          ‹
        </button>
        <h2 className="font-titulo text-2xl first-letter:uppercase" aria-live="polite">
          {titulo}
        </h2>
        <button
          type="button"
          onClick={() => setMes(sumarMeses(mes, 1))}
          disabled={mes >= ultimoMes}
          className="grid size-11 place-items-center rounded-full text-2xl hover:bg-noche-3 disabled:opacity-25"
          aria-label="Mes siguiente"
        >
          ›
        </button>
      </div>
      <p className="mt-1 text-center text-[15px] text-papel/75">
        {sabadosLibres === 0
          ? "Ya no quedan sábados libres este mes."
          : sabadosLibres === 1
            ? "Queda un sábado libre."
            : `Quedan ${sabadosLibres} sábados libres.`}
      </p>

      <table className="mt-4 w-full table-fixed border-separate border-spacing-1">
        <caption className="sr-only">Fechas de {titulo}</caption>
        <thead>
          <tr>
            {SEMANA.map(([letra, nombre]) => (
              <th key={nombre} scope="col" className="pb-1 text-[13px] font-medium text-papel/60">
                <abbr title={nombre} className="no-underline">
                  {letra}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanas.map((semana, i) => (
            <tr key={i}>
              {semana.map((dia, j) =>
                dia ? (
                  <td key={dia} className="p-0">
                    <Dia
                      dia={dia}
                      hoy={hoy}
                      estado={fechas.get(dia)?.estado ?? "libre"}
                      mia={miEspera?.cotizacion.fecha === dia}
                      elegido={dia === fecha}
                      alElegir={() => elegirFecha(dia)}
                    />
                  </td>
                ) : (
                  <td key={`v${i}${j}`} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] text-papel/75">
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-foco shadow-[0_0_8px_#ffd36e]" aria-hidden />
          Encendida: libre
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-full border border-dashed border-foco/70" aria-hidden />
          En espera
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-noche-3" aria-hidden />
          Apagada: ya hay evento
        </li>
      </ul>
    </div>
  );
}

function Dia({
  dia,
  hoy,
  estado,
  mia,
  elegido,
  alElegir,
}: {
  dia: string;
  hoy: string;
  estado: "libre" | "espera" | "ocupada";
  mia: boolean;
  elegido: boolean;
  alElegir: () => void;
}) {
  const pasado = dia <= hoy;
  const numero = Number(dia.slice(8));
  const sabado = diaDeLaSemana(dia) === 6;
  const descripcion = pasado
    ? "ya pasó"
    : mia
      ? "en espera para ti"
      : estado === "libre"
        ? "libre"
        : estado === "espera"
          ? "en espera"
          : "ya hay evento";

  let estilo: string;
  if (pasado) estilo = "text-papel/20";
  else if (elegido && (mia || estado === "libre"))
    estilo = "bg-foco text-noche font-semibold shadow-[0_0_18px_#ffd36e99]";
  // Elegida pero no disponible: se marca sin encenderla.
  else if (elegido && estado === "espera")
    estilo = "border-2 border-dashed border-foco bg-noche-3 text-foco font-semibold";
  else if (elegido) estilo = "bg-noche-3 text-papel font-semibold ring-2 ring-papel/70";
  else if (mia) estilo = "border-2 border-rosa text-foco";
  else if (estado === "libre") estilo = "text-foco hover:bg-noche-3 [text-shadow:0_0_10px_#ffd36e88]";
  else if (estado === "espera") estilo = "border border-dashed border-foco/60 text-foco/80 hover:bg-noche-3";
  else estilo = "text-papel/55 hover:bg-noche-3";

  return (
    <button
      type="button"
      disabled={pasado}
      onClick={alElegir}
      aria-pressed={elegido}
      aria-label={`${fechaLarga(dia)}, ${descripcion}`}
      className={`cifras grid aspect-square w-full min-h-10 place-items-center rounded-full text-[15px] sm:text-base ${sabado ? "font-semibold" : ""} ${estilo}`}
    >
      {numero}
    </button>
  );
}

/** Lo que se sabe de la fecha elegida: si está libre, el sol y el calor de esa noche. */
function SobreLaFecha() {
  const { hoy, fecha, fechas, miEspera, elegirFecha, fechaElegida } = useEvento();
  if (!hoy || !fecha || !fechas) return <div className="min-h-44" aria-hidden />;

  const ocupada = fechas.get(fecha);
  const mia = miEspera?.cotizacion.fecha === fecha;
  const noche = nocheTipica(fecha);
  const calor = noche >= CALOR;
  const alternativas = ocupada && !mia ? cercanas(fecha, fechas, hoy) : [];

  return (
    <div aria-live="polite" className="min-h-44">
      <p className="text-[15px] text-papel/70">{fechaElegida ? "Elegiste" : "El próximo sábado libre"}</p>
      <p className="mt-1 font-titulo text-3xl leading-tight first-letter:uppercase sm:text-4xl">
        {fechaLarga(fecha)}
      </p>
      {mia ? (
        <p className="mt-3 text-lg text-foco">
          La tienes en espera hasta el {fechaLarga(miEspera!.esperaHasta!)}. Ven al recorrido para apartarla.
        </p>
      ) : !ocupada ? (
        <p className="mt-3 text-lg">
          <span className="font-semibold text-foco">Está libre.</span> El sol se mete a las{" "}
          {horaReloj(puestaDeSol(fecha))}
          {calor
            ? `, y a las nueve de la noche todavía hace unos ${noche}\u00a0°C: para esa fecha conviene el salón con clima.`
            : `; una ceremonia a las ${horaReloj(horaDeCeremonia(fecha))} sale con la luz de la tarde, y a las nueve de la noche hace unos ${noche}\u00a0°C.`}
        </p>
      ) : ocupada.estado === "espera" ? (
        <p className="mt-3 text-lg">
          Alguien la tiene en espera hasta el {fechaLarga(ocupada.cliente.esperaHasta!)}. Si no la aparta, se
          libera; mientras tanto, estas siguen libres:
        </p>
      ) : (
        <p className="mt-3 text-lg">Ya hay un evento ese día. Estas fechas cercanas siguen libres:</p>
      )}
      {alternativas.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {alternativas.map((d) => (
            <li key={d}>
              <button
                type="button"
                onClick={() => elegirFecha(d)}
                className="min-h-11 rounded-full border border-foco/70 px-4 text-[15px] text-foco first-letter:uppercase hover:bg-noche-3"
              >
                {fechaLarga(d)}
              </button>
            </li>
          ))}
        </ul>
      )}
      {(!ocupada || mia) && (
        <a
          href="#cotizar"
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-foco px-6 font-semibold text-noche hover:bg-foco-suave"
        >
          Ver cuánto costaría
        </a>
      )}
    </div>
  );
}

/** Hasta tres fechas libres cerca de una ocupada: el viernes o el domingo de esa semana y el siguiente sábado libre. */
function cercanas(fecha: string, fechas: Map<string, unknown>, hoy: string): string[] {
  const libre = (d: string) => d > hoy && !fechas.has(d);
  const opciones: string[] = [];
  for (const delta of [-1, 1, -2, 2]) {
    const d = sumarDias(fecha, delta);
    const dow = diaDeLaSemana(d);
    if ((dow === 5 || dow === 6 || dow === 0) && libre(d)) opciones.push(d);
    if (opciones.length === 2) break;
  }
  const sabado = primerSabadoLibre(fechas as Map<string, { estado: "libre" }>, sumarDias(fecha, 1));
  if (sabado && !opciones.includes(sabado)) opciones.push(sabado);
  return opciones.slice(0, 3);
}

export function Inicio() {
  const { tipo, elegirTipo } = useEvento();
  return (
    <section id="inicio" className="de-noche bg-noche text-papel">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-x-16 lg:gap-y-10 lg:pt-12 lg:pb-24">
        <div>
          <h1 className="font-titulo text-[2.6rem] leading-[1.05] text-balance sm:text-6xl">
            ¿Qué fecha tienes en mente?
          </h1>
          <p className="mt-5 max-w-[46ch] text-lg text-papel/80">
            Las fechas encendidas están libres. Elige una, cotiza al momento con tus invitados y te la
            detenemos tres días sin pagar mientras vienes a conocer la quinta.
          </p>
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Calendario />
        </div>
        <div className="lg:col-start-1 lg:row-start-2">
          <SobreLaFecha />
          <fieldset className="mt-10">
            <legend className="text-[15px] font-semibold">Es para</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {TIPOS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={tipo === t.id}
                  onClick={() => elegirTipo(t.id)}
                  className={`min-h-11 rounded-full px-4 text-[15px] ${
                    tipo === t.id
                      ? "bg-papel font-semibold text-noche"
                      : "border border-noche-3 hover:border-papel/60"
                  }`}
                >
                  {t.nombre}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>
    </section>
  );
}
