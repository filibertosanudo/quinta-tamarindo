"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { diaDeLaSemana, fechaCorta, fechaLarga, semanaCorta, sumarDias } from "@/lib/fechas";
import { archivoDeCalendario, descargarCalendario, enlaceComoLlegar } from "@/lib/calendario";
import { enlaceWhatsApp, negocio } from "@/lib/negocio";
import { solicitarDesdeSitio } from "@/lib/panel/almacen";
import { horaBonita } from "@/lib/panel/datos";
import { DIAS_DE_ESPERA, ESPACIOS, nombreTipo, pesos } from "@/lib/quinta";
import { textoDeCotizacion } from "./Cotizar";
import { useEvento } from "./Evento";

/** Los recorridos son de martes a viernes en la tarde y los sábados en la mañana. */
function horarios(dia: string): string[] {
  const d = diaDeLaSemana(dia);
  if (d === 6) return ["10:00", "11:00", "12:00"];
  if (d >= 2 && d <= 5) return ["17:00", "18:00", "19:00"];
  return [];
}

function diasDeRecorrido(hoy: string): string[] {
  const dias: string[] = [];
  for (let i = 1; dias.length < 6 && i < 14; i++) {
    const d = sumarDias(hoy, i);
    if (horarios(d).length) dias.push(d);
  }
  return dias;
}

const EJEMPLO: Record<string, string> = {
  boda: "Boda de Andrea y Luis",
  xv: "XV de Valeria",
  bautizo: "Bautizo de Mateo",
  cumple: "50 años de mi papá",
  empresa: "Posada de la empresa",
  graduacion: "Graduación de la prepa",
};

export function Recorrido() {
  const evento = useEvento();
  const { hoy, fecha, fechas, miEspera, tipo, invitados, espacio, paquete, extras, resultado } = evento;
  const id = useId();
  const [dia, setDia] = useState<string | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [errores, setErrores] = useState<string[]>([]);
  const [otraVez, setOtraVez] = useState(false);

  const ocupada = fecha && fechas?.get(fecha);
  const fechaDisponible = Boolean(fecha && fechas && (!ocupada || miEspera?.cotizacion.fecha === fecha));

  if (miEspera && !otraVez) {
    return (
      <Seccion>
        <div className="rounded-3xl bg-white p-6 sm:p-8" role="status">
          <p className="text-[15px] font-semibold text-hoja">Listo, te esperamos</p>
          <h3 className="mt-2 font-titulo text-3xl first-letter:uppercase">
            {fechaLarga(miEspera.cotizacion.fecha)} queda en espera para ti
          </h3>
          <p className="mt-3 text-lg text-tinta-suave">
            Nadie más la puede apartar hasta el {fechaLarga(miEspera.esperaHasta!)}. Tu recorrido es el{" "}
            {fechaLarga(miEspera.recorrido!.dia)} a las {horaBonita(miEspera.recorrido!.hora)}; ahí la apartas
            con el 30 % si te gusta.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
            <button
              type="button"
              onClick={() =>
                descargarCalendario(
                  "recorrido-quinta-tamarindo.ics",
                  archivoDeCalendario({
                    dia: miEspera.recorrido!.dia,
                    hora: miEspera.recorrido!.hora,
                    minutos: 45,
                    titulo: `Recorrido en ${negocio.nombre}`,
                    descripcion: `Para ${miEspera.festejado}, el ${fechaLarga(miEspera.cotizacion.fecha)}. La fecha está en espera hasta el ${fechaLarga(miEspera.esperaHasta!)}. Lleva tu cotización: se aparta con el 30 %.`,
                  }),
                )
              }
              className="min-h-11 underline decoration-2 underline-offset-4 hover:text-hoja"
            >
              Agregar a mi calendario
            </button>
            <a
              href={enlaceComoLlegar()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center underline decoration-2 underline-offset-4 hover:text-hoja"
            >
              Cómo llegar: {negocio.direccion.split(",")[0]}
            </a>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/panel/clientes#${miEspera.id}`}
              className="inline-flex min-h-12 items-center rounded-full bg-tinta px-6 font-semibold text-papel hover:bg-noche-2"
            >
              Verla en el panel de la quinta
            </Link>
            <button
              type="button"
              onClick={() => setOtraVez(true)}
              className="inline-flex min-h-12 items-center rounded-full border-2 border-tinta px-6 font-semibold hover:bg-papel"
            >
              Agendar otro recorrido
            </button>
          </div>
          <p className="mt-4 text-[14px] text-tinta-suave">
            En la demo, el panel muestra lo que vería la quinta al recibir tu solicitud.
          </p>
        </div>
      </Seccion>
    );
  }

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const nombre = String(datos.get("nombre") ?? "").trim();
    const telefono = String(datos.get("telefono") ?? "").replace(/\D/g, "");
    const festejado = String(datos.get("festejado") ?? "").trim();
    const faltan: string[] = [];
    if (!fechaDisponible) faltan.push("Elige una fecha libre en el calendario.");
    if (nombre.length < 2) faltan.push("Escribe tu nombre.");
    if (telefono.length !== 10) faltan.push("Escribe tu WhatsApp a 10 dígitos.");
    if (!dia || !hora) faltan.push("Elige el día y la hora del recorrido.");
    setErrores(faltan);
    if (faltan.length || !fecha || !dia || !hora || !resultado) return;

    const mensaje = `${textoDeCotizacion(evento)} Quiero conocer la quinta el ${fechaLarga(dia)} a las ${horaBonita(hora).replace(/\.$/, "")}. Soy ${nombre}.`;
    // La ventana se abre antes de guardar: algunos navegadores bloquean las que se abren después.
    window.open(enlaceWhatsApp(mensaje), "_blank", "noopener");
    solicitarDesdeSitio({
      nombre,
      telefono,
      festejado: festejado || `${nombreTipo(tipo)} de ${nombre.split(" ")[0]}`,
      cotizacion: { tipo, fecha, invitados, espacio, paquete, extras },
      recorrido: { dia, hora },
    });
    setOtraVez(false);
    setDia(null);
    setHora(null);
  };

  return (
    <Seccion>
      <form onSubmit={enviar} noValidate className="rounded-3xl bg-white p-6 sm:p-8">
        {fecha && resultado ? (
          <p className="rounded-2xl bg-papel p-4 text-[15px]">
            {fechaDisponible ? "Detenemos" : "Querías"} el <strong>{fechaLarga(fecha)}</strong> para{" "}
            {nombreTipo(tipo).toLowerCase()} de {invitados} invitados en{" "}
            {ESPACIOS[espacio].nombre.toLowerCase()}:{" "}
            <strong className="cifras">{pesos(resultado.total)}</strong>.{" "}
            {fechaDisponible ? (
              <a href="#fechas" className="underline underline-offset-4">
                Cambiar fecha
              </a>
            ) : (
              <>
                <span className="font-semibold text-rosa-oscuro">Esa fecha ya no está libre.</span>{" "}
                <a href="#fechas" className="underline underline-offset-4">
                  Elegir otra
                </a>
              </>
            )}
          </p>
        ) : (
          <div className="h-16 animate-pulse rounded-2xl bg-papel motion-reduce:animate-none" aria-hidden />
        )}

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">Tu nombre</span>
            <input
              name="nombre"
              autoComplete="name"
              className="min-h-12 rounded-xl border-2 border-papel-2 px-4 focus:border-tinta"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">Tu WhatsApp</span>
            <input
              name="telefono"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="667 123 4567"
              className="min-h-12 rounded-xl border-2 border-papel-2 px-4 focus:border-tinta"
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="font-semibold">
              ¿De quién es la fiesta? <span className="font-normal text-tinta-suave">(opcional)</span>
            </span>
            <input
              name="festejado"
              placeholder={EJEMPLO[tipo]}
              className="min-h-12 rounded-xl border-2 border-papel-2 px-4 focus:border-tinta"
            />
          </label>
        </div>

        <fieldset className="mt-6">
          <legend className="font-semibold">¿Cuándo vienes a conocer?</legend>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {hoy &&
              diasDeRecorrido(hoy).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={dia === d}
                  onClick={() => {
                    setDia(d);
                    setHora(null);
                  }}
                  className={`flex min-h-16 flex-col items-center justify-center rounded-xl border-2 text-[15px] ${
                    dia === d ? "border-tinta bg-tinta text-papel" : "border-papel-2 hover:border-tinta-suave"
                  }`}
                >
                  <span aria-hidden className="capitalize">
                    {semanaCorta(d)}
                  </span>
                  <span aria-hidden className="font-semibold">
                    {fechaCorta(d)}
                  </span>
                  <span className="sr-only">{fechaLarga(d)}</span>
                </button>
              ))}
          </div>
          {dia && (
            <div
              className="mt-3 flex flex-wrap gap-2"
              role="group"
              aria-label={`Hora del ${fechaLarga(dia)}`}
            >
              {horarios(dia).map((h) => (
                <button
                  key={h}
                  type="button"
                  aria-pressed={hora === h}
                  onClick={() => setHora(h)}
                  className={`min-h-11 rounded-full border-2 px-5 text-[15px] ${
                    hora === h
                      ? "border-tinta bg-tinta text-papel"
                      : "border-papel-2 hover:border-tinta-suave"
                  }`}
                >
                  {horaBonita(h)}
                </button>
              ))}
            </div>
          )}
        </fieldset>

        {errores.length > 0 && (
          <ul
            id={`${id}-errores`}
            role="alert"
            className="mt-6 space-y-1 rounded-2xl bg-rosa/10 p-4 text-[15px] text-rosa-oscuro"
          >
            {errores.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}

        <button
          type="submit"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-rosa px-6 font-semibold text-white hover:bg-rosa-oscuro sm:w-auto"
        >
          Agendar recorrido por WhatsApp
        </button>
        <p className="mt-3 text-[14px] text-tinta-suave">
          Se abre WhatsApp con tu cotización ya escrita y te confirmamos el recorrido en menos de 15 minutos
          (de 9 de la mañana a 9 de la noche). La fecha queda en espera {DIAS_DE_ESPERA} días, sin pagar nada.
        </p>
      </form>
    </Seccion>
  );
}

function Seccion({ children }: { children: React.ReactNode }) {
  return (
    <section id="recorrido" className="scroll-mt-4 px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <h2 className="font-titulo text-4xl sm:text-5xl">Ven a conocerla</h2>
          <p className="mt-4 text-lg text-tinta-suave">
            Las fotos no dicen cómo se siente el jardín de noche. Agenda un recorrido de media hora: te
            enseñamos los dos espacios, la cocina y el cuarto de la novia, y te detenemos la fecha mientras lo
            piensas.
          </p>
          <ol className="mt-8 space-y-5">
            {[
              ["Detenemos tu fecha", `Nadie más la puede apartar por ${DIAS_DE_ESPERA} días.`],
              ["Vienes al recorrido", "Con quien decida contigo; dura media hora."],
              ["Apartas si te gusta", "Con el 30 %; el resto en los abonos que quieras."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foco font-titulo text-lg text-noche">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-semibold">{t}</span>
                  <span className="block text-tinta-suave">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        {children}
      </div>
    </section>
  );
}
