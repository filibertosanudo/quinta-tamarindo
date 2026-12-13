"use client";

import Link from "next/link";
import { useId } from "react";
import {
  diaDeLaSemana,
  diasEntre,
  fechaCorta,
  fechaLarga,
  fechaRelativa,
  nombreMes,
  sumarDias,
  sumarMeses,
} from "@/lib/fechas";
import { usePanel } from "@/lib/panel/almacen";
import {
  estadoDelPlan,
  liquidarAntes,
  mapaDeFechas,
  pagado,
  pendiente,
  saldo,
  type Cliente,
} from "@/lib/panel/datos";
import { ESPACIOS, pesos, pesosCortos } from "@/lib/quinta";
import { Avance, Cargando, EtiquetaEtapa, Titulo, useHoy } from "./comun";

function Cifra({ nombre, valor, detalle }: { nombre: string; valor: string; detalle?: string }) {
  return (
    <div className="border-tinta/15 py-4 sm:px-5 sm:first:pl-0 sm:[&:not(:first-child)]:border-l">
      <dt className="text-[15px] text-tinta-suave">{nombre}</dt>
      <dd className="font-titulo text-3xl xl:text-4xl">{valor}</dd>
      {detalle && <dd className="text-[14px] text-tinta-suave">{detalle}</dd>}
    </div>
  );
}

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Cuántos cobros se ven en el resumen; lo atrasado va primero. */
const VISIBLES = 8;

const enlace = (c: Cliente) => `/panel/clientes#${c.id}`;

export function Resumen() {
  const datos = usePanel();
  const hoy = useHoy();
  const id = useId();
  if (!datos || !hoy) return <Cargando />;

  const { clientes } = datos;
  const mes = hoy.slice(0, 7);
  const cobradoMes = clientes
    .flatMap((c) => c.pagos)
    .filter((p) => p.dia.startsWith(mes))
    .reduce((s, p) => s + p.monto, 0);
  const apartados = clientes.filter((c) => c.etapa === "aparto");
  const porCobrar = apartados.reduce((s, c) => s + saldo(c), 0);
  const prospectos = clientes.filter((c) => c.etapa === "cotizo" || c.etapa === "recorrido");
  const enJuego = prospectos.reduce((s, c) => s + c.total, 0);

  // Sábados de los próximos tres meses.
  const ocupadas = mapaDeFechas(datos, hoy);
  const sabados: string[] = [];
  for (let d = sumarDias(hoy, 1); d <= sumarMeses(hoy, 3); d = sumarDias(d, 1))
    if (diaDeLaSemana(d) === 6) sabados.push(d);
  const vendidos = sabados.filter((d) => ocupadas.get(d)?.estado === "ocupada").length;

  // Lo que toca hacer: lo urgente primero, luego lo de hoy y mañana.
  const tareas = clientes
    .map((c) => ({ c, p: pendiente(c, hoy, ocupadas) }))
    .filter((x): x is { c: Cliente; p: NonNullable<typeof x.p> } =>
      Boolean(x.p && (x.p.urgente || (x.p.dia && diasEntre(hoy, x.p.dia) <= 1))),
    )
    .sort(
      (a, b) => Number(b.p.urgente) - Number(a.p.urgente) || (a.p.dia ?? "").localeCompare(b.p.dia ?? ""),
    );

  const proximos = clientes
    .filter(
      (c) =>
        (c.etapa === "aparto" || c.etapa === "liquidado") &&
        c.cotizacion.fecha >= hoy &&
        diasEntre(hoy, c.cotizacion.fecha) <= 14,
    )
    .sort((a, b) => a.cotizacion.fecha.localeCompare(b.cotizacion.fecha));

  // Cobranza: lo atrasado del plan de abonos y lo que toca en los próximos 30 días.
  const cobros = apartados
    .map((c) => {
      const limite = liquidarAntes(c);
      const plan = estadoDelPlan(c, hoy);
      if (limite < hoy) return { c, monto: saldo(c), dia: limite, motivo: "vencido" as const };
      if (plan?.atraso && plan.vencidoDesde)
        return { c, monto: plan.atraso, dia: plan.vencidoDesde, motivo: "atrasado" as const };
      if (diasEntre(hoy, limite) <= 30)
        return { c, monto: saldo(c), dia: limite, motivo: "liquida" as const };
      if (plan?.siguiente && diasEntre(hoy, plan.siguiente.dia) <= 30)
        return { c, monto: plan.siguiente.monto, dia: plan.siguiente.dia, motivo: "abono" as const };
      return null;
    })
    .filter((x) => x !== null)
    .filter((x) => x.monto > 0)
    .sort((a, b) => a.dia.localeCompare(b.dia));
  const esperado = cobros.reduce((s, x) => s + x.monto, 0);

  // Sábados libres por mes, para saber qué empujar en redes.
  const libresPorMes = [0, 1, 2, 3, 4, 5].map((n) => {
    const inicio = sumarMeses(hoy, n);
    const fin = sumarMeses(hoy, n + 1);
    const delMes: string[] = [];
    for (let d = inicio; d < fin; d = sumarDias(d, 1)) if (diaDeLaSemana(d) === 6 && d > hoy) delMes.push(d);
    return { mes: inicio, total: delMes.length, libres: delMes.filter((d) => !ocupadas.has(d)) };
  });

  return (
    <>
      <Titulo detalle={fechaLarga(hoy)}>Hoy</Titulo>

      <dl className="grid grid-cols-2 border-y-2 border-tinta sm:grid-cols-4">
        <Cifra nombre="Cobrado este mes" valor={pesosCortos(cobradoMes)} />
        <Cifra
          nombre="Por cobrar"
          valor={pesosCortos(porCobrar)}
          detalle={`${apartados.length} eventos apartados`}
        />
        <Cifra
          nombre="Prospectos"
          valor={String(prospectos.length)}
          detalle={`${pesosCortos(enJuego)} en juego`}
        />
        <Cifra
          nombre="Sábados vendidos"
          valor={`${vendidos} de ${sabados.length}`}
          detalle="Próximos tres meses"
        />
      </dl>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby={`${id}-tareas`}>
          <h2 id={`${id}-tareas`} className="font-titulo text-3xl">
            Para hoy y mañana
          </h2>
          <ul className="mt-4 divide-y divide-papel-2 border-y border-papel-2">
            {tareas.map(({ c, p }) => (
              <li key={c.id}>
                <Link
                  href={enlace(c)}
                  className="flex items-start justify-between gap-4 py-3 hover:bg-white/60"
                >
                  <span>
                    <span className="block font-semibold">{c.festejado}</span>
                    <span
                      className={`block text-[15px] ${p.urgente ? "font-semibold text-rosa-oscuro" : "text-tinta-suave"}`}
                    >
                      {p.texto}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1 text-[14px]">
                    <span className="first-letter:uppercase">{p.dia ? fechaRelativa(p.dia, hoy) : ""}</span>
                    <EtiquetaEtapa etapa={c.etapa} />
                  </span>
                </Link>
              </li>
            ))}
            {tareas.length === 0 && (
              <li className="py-4 text-tinta-suave">
                Nada pendiente. Buen momento para publicar los sábados libres.
              </li>
            )}
          </ul>

          <h2 className="mt-12 font-titulo text-3xl">Próximos eventos</h2>
          <ul className="mt-4 space-y-3">
            {proximos.map((c) => (
              <li key={c.id}>
                <Link
                  href={enlace(c)}
                  className="block rounded-2xl bg-white p-4 hover:ring-2 hover:ring-tinta"
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-semibold">{c.festejado}</span>
                    <span className="text-[14px] text-tinta-suave first-letter:uppercase">
                      {fechaRelativa(c.cotizacion.fecha, hoy)}
                    </span>
                  </span>
                  <span className="block text-[15px] text-tinta-suave">
                    {mayuscula(fechaLarga(c.cotizacion.fecha))}, {c.cotizacion.invitados} invitados,{" "}
                    {ESPACIOS[c.cotizacion.espacio].nombre.toLowerCase()}
                  </span>
                  <span
                    className={`mt-1 block text-[14px] font-semibold ${saldo(c) > 0 ? "text-rosa-oscuro" : "text-hoja"}`}
                  >
                    {saldo(c) > 0 ? `Faltan ${pesos(saldo(c))}` : "Liquidado"}
                  </span>
                </Link>
              </li>
            ))}
            {proximos.length === 0 && (
              <li className="text-tinta-suave">No hay eventos en las próximas dos semanas.</li>
            )}
          </ul>
        </section>

        <div className="space-y-12">
          <section aria-labelledby={`${id}-cobros`}>
            <h2 id={`${id}-cobros`} className="font-titulo text-3xl">
              Cobranza
            </h2>
            <p className="mt-1 text-[15px] text-tinta-suave">
              {cobros.length
                ? `${pesos(esperado)} en los próximos 30 días, con lo atrasado.`
                : "Abonos y saldos de los próximos 30 días."}
            </p>
            <ul className="mt-4 space-y-3">
              {cobros.slice(0, VISIBLES).map(({ c, monto, dia, motivo }) => {
                const mal = motivo === "vencido" || motivo === "atrasado";
                return (
                  <li key={c.id}>
                    <Link
                      href={enlace(c)}
                      className={`block rounded-2xl border-2 bg-white p-4 hover:border-tinta ${mal ? "border-rosa" : "border-transparent"}`}
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-semibold">{c.festejado}</span>
                        <span className="cifras shrink-0 font-semibold">{pesos(monto)}</span>
                      </span>
                      <span
                        className={`block text-[14px] ${mal ? "font-semibold text-rosa-oscuro" : "text-tinta-suave"}`}
                      >
                        {motivo === "vencido"
                          ? `Saldo vencido el ${fechaCorta(dia)}`
                          : motivo === "atrasado"
                            ? `Abono atrasado desde el ${fechaCorta(dia)}`
                            : motivo === "liquida"
                              ? `Liquida ${fechaRelativa(dia, hoy)}`
                              : `Abono ${fechaRelativa(dia, hoy)}`}
                        ; el evento es el {fechaCorta(c.cotizacion.fecha)}
                      </span>
                      <span className="mt-2 block">
                        <Avance pagado={pagado(c)} total={c.total} />
                      </span>
                    </Link>
                  </li>
                );
              })}
              {cobros.length > VISIBLES && (
                <li>
                  <Link
                    href="/panel/clientes"
                    className="font-semibold underline decoration-2 underline-offset-4 hover:text-hoja"
                  >
                    Y {cobros.length - VISIBLES} cobros más en el mes
                  </Link>
                </li>
              )}
              {cobros.length === 0 && <li className="text-tinta-suave">Nada por cobrar en 30 días.</li>}
            </ul>
          </section>

          <section aria-labelledby={`${id}-libres`}>
            <h2 id={`${id}-libres`} className="font-titulo text-3xl">
              Sábados libres
            </h2>
            <p className="mt-1 text-[15px] text-tinta-suave">
              Los que hay que mover en redes y con la banquetera.
            </p>
            <ul className="mt-4 divide-y divide-papel-2 border-y border-papel-2">
              {libresPorMes.map((m) => (
                <li key={m.mes} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="font-semibold first-letter:uppercase">{nombreMes(m.mes)}</span>
                  <span className="text-right text-[15px]">
                    {m.libres.length === 0 ? (
                      <span className="text-tinta-suave">Todos vendidos</span>
                    ) : (
                      <>
                        <span className="font-semibold text-hoja">
                          {m.libres.length} de {m.total}:
                        </span>{" "}
                        {m.libres.map((d) => fechaCorta(d).split(" ")[0]).join(", ")}
                      </>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
