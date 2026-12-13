"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { diasEntre, fechaCorta, fechaRelativa, semanaCorta } from "@/lib/fechas";
import { usePanel } from "@/lib/panel/almacen";
import {
  ETAPAS,
  ETAPAS_ABIERTAS,
  mapaDeFechas,
  pendiente,
  saldo,
  type Cliente,
  type Etapa,
} from "@/lib/panel/datos";
import { pesos, pesosCortos } from "@/lib/quinta";
import { HojaCliente, useClienteAbierto } from "./ConCliente";
import { Cargando, Titulo, useHoy } from "./comun";

const sinAcentos = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** En "Apartó" y "Liquidado" se ven los eventos de los próximos meses; los demás, en el calendario. */
const DIAS_A_LA_VISTA = 60;

export function Tablero() {
  const datos = usePanel();
  const hoy = useHoy();
  const id = useId();
  const [busqueda, setBusqueda] = useState("");
  const [etapaMovil, setEtapaMovil] = useState<Etapa>("cotizo");
  const { abierto, abrir, cerrar } = useClienteAbierto();

  if (!datos || !hoy) return <Cargando />;

  const q = sinAcentos(busqueda.trim());
  const digitos = q.replace(/\D/g, "");
  const coincide = (c: Cliente) =>
    !q ||
    sinAcentos(`${c.nombre} ${c.festejado}`).includes(q) ||
    (digitos.length >= 3 && c.telefono.includes(digitos));
  const porFecha = (a: Cliente, b: Cliente) => a.cotizacion.fecha.localeCompare(b.cotizacion.fecha);
  const deEtapa = (e: Etapa) => datos.clientes.filter((c) => c.etapa === e && coincide(c)).sort(porFecha);
  const abiertos = datos.clientes.filter((c) => ETAPAS_ABIERTAS.includes(c.etapa));
  const fechas = mapaDeFechas(datos, hoy);

  return (
    <>
      <Titulo detalle={`${abiertos.length} eventos y prospectos en proceso`}>Clientes</Titulo>

      <div className="mb-6 max-w-md">
        <label htmlFor={`${id}-buscar`} className="block font-semibold">
          Buscar
        </label>
        <input
          id={`${id}-buscar`}
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Nombre, festejado o teléfono"
          className="mt-1 min-h-11 w-full rounded-xl border-2 border-tinta bg-white px-3"
        />
      </div>

      {/* En el celular se ve una etapa a la vez. */}
      <div
        role="group"
        aria-label="Etapa"
        className={`mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden ${q ? "hidden" : ""}`}
      >
        {ETAPAS_ABIERTAS.map((e) => (
          <button
            key={e}
            type="button"
            aria-pressed={etapaMovil === e}
            onClick={() => setEtapaMovil(e)}
            className={`min-h-11 shrink-0 rounded-full border-2 border-tinta px-4 text-[15px] font-semibold whitespace-nowrap ${
              etapaMovil === e ? "bg-tinta text-papel" : "bg-white"
            }`}
          >
            {ETAPAS.find((x) => x.id === e)!.nombre} <span className="cifras">{deEtapa(e).length}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {ETAPAS_ABIERTAS.map((e) => {
          const todos = deEtapa(e);
          const largo = e === "aparto";
          const lista =
            largo && !q
              ? todos.filter((c) => c.propio || diasEntre(hoy, c.cotizacion.fecha) <= DIAS_A_LA_VISTA)
              : todos;
          const despues = todos.length - lista.length;
          const etapa = ETAPAS.find((x) => x.id === e)!;
          return (
            <section
              key={e}
              aria-labelledby={`${id}-${e}`}
              className={`rounded-2xl bg-papel-2/70 p-3 ${(q ? todos.length > 0 : etapaMovil === e) ? "" : "max-lg:hidden"}`}
            >
              <h2 id={`${id}-${e}`} className="flex items-baseline justify-between px-1 font-semibold">
                {etapa.nombre}
                <span className="cifras text-tinta-suave">{todos.length}</span>
              </h2>
              <p className="mb-3 px-1 text-[13.5px] text-tinta-suave">{etapa.detalle}</p>
              <ul className="space-y-2.5">
                {lista.map((c) => (
                  <li key={c.id}>
                    <Tarjeta c={c} hoy={hoy} fechas={fechas} alAbrir={() => abrir(c)} />
                  </li>
                ))}
                {todos.length === 0 && (
                  <li className="px-1 py-4 text-[15px] text-tinta-suave">Nadie aquí.</li>
                )}
              </ul>
              {despues > 0 && (
                <p className="mt-3 px-1 text-[14px] text-tinta-suave">
                  Y {despues} más adelante,{" "}
                  <Link
                    href="/panel/calendario"
                    className="font-semibold text-tinta underline underline-offset-4"
                  >
                    en el calendario
                  </Link>
                  .
                </p>
              )}
            </section>
          );
        })}
      </div>

      <section aria-labelledby={`${id}-perdido`} className="mt-12 max-w-2xl">
        <h2 id={`${id}-perdido`} className="font-titulo text-3xl">
          No siguieron
        </h2>
        <ul className="mt-3 border-t border-papel-2">
          {deEtapa("perdido").map((c) => (
            <li key={c.id} className="border-b border-papel-2">
              <button
                type="button"
                onClick={() => abrir(c)}
                className="flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left hover:bg-white/60"
              >
                <span>
                  <span className="block font-semibold">{c.festejado}</span>
                  <span className="block text-[15px] text-tinta-suave">
                    {c.motivo || "Sin motivo anotado"}
                  </span>
                </span>
                <span className="cifras shrink-0 text-[15px]">{pesosCortos(c.total)}</span>
              </button>
            </li>
          ))}
          {deEtapa("perdido").length === 0 && (
            <li className="py-3 text-[15px] text-tinta-suave">Nadie todavía.</li>
          )}
        </ul>
      </section>

      <HojaCliente datos={datos} hoy={hoy} abierto={abierto} alCerrar={cerrar} />
    </>
  );
}

function Tarjeta({
  c,
  hoy,
  fechas,
  alAbrir,
}: {
  c: Cliente;
  hoy: string;
  fechas: ReturnType<typeof mapaDeFechas>;
  alAbrir: () => void;
}) {
  const p = pendiente(c, hoy, fechas);
  const falta = saldo(c);
  const pagos = c.etapa === "aparto" || c.etapa === "liquidado";
  return (
    <button
      type="button"
      onClick={alAbrir}
      className={`block w-full rounded-xl border-2 bg-white p-3 text-left hover:border-tinta ${
        p?.urgente ? "border-rosa" : "border-transparent"
      }`}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="font-semibold">{c.festejado}</span>
        {c.propio && <span className="shrink-0 rounded-full bg-foco px-2 text-[12px] font-semibold">Tú</span>}
      </span>
      <span className="block text-[14px] text-tinta-suave">
        <span className="capitalize">{semanaCorta(c.cotizacion.fecha)}</span> {fechaCorta(c.cotizacion.fecha)}
        , {c.cotizacion.invitados} invitados
      </span>
      <span className="cifras mt-1 block text-[14px]">
        <span className="font-semibold">{pesos(c.total)}</span>
        {pagos && falta > 0 && <span className="text-tinta-suave">, faltan {pesos(falta)}</span>}
      </span>
      {p && (
        <span
          className={`mt-2 block text-[14px] ${p.urgente ? "font-semibold text-rosa-oscuro" : "text-tinta-suave"}`}
        >
          {p.texto}
          {!p.urgente &&
            p.dia &&
            p.dia !== hoy &&
            !p.texto.includes(fechaRelativa(p.dia, hoy)) &&
            `, ${fechaRelativa(p.dia, hoy)}`}
        </span>
      )}
    </button>
  );
}
