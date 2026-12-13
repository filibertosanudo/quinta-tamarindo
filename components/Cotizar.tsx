"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { cotizacionDesdeSitio } from "@/lib/panel/almacen";
import { CALOR, nocheTipica } from "@/lib/clima";
import { fechaCorta, fechaLarga, nombreMes } from "@/lib/fechas";
import { enlaceWhatsApp } from "@/lib/negocio";
import {
  APARTADO,
  ESPACIOS,
  EXTRAS,
  MAX_INVITADOS,
  MIN_INVITADOS,
  PAQUETES,
  cotizacionEnEnlace,
  nombreTipo,
  pesos,
  planDePagos,
  type Espacio,
  type TipoEvento,
} from "@/lib/quinta";
import { useEvento } from "./Evento";

function Invitados() {
  const { invitados, elegirInvitados } = useEvento();
  const mesas = Math.ceil(invitados / 10);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-4">
        <label htmlFor="invitados" className="text-lg font-semibold">
          Invitados
        </label>
        <p className="text-[15px] text-tinta-suave">{mesas === 1 ? "Una mesa" : `${mesas} mesas de 10`}</p>
      </div>
      <div className="mt-2 flex items-center gap-4">
        <output htmlFor="invitados" className="cifras w-24 font-titulo text-5xl">
          {invitados}
        </output>
        <input
          id="invitados"
          type="range"
          className="deslizador"
          min={MIN_INVITADOS}
          max={MAX_INVITADOS}
          step={10}
          value={invitados}
          onChange={(e) => elegirInvitados(Number(e.target.value))}
        />
      </div>
    </div>
  );
}

function Espacios() {
  const { espacio, elegirEspacio, invitados, fecha } = useEvento();
  const noche = fecha ? nocheTipica(fecha) : null;
  return (
    <fieldset>
      <legend className="text-lg font-semibold">Dónde</legend>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {(Object.keys(ESPACIOS) as Espacio[]).map((id) => {
          const e = ESPACIOS[id];
          const noCaben = invitados > e.capacidad;
          return (
            <label
              key={id}
              className={`relative flex cursor-pointer flex-col rounded-2xl border-2 p-4 ${
                espacio === id ? "border-tinta bg-white" : "border-papel-2 hover:border-tinta-suave"
              }`}
            >
              <input
                type="radio"
                name="espacio"
                value={id}
                checked={espacio === id}
                onChange={() => elegirEspacio(id)}
                className="peer sr-only"
              />
              <span className="font-titulo text-xl">{e.nombre}</span>
              <span className="text-[15px] text-tinta-suave">
                {e.detalle}. Hasta {e.capacidad} personas.
              </span>
              {noCaben && (
                <span className="mt-2 text-[15px] font-semibold text-rosa">
                  No caben {invitados} invitados.
                </span>
              )}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-2xl peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-rosa"
              />
            </label>
          );
        })}
      </div>
      {fecha && noche !== null && noche >= CALOR && espacio === "jardin" && (
        <p className="mt-3 text-[15px] text-tinta-suave">
          En {nombreMes(fecha)}, a las nueve de la noche, Culiacán sigue en unos {noche}&nbsp;°C. En el jardín
          ponemos ventiladores de niebla, pero el salón con clima es lo más fresco.
        </p>
      )}
    </fieldset>
  );
}

function Paquetes() {
  const { paquete, elegirPaquete } = useEvento();
  return (
    <fieldset>
      <legend className="text-lg font-semibold">Qué incluye</legend>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {PAQUETES.map((p) => (
          <label
            key={p.id}
            className={`relative flex cursor-pointer flex-col rounded-2xl border-2 p-4 ${
              paquete === p.id ? "border-tinta bg-white" : "border-papel-2 hover:border-tinta-suave"
            }`}
          >
            <input
              type="radio"
              name="paquete"
              value={p.id}
              checked={paquete === p.id}
              onChange={() => elegirPaquete(p.id)}
              className="peer sr-only"
            />
            <span className="font-titulo text-xl">{p.nombre}</span>
            <span className="text-[15px] text-tinta-suave">
              {p.porPersona ? `${pesos(p.porPersona)} por persona, más la renta` : "La renta del lugar"}
            </span>
            <ul className="mt-3 space-y-1 text-[15px]">
              {p.incluye.map((i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-hoja" />
                  {i}
                </li>
              ))}
            </ul>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-2xl peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-rosa"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Extras() {
  const { paquete, espacio, extras, alternarExtra } = useEvento();
  const disponibles = EXTRAS.filter((e) => !e.incluidoEn?.includes(paquete));
  return (
    <fieldset>
      <legend className="text-lg font-semibold">Extras</legend>
      <ul className="mt-3 divide-y divide-papel-2 border-y border-papel-2">
        {disponibles.map((e) => {
          const bloqueado = e.id === "ceremonia" && espacio === "salon";
          return (
            <li key={e.id}>
              <label
                className={`flex min-h-14 items-center gap-3 py-2 ${bloqueado ? "opacity-60" : "cursor-pointer"}`}
              >
                <input
                  type="checkbox"
                  checked={extras.includes(e.id)}
                  disabled={bloqueado}
                  onChange={() => alternarExtra(e.id)}
                  className="size-5 shrink-0 accent-tinta"
                />
                <span className="flex-1">
                  <span className="block font-medium">{e.nombre}</span>
                  <span className="block text-[14px] text-tinta-suave">
                    {bloqueado ? "Es en el jardín; elige el jardín para agregarla" : e.detalle}
                  </span>
                </span>
                <span className="cifras text-right text-[15px]">
                  {pesos(e.precio)}
                  {e.porPersona && <span className="block text-[13px] text-tinta-suave">por persona</span>}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

/** Cómo se nombra el evento al compartirlo con quien lo organiza contigo. */
const EL_EVENTO: Record<TipoEvento, string> = {
  boda: "la boda",
  xv: "los XV",
  bautizo: "el bautizo",
  cumple: "el cumpleaños",
  empresa: "el evento",
  graduacion: "la graduación",
};

const PARA: Record<TipoEvento, string> = {
  boda: "mi boda",
  xv: "unos XV años",
  bautizo: "un bautizo",
  cumple: "un cumpleaños",
  empresa: "un evento de empresa",
  graduacion: "una graduación",
};

/** El mensaje para preguntar por WhatsApp con la cotización ya escrita. */
export function textoDeCotizacion(e: ReturnType<typeof useEvento>): string {
  if (!e.fecha || !e.resultado) return "";
  const p = PAQUETES.find((x) => x.id === e.paquete)!;
  return [
    `Hola, quiero información para ${PARA[e.tipo]} el ${fechaLarga(e.fecha)}.`,
    `${e.invitados} invitados, ${ESPACIOS[e.espacio].nombre.toLowerCase()}, paquete ${p.nombre.toLowerCase()}.`,
    `En el sitio me salió en ${pesos(e.resultado.total)}.`,
  ].join(" ");
}

function Recibo() {
  const evento = useEvento();
  const { fecha, resultado, tipo, invitados } = evento;
  if (!fecha || !resultado) {
    return (
      <div className="h-96 animate-pulse rounded-3xl bg-papel-2 motion-reduce:animate-none" aria-hidden />
    );
  }
  return (
    <div className="rounded-3xl bg-white p-6 shadow-[0_24px_48px_-28px_rgb(19_35_29/0.45)] sm:p-7">
      {evento.compartida && (
        <p className="mb-4 rounded-xl bg-foco/25 px-3 py-2 text-[14px] leading-snug">
          Esta es la cotización que te compartieron. Cambia lo que quieras y el total se ajusta.
        </p>
      )}
      <h3 className="font-titulo text-2xl">Tu cotización</h3>
      <p className="mt-1 text-[15px] text-tinta-suave first-letter:uppercase">
        {nombreTipo(tipo)}, {fechaLarga(fecha)}, {invitados} invitados
      </p>
      <table className="mt-5 w-full text-[15px]">
        <caption className="sr-only">Desglose de la cotización</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Concepto</th>
            <th scope="col">Importe</th>
          </tr>
        </thead>
        <tbody>
          {resultado.renglones.map((r) => (
            <tr key={r.concepto} className="border-b border-papel-2 align-top">
              <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                <span className="block font-medium">{r.concepto}</span>
                <span className="block text-[13.5px] text-tinta-suave">{r.detalle}</span>
              </th>
              <td className="cifras py-2.5 text-right">{pesos(r.monto)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="pt-4 text-left text-lg font-semibold">
              Total con IVA
            </th>
            <td className="cifras pt-4 text-right font-titulo text-3xl">{pesos(resultado.total)}</td>
          </tr>
        </tfoot>
      </table>
      <p className="mt-1 text-right text-[15px] text-tinta-suave">
        {pesos(resultado.porPersona)} por invitado
      </p>

      {resultado.excede > 0 && (
        <p className="mt-4 rounded-xl bg-rosa/10 p-3 text-[15px] text-rosa-oscuro">
          Son {resultado.excede} invitados más de los que caben en{" "}
          {ESPACIOS[evento.espacio].nombre.toLowerCase()}.
        </p>
      )}

      <PlanDeAbonos />
      <div className="mt-5 flex flex-col gap-2">
        <a
          href="#recorrido"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-rosa px-6 py-2.5 text-center leading-snug text-balance font-semibold text-white hover:bg-rosa-oscuro"
        >
          Agendar recorrido y detener la fecha
        </a>
        <RecibirPorWhatsApp />
        <Compartir />
      </div>
    </div>
  );
}

/**
 * Cómo se paga: el apartado hoy y el resto en abonos mensuales hasta quince
 * días antes. Un total de seis cifras se lee distinto en mensualidades.
 */
function PlanDeAbonos() {
  const { resultado, hoy } = useEvento();
  if (!resultado) return null;
  const plan =
    hoy && resultado.liquidarAntesDe > hoy
      ? planDePagos(resultado.total, resultado.apartado, hoy, resultado.liquidarAntesDe)
      : [];
  const mensual = plan.length > 1 ? plan[0].monto : null;

  return (
    <div className="mt-5 border-t border-papel-2 pt-4 text-[15px]">
      <p>
        Apartas la fecha con <strong className="cifras">{pesos(resultado.apartado)}</strong> ({APARTADO * 100}{" "}
        %)
        {mensual ? (
          <>
            {" "}
            y el resto en <strong>{plan.length} abonos mensuales</strong> de{" "}
            <strong className="cifras">{pesos(mensual)}</strong>, a más tardar el{" "}
            {fechaLarga(resultado.liquidarAntesDe)}.
          </>
        ) : plan.length === 1 ? (
          <>
            {" "}
            y el resto, <strong className="cifras">{pesos(plan[0].monto)}</strong>, a más tardar el{" "}
            {fechaLarga(resultado.liquidarAntesDe)}, en uno o varios abonos.
          </>
        ) : (
          <> y liquidas antes del {fechaLarga(resultado.liquidarAntesDe)}, en los abonos que quieras.</>
        )}
      </p>
      {mensual && (
        <details className="mt-2">
          <summary className="cursor-pointer text-tinta-suave underline underline-offset-4">
            Ver las fechas de cada abono
          </summary>
          <table className="mt-2 w-full text-[14px]">
            <caption className="sr-only">Plan de abonos</caption>
            <tbody className="cifras">
              <tr className="border-b border-papel-2">
                <th scope="row" className="py-1.5 text-left font-normal">
                  Hoy, apartado
                </th>
                <td className="py-1.5 text-right">{pesos(resultado.apartado)}</td>
              </tr>
              {plan.map((a) => (
                <tr key={a.dia} className="border-b border-papel-2">
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {fechaCorta(a.dia)}
                  </th>
                  <td className="py-1.5 text-right">{pesos(a.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[13px] text-tinta-suave">
            Puedes adelantar cuando quieras. Transferencia, tarjeta o efectivo en la quinta.
          </p>
        </details>
      )}
    </div>
  );
}

/**
 * Una boda o unos XV casi nunca los decide una sola persona: la cotización se
 * manda tal cual, y quien abre el enlace ve la misma fecha, invitados y extras.
 */
function Compartir() {
  const evento = useEvento();
  const [copiado, setCopiado] = useState(false);
  const { tipo, fecha, invitados, espacio, paquete, extras, resultado } = evento;
  if (!fecha || !resultado) return null;
  const enlace = () =>
    `${window.location.origin}/?${cotizacionEnEnlace({ tipo, fecha, invitados, espacio, paquete, extras })}#cotizar`;
  const mandar = () => {
    const texto = `Mira lo que sale ${EL_EVENTO[tipo]} en la Quinta Tamarindo el ${fechaLarga(fecha)}: ${pesos(resultado.total)} para ${invitados} invitados. Aquí la ves completa y la puedes cambiar: ${enlace()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace());
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  };
  return (
    <div className="mt-3 border-t border-papel-2 pt-4">
      <p className="text-[15px] font-semibold">¿Lo decides con alguien más?</p>
      <p className="mt-1 text-[14px] leading-snug text-tinta-suave">
        Mándale esta cotización: la abre con tu fecha, tus invitados y tus extras.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-semibold">
        <button type="button" onClick={mandar} className="min-h-11 underline underline-offset-4">
          Mandarla por WhatsApp
        </button>
        <button type="button" onClick={copiar} className="min-h-11 underline underline-offset-4">
          Copiar el enlace
        </button>
        <span role="status" className="self-center text-[14px] font-normal text-hoja">
          {copiado ? "Enlace copiado." : ""}
        </span>
      </div>
    </div>
  );
}

/**
 * Para quien todavía no quiere agendar: le llega su cotización por WhatsApp y
 * la quinta ya tiene su nombre y su número para darle seguimiento.
 */
function RecibirPorWhatsApp() {
  const evento = useEvento();
  const id = useId();
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState<{ nombre: string; id: string } | null>(null);

  if (enviado) {
    return (
      <div role="status" className="mt-2 rounded-2xl bg-hoja/10 p-4 text-[15px]">
        <p className="font-semibold text-hoja">Listo, {enviado.nombre}.</p>
        <p className="mt-1">
          Te contestamos por WhatsApp en menos de 15 minutos, de 9 de la mañana a 9 de la noche, con la
          cotización formal y los horarios para conocer la quinta.
        </p>
        <Link
          href={`/panel/clientes#${enviado.id}`}
          className="mt-2 inline-block text-[14px] underline underline-offset-4"
        >
          Ver cómo le llega a la quinta (demo)
        </Link>
      </div>
    );
  }

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-tinta px-6 text-center font-semibold hover:bg-papel"
      >
        Recibirla por WhatsApp
      </button>
    );
  }

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const nombre = String(datos.get("nombre") ?? "").trim();
    const telefono = String(datos.get("telefono") ?? "").replace(/\D/g, "");
    if (nombre.length < 2 || telefono.length !== 10) {
      setError(nombre.length < 2 ? "Escribe tu nombre." : "Escribe tu WhatsApp a 10 dígitos.");
      return;
    }
    const { tipo, fecha, invitados, espacio, paquete, extras } = evento;
    if (!fecha) return;
    const primer = nombre.split(" ")[0];
    window.open(
      enlaceWhatsApp(`Soy ${nombre}. ${textoDeCotizacion(evento)} ¿Me mandan la cotización formal?`),
      "_blank",
      "noopener",
    );
    const nuevo = cotizacionDesdeSitio({
      nombre,
      telefono,
      cotizacion: { tipo, fecha, invitados, espacio, paquete, extras },
    });
    setEnviado({ nombre: primer, id: nuevo });
  };

  return (
    <form onSubmit={enviar} noValidate className="mt-2 rounded-2xl bg-papel p-4">
      <p className="text-[15px] font-semibold">¿A dónde te la mandamos?</p>
      <div className="mt-3 grid gap-3">
        <label className="flex flex-col gap-1 text-[15px]">
          Tu nombre
          <input
            name="nombre"
            autoComplete="name"
            autoFocus
            aria-describedby={error.startsWith("Escribe tu nombre") ? `${id}-error` : undefined}
            className="min-h-12 rounded-xl border-2 border-papel-2 bg-white px-4 focus:border-tinta"
          />
        </label>
        <label className="flex flex-col gap-1 text-[15px]">
          Tu WhatsApp
          <input
            name="telefono"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="667 123 4567"
            aria-describedby={error.startsWith("Escribe tu WhatsApp") ? `${id}-error` : undefined}
            className="min-h-12 rounded-xl border-2 border-papel-2 bg-white px-4 focus:border-tinta"
          />
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-[15px] font-semibold text-rosa-oscuro">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-tinta px-6 font-semibold text-papel hover:bg-noche-2"
      >
        Mandármela por WhatsApp
      </button>
      <p className="mt-2 text-[13.5px] text-tinta-suave">Solo la usamos para contestarte. Sin llamadas.</p>
    </form>
  );
}

export function Cotizar() {
  return (
    <section id="cotizar" className="scroll-mt-4 px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-titulo text-4xl sm:text-5xl">Cuánto cuesta</h2>
        <p className="mt-4 max-w-[60ch] text-lg text-tinta-suave">
          El precio sale de tu fecha, tus invitados y lo que quieras incluir. Es el mismo que te damos en
          persona: con IVA y sin cargos que aparezcan después.
        </p>
        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-14">
          <div className="space-y-10">
            <Invitados />
            <Espacios />
            <Paquetes />
            <Extras />
          </div>
          <div className="lg:sticky lg:top-6 lg:self-start">
            <Recibo />
          </div>
        </div>
      </div>
    </section>
  );
}
