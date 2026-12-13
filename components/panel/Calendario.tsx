"use client";

import { useState } from "react";
import {
  diaDeLaSemana,
  diasDelMes,
  fechaLarga,
  inicioDeMes,
  nombreMes,
  sumarDias,
  sumarMeses,
} from "@/lib/fechas";
import { usePanel } from "@/lib/panel/almacen";
import { horaBonita, ocupacion, saldo, type Cliente } from "@/lib/panel/datos";
import { ESPACIOS, pesos } from "@/lib/quinta";
import { HojaCliente, useClienteAbierto } from "./ConCliente";
import { Cargando, Titulo, useHoy } from "./comun";

type Entrada = { tipo: "evento"; c: Cliente; espera: boolean } | { tipo: "recorrido"; c: Cliente };

const SEMANA = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/** Lo que pasa cada día: eventos (apartados, liquidados o en espera) y recorridos. */
function entradasPorDia(clientes: Cliente[], hoy: string): Map<string, Entrada[]> {
  const mapa = new Map<string, Entrada[]>();
  const poner = (dia: string, e: Entrada) => mapa.set(dia, [...(mapa.get(dia) ?? []), e]);
  for (const c of clientes) {
    const estado = ocupacion(c, hoy);
    if (estado !== "libre") poner(c.cotizacion.fecha, { tipo: "evento", c, espera: estado === "espera" });
    if (c.recorrido && (c.etapa === "cotizo" || c.etapa === "recorrido"))
      poner(c.recorrido.dia, { tipo: "recorrido", c });
  }
  return mapa;
}

function estiloEvento(c: Cliente, espera: boolean, hoy: string) {
  if (espera) return "border border-dashed border-tamarindo bg-white text-tinta";
  if (c.cotizacion.fecha < hoy) return "bg-papel-2 text-tinta-suave";
  if (c.etapa === "liquidado") return "bg-hoja text-white";
  return "bg-[#f7dfe8] text-rosa-oscuro";
}

export function Calendario() {
  const datos = usePanel();
  const hoy = useHoy();
  const [mesPropio, setMes] = useState<string | null>(null);
  const { abierto, abrir, cerrar } = useClienteAbierto();

  if (!datos || !hoy) return <Cargando />;

  const mes = mesPropio ?? inicioDeMes(hoy);
  const entradas = entradasPorDia(datos.clientes, hoy);
  const dias = Array.from({ length: diasDelMes(mes) }, (_, i) => sumarDias(mes, i));
  const celdas: (string | null)[] = [...Array<null>(diaDeLaSemana(mes)).fill(null), ...dias];
  while (celdas.length % 7) celdas.push(null);

  const eventosDelMes = dias.flatMap((d) => (entradas.get(d) ?? []).filter((e) => e.tipo === "evento"));
  const sabados = dias.filter((d) => diaDeLaSemana(d) === 6);
  const sabadosLibres = sabados.filter((d) => !(entradas.get(d) ?? []).some((e) => e.tipo === "evento"));
  const ingreso = eventosDelMes.reduce((s, e) => s + (e.tipo === "evento" && !e.espera ? e.c.total : 0), 0);

  return (
    <>
      <Titulo
        detalle={`${eventosDelMes.length} eventos; ${sabadosLibres.length === 0 ? "ningún sábado libre" : sabadosLibres.length === 1 ? "un sábado libre" : `${sabadosLibres.length} sábados libres`}; ${pesos(ingreso)} vendidos`}
      >
        Calendario
      </Titulo>

      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setMes(sumarMeses(mes, -1))}
          className="grid size-11 place-items-center rounded-full border-2 border-tinta text-xl hover:bg-white"
          aria-label="Mes anterior"
        >
          ‹
        </button>
        <h2 className="min-w-48 text-center font-titulo text-2xl first-letter:uppercase" aria-live="polite">
          {nombreMes(mes)} {mes.slice(0, 4)}
        </h2>
        <button
          type="button"
          onClick={() => setMes(sumarMeses(mes, 1))}
          className="grid size-11 place-items-center rounded-full border-2 border-tinta text-xl hover:bg-white"
          aria-label="Mes siguiente"
        >
          ›
        </button>
        {mes !== inicioDeMes(hoy) && (
          <button
            type="button"
            onClick={() => setMes(null)}
            className="ml-2 min-h-11 font-semibold underline underline-offset-4"
          >
            Volver a hoy
          </button>
        )}
      </div>

      {/* En la computadora, el mes en cuadrícula. */}
      <div className="hidden overflow-hidden rounded-2xl border border-papel-2 bg-white md:block">
        <div className="grid grid-cols-7 border-b border-papel-2 bg-papel/60" aria-hidden>
          {SEMANA.map((d) => (
            <div key={d} className="px-2 py-2 text-[13px] font-semibold text-tinta-suave">
              {d}
            </div>
          ))}
        </div>
        <ol className="grid grid-cols-7">
          {celdas.map((dia, i) =>
            dia ? (
              <li
                key={dia}
                aria-label={fechaLarga(dia)}
                className={`min-h-28 border-r border-b border-papel-2 p-1.5 [&:nth-child(7n)]:border-r-0 ${dia < hoy ? "bg-papel/50" : ""}`}
              >
                <span
                  className={`cifras inline-grid size-7 place-items-center rounded-full text-[14px] ${
                    dia === hoy
                      ? "bg-tinta font-semibold text-papel"
                      : diaDeLaSemana(dia) === 6
                        ? "font-semibold"
                        : "text-tinta-suave"
                  }`}
                >
                  {Number(dia.slice(8))}
                </span>
                <ul className="mt-1 space-y-1">
                  {(entradas.get(dia) ?? []).map((e) => (
                    <li key={`${e.tipo}${e.c.id}`}>
                      <button
                        type="button"
                        onClick={() => abrir(e.c)}
                        className={`block w-full rounded-md px-1.5 py-1 text-left text-[12.5px] leading-tight hover:ring-2 hover:ring-tinta ${
                          e.tipo === "recorrido"
                            ? "bg-foco-suave text-tinta"
                            : estiloEvento(e.c, e.espera, hoy)
                        }`}
                      >
                        {e.tipo === "recorrido" ? (
                          <>
                            <span className="block font-semibold">
                              Recorrido {horaBonita(e.c.recorrido!.hora)}
                            </span>
                            <span className="block truncate">{e.c.nombre}</span>
                          </>
                        ) : (
                          <>
                            <span className="block truncate font-semibold">{e.c.festejado}</span>
                            <span className="block">
                              {e.espera ? "En espera" : `${e.c.cotizacion.invitados} inv.`}
                            </span>
                          </>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ) : (
              <li
                key={`v${i}`}
                aria-hidden
                className="border-r border-b border-papel-2 bg-papel/40 [&:nth-child(7n)]:border-r-0"
              />
            ),
          )}
        </ol>
      </div>

      {/* En el celular, la agenda del mes. */}
      <ol className="space-y-2 md:hidden" aria-label="Agenda del mes">
        {dias
          .filter((d) => entradas.has(d) || (diaDeLaSemana(d) === 6 && d >= hoy))
          .map((d) => (
            <li key={d} className="rounded-2xl bg-white p-3">
              <p
                className={`text-[14px] font-semibold first-letter:uppercase ${d === hoy ? "text-rosa-oscuro" : "text-tinta-suave"}`}
              >
                {d === hoy ? "Hoy, " : ""}
                {fechaLarga(d)}
              </p>
              {entradas.has(d) ? (
                <ul className="mt-2 space-y-1.5">
                  {entradas.get(d)!.map((e) => (
                    <li key={`${e.tipo}${e.c.id}`}>
                      <button
                        type="button"
                        onClick={() => abrir(e.c)}
                        className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[15px] ${
                          e.tipo === "recorrido" ? "bg-foco-suave" : estiloEvento(e.c, e.espera, hoy)
                        }`}
                      >
                        <span>
                          <span className="block font-semibold">
                            {e.tipo === "recorrido"
                              ? `Recorrido ${horaBonita(e.c.recorrido!.hora)}`
                              : e.c.festejado}
                          </span>
                          <span className="block text-[14px]">
                            {e.tipo === "recorrido"
                              ? e.c.nombre
                              : e.espera
                                ? "En espera, sin pago"
                                : `${e.c.cotizacion.invitados} invitados, ${ESPACIOS[e.c.cotizacion.espacio].nombre.toLowerCase()}`}
                          </span>
                        </span>
                        {e.tipo === "evento" && !e.espera && saldo(e.c) > 0 && d >= hoy && (
                          <span className="cifras shrink-0 text-[13px]">faltan {pesos(saldo(e.c))}</span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-[15px] font-semibold text-hoja">Sábado libre</p>
              )}
            </li>
          ))}
      </ol>

      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-tinta-suave">
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-[3px] bg-hoja" aria-hidden /> Liquidado
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-[3px] bg-[#f7dfe8] ring-1 ring-rosa/40" aria-hidden /> Apartado,
          falta pagar
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-[3px] border border-dashed border-tamarindo" aria-hidden /> En
          espera, sin pago
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-[3px] bg-foco-suave ring-1 ring-foco" aria-hidden /> Recorrido
        </li>
      </ul>

      <HojaCliente datos={datos} hoy={hoy} abierto={abierto} alCerrar={cerrar} />
    </>
  );
}
