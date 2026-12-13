"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { diaDeLaSemana, diasEntre, fechaCorta, fechaLarga, fechaRelativa, sumarDias } from "@/lib/fechas";
import {
  agendarRecorrido,
  agregarNota,
  moverEtapa,
  quitarPago,
  registrarPago,
  usePanel,
} from "@/lib/panel/almacen";
import {
  ETAPAS,
  estadoDelPlan,
  FORMAS_PAGO,
  NOMBRE_ORIGEN,
  horaBonita,
  liquidarAntes,
  mapaDeFechas,
  pagado,
  saldo,
  seLibero,
  type Cliente,
  type Etapa,
  type FormaPago,
} from "@/lib/panel/datos";
import { APARTADO, ESPACIOS, EXTRAS, nombrePaquete, nombreTipo, pesos } from "@/lib/quinta";
import { Avance, EtiquetaEtapa, firma, primerNombre, telefonoBonito, whatsappA } from "./comun";

export function Detalle({ c, hoy }: { c: Cliente; hoy: string }) {
  const montoRef = useRef<HTMLInputElement>(null);
  return (
    <article>
      <header>
        <EtiquetaEtapa etapa={c.etapa} />
        <h2 className="mt-2 font-titulo text-3xl leading-tight">{c.festejado}</h2>
        <p className="mt-1 text-[15px] text-tinta-suave">
          {c.nombre},{" "}
          <a
            href={`tel:+52${c.telefono}`}
            className="cifras font-semibold text-tinta underline underline-offset-4"
          >
            {telefonoBonito(c.telefono)}
          </a>
        </p>
        <p className="text-[15px] text-tinta-suave">
          Llegó por {NOMBRE_ORIGEN[c.origen].toLowerCase()}, el {fechaCorta(c.creado)}
        </p>
      </header>

      <Evento c={c} />
      <SiguientePaso c={c} hoy={hoy} alApartar={() => montoRef.current?.focus()} />
      <Pagos c={c} hoy={hoy} montoRef={montoRef} />
      {c.etapa === "aparto" && <PlanAbonos c={c} hoy={hoy} />}
      <CambiarEtapa c={c} />
      <Notas c={c} />
    </article>
  );
}

function Evento({ c }: { c: Cliente }) {
  const q = c.cotizacion;
  const extras = q.extras.map((e) => EXTRAS.find((x) => x.id === e)!.nombre);
  return (
    <section aria-label="El evento" className="mt-6 border-y-2 border-tinta py-5">
      <p className="font-titulo text-2xl first-letter:uppercase">{fechaLarga(q.fecha)}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[15px]">
        <div>
          <dt className="text-tinta-suave">Evento</dt>
          <dd className="font-semibold">{nombreTipo(q.tipo)}</dd>
        </div>
        <div>
          <dt className="text-tinta-suave">Invitados</dt>
          <dd className="cifras font-semibold">{q.invitados}</dd>
        </div>
        <div>
          <dt className="text-tinta-suave">Espacio</dt>
          <dd className="font-semibold">{ESPACIOS[q.espacio].nombre}</dd>
        </div>
        <div>
          <dt className="text-tinta-suave">Paquete</dt>
          <dd className="font-semibold">{nombrePaquete(q.paquete)}</dd>
        </div>
        {extras.length > 0 && (
          <div className="col-span-2">
            <dt className="text-tinta-suave">Extras</dt>
            <dd className="font-semibold">{extras.join(", ")}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}

const claseBoton =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[15px] font-semibold";

function SiguientePaso({ c, hoy, alApartar }: { c: Cliente; hoy: string; alApartar: () => void }) {
  const id = useId();
  const datos = usePanel();
  const libre = Boolean(c.avisarSiSeLibera && datos && seLibero(c, mapaDeFechas(datos, hoy)));
  const nombre = primerNombre(c.nombre);
  const fecha = fechaLarga(c.cotizacion.fecha);
  const falta = saldo(c);
  const limite = liquidarAntes(c);

  let titulo = "";
  let texto = "";
  let mensaje = "";
  let accion: React.ReactNode = null;

  switch (c.etapa) {
    case "cotizo":
      if (c.avisarSiSeLibera) {
        titulo = libre ? "Se liberó su fecha" : "Lista de espera";
        texto = libre
          ? `El ${fecha} ya está libre y lo pidió antes que nadie. Avísale hoy e invítalo al recorrido para detenérsela.`
          : `Quiere el ${fecha}, que está tomado. Si se libera, aparece aquí; mientras, ofrécele las fechas cercanas.`;
        mensaje = libre
          ? `Hola ${nombre}, ¡buenas noticias! Se liberó el ${fecha} que querías para tu evento. Te lo podemos detener tres días sin pagar nada mientras vienes a conocer la quinta. ¿Te queda venir esta semana?`
          : `Hola ${nombre}, recibimos tu mensaje. El ${fecha} sigue tomado, pero si se libera te avisamos a ti primero. Mientras, ¿te interesa ver otras fechas cercanas? Te las paso con su precio.`;
        accion = libre ? <FormaRecorrido c={c} hoy={hoy} /> : null;
        break;
      }
      titulo = "Invitarlo al recorrido";
      texto = c.esperaHasta
        ? `Tiene la fecha en espera hasta el ${fechaLarga(c.esperaHasta)}. Si no viene, se libera sola.`
        : "Todavía no ha venido a conocer. Agenda el recorrido para que no se enfríe.";
      mensaje = `Hola ${nombre}, gracias por cotizar con nosotros el ${fecha} (${pesos(c.total)}). ¿Te queda venir a conocer la quinta esta semana? Tenemos recorridos de martes a viernes en la tarde y el sábado en la mañana.`;
      accion = <FormaRecorrido c={c} hoy={hoy} />;
      break;
    case "recorrido": {
      const paso = c.recorrido && c.recorrido.dia < hoy;
      titulo = paso ? "¿Cómo le fue en el recorrido?" : "Recorrido agendado";
      texto = c.recorrido
        ? `${paso ? "Vino" : "Viene"} ${fechaRelativa(c.recorrido.dia, hoy)} a las ${horaBonita(c.recorrido.hora).replace(/\.$/, "")}.${
            paso ? " Si apartó, registra el pago abajo; si no, márcalo como que no siguió." : ""
          }`
        : "";
      mensaje = paso
        ? `Hola ${nombre}, gracias por venir a conocer la quinta. ¿Qué les pareció? El ${fecha} sigue libre; lo apartas con ${pesos(Math.round((c.total * APARTADO) / 100) * 100)}.`
        : `Hola ${nombre}, te esperamos ${fechaRelativa(c.recorrido!.dia, hoy)} a las ${horaBonita(c.recorrido!.hora)} en la quinta. Si cambia algo, avísanos por aquí.`;
      accion = paso && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={alApartar}
            className={`${claseBoton} bg-tinta text-papel hover:bg-noche-2`}
          >
            Apartó: registrar el pago
          </button>
        </div>
      );
      break;
    }
    case "aparto": {
      const plan = estadoDelPlan(c, hoy);
      if (limite >= hoy && plan?.atraso && plan.vencidoDesde) {
        titulo = `Abono atrasado: ${pesos(plan.atraso)}`;
        texto = `Su abono del ${fechaLarga(plan.vencidoDesde)} no ha llegado. En total faltan ${pesos(falta)}, a liquidar a más tardar el ${fechaLarga(limite)}.`;
        mensaje = `Hola ${nombre}, ¿cómo vas con los preparativos del ${fecha}? Te recuerdo el abono del ${fechaLarga(plan.vencidoDesde)} por ${pesos(plan.atraso)}. Puedes abonar por transferencia, tarjeta o en efectivo en la quinta. Si necesitas mover las fechas de los abonos, dime y lo acomodamos.`;
        break;
      }
      titulo = limite < hoy ? "El saldo está vencido" : "Falta liquidar";
      texto = `Faltan ${pesos(falta)}. Se liquida a más tardar el ${fechaLarga(limite)}${
        limite < hoy
          ? `: se pasó ${diasEntre(limite, hoy) === 1 ? "ayer" : `hace ${diasEntre(limite, hoy)} días`}.`
          : `, ${fechaRelativa(limite, hoy)}.`
      }${plan?.siguiente ? ` Su siguiente abono es de ${pesos(plan.siguiente.monto)}, ${fechaRelativa(plan.siguiente.dia, hoy)}.` : ""}`;
      mensaje = plan?.siguiente
        ? `Hola ${nombre}, te recuerdo tu abono de ${pesos(plan.siguiente.monto)} para el ${fecha}, ${fechaRelativa(plan.siguiente.dia, hoy)}. Puedes abonar por transferencia, tarjeta o en efectivo en la quinta.`
        : `Hola ${nombre}, te recuerdo que para el ${fecha} el saldo de ${pesos(falta)} se liquida a más tardar el ${fechaLarga(limite)}. Puedes abonar por transferencia, tarjeta o en efectivo en la quinta.`;
      break;
    }
    case "liquidado":
      titulo = "Todo pagado";
      texto = `El evento es ${fechaRelativa(c.cotizacion.fecha, hoy)}. Una semana antes se confirman invitados, horario y menú.`;
      mensaje = `Hola ${nombre}, ya casi es el ${fecha}. ¿Me confirmas cuántos invitados llegan, la hora de entrada y si hay algún cambio en el menú?`;
      break;
    case "realizado":
      titulo = "Evento hecho";
      texto = "Un mensaje de agradecimiento con el enlace para dejar reseña trae a los siguientes clientes.";
      mensaje = `Hola ${nombre}, gracias por celebrar con nosotros. Si les gustó, nos ayudaría mucho una reseña en Google; y si alguien de la familia tiene un evento, con gusto lo atendemos.`;
      break;
    case "perdido":
      titulo = "No siguió";
      texto = c.motivo ? `Motivo: ${c.motivo}.` : "Sin motivo anotado.";
      break;
  }

  return (
    <section aria-labelledby={`${id}-t`} className="mt-6 rounded-2xl bg-white p-5">
      <p className="text-[14px] text-tinta-suave">Siguiente paso</p>
      <h3 id={`${id}-t`} className="font-titulo text-2xl">
        {titulo}
      </h3>
      {texto && <p className="mt-1">{texto}</p>}
      <div className="mt-4 flex flex-col gap-3">
        {accion}
        {mensaje && (
          <a
            href={whatsappA(c.telefono, mensaje + firma())}
            target="_blank"
            rel="noopener"
            className={`${claseBoton} self-start border-2 border-tinta hover:bg-papel`}
          >
            Escribirle por WhatsApp
          </a>
        )}
      </div>
    </section>
  );
}

function horasDe(dia: string) {
  return diaDeLaSemana(dia) === 6 ? ["10:00", "11:00", "12:00"] : ["17:00", "18:00", "19:00"];
}

function FormaRecorrido({ c, hoy }: { c: Cliente; hoy: string }) {
  const id = useId();
  const [dia, setDia] = useState(sumarDias(hoy, 1));
  const [hora, setHora] = useState("18:00");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        agendarRecorrido(c.id, dia, hora);
      }}
      className="flex flex-wrap items-end gap-3"
    >
      <label className="flex flex-col gap-1 text-[15px]">
        <span className="font-semibold">Recorrido</span>
        <input
          id={`${id}-dia`}
          type="date"
          min={hoy}
          value={dia}
          onChange={(e) => {
            setDia(e.target.value);
            setHora(horasDe(e.target.value)[1]);
          }}
          className="min-h-11 rounded-xl border-2 border-papel-2 px-3"
        />
      </label>
      <label className="flex flex-col gap-1 text-[15px]">
        <span className="font-semibold">Hora</span>
        <select
          value={hora}
          onChange={(e) => setHora(e.target.value)}
          className="min-h-11 rounded-xl border-2 border-papel-2 px-3"
        >
          {horasDe(dia).map((h) => (
            <option key={h} value={h}>
              {horaBonita(h)}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className={`${claseBoton} bg-tinta text-papel hover:bg-noche-2`}>
        Agendar recorrido
      </button>
    </form>
  );
}

/** El plan de abonos de quien ya apartó: lo cubierto, lo vencido y lo que sigue. */
function PlanAbonos({ c, hoy }: { c: Cliente; hoy: string }) {
  const id = useId();
  const plan = estadoDelPlan(c, hoy);
  if (!plan || !plan.abonos.length) return null;
  return (
    <section aria-labelledby={`${id}-t`} className="mt-8">
      <h3 id={`${id}-t`} className="font-titulo text-2xl">
        Plan de abonos
      </h3>
      <p className="mt-1 text-[15px] text-tinta-suave">
        Un abono cada mes desde que apartó, hasta el {fechaLarga(liquidarAntes(c))}.
      </p>
      <table className="mt-3 w-full text-[15px]">
        <caption className="sr-only">Abonos del plan y su estado</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col">Monto</th>
            <th scope="col">Estado</th>
          </tr>
        </thead>
        <tbody className="cifras">
          {plan.abonos.map((a) => (
            <tr key={a.dia} className="border-b border-papel-2">
              <th scope="row" className="py-2 text-left font-normal">
                {fechaCorta(a.dia)}
              </th>
              <td className="py-2 text-right">{pesos(a.monto)}</td>
              <td className="py-2 pl-4 text-right">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${
                    a.cubierto
                      ? "bg-hoja/15 text-hoja"
                      : a.vencido
                        ? "bg-rosa/15 text-rosa-oscuro"
                        : "bg-papel-2"
                  }`}
                >
                  {a.cubierto ? "Pagado" : a.vencido ? "Atrasado" : "Pendiente"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Pagos({
  c,
  hoy,
  montoRef,
}: {
  c: Cliente;
  hoy: string;
  montoRef: React.RefObject<HTMLInputElement | null>;
}) {
  const id = useId();
  const total = c.total;
  const lleva = pagado(c);
  const falta = saldo(c);
  const sugerido = c.pagos.length === 0 ? Math.round((total * APARTADO) / 100) * 100 : falta;
  const [monto, setMonto] = useState(String(sugerido));
  const [forma, setForma] = useState<FormaPago>("transferencia");
  const [error, setError] = useState("");
  const limite = liquidarAntes(c);
  const puedePagar = falta > 0 && c.etapa !== "perdido" && c.etapa !== "realizado";

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const n = Math.round(Number(monto.replace(/[^\d.]/g, "")));
    if (!n || n <= 0) return setError("Escribe cuánto pagó.");
    if (n > falta) return setError(`Es más de lo que falta (${pesos(falta)}).`);
    setError("");
    registrarPago(c.id, n, forma);
    setMonto(String(falta - n > 0 ? falta - n : 0));
  };

  const recibo = (montoPago: number, diaPago: string) =>
    `Hola ${primerNombre(c.nombre)}, recibimos tu pago de ${pesos(montoPago)} el ${fechaLarga(diaPago)} para el ${fechaLarga(
      c.cotizacion.fecha,
    )}. Llevas ${pesos(lleva)} de ${pesos(total)}${falta > 0 ? `; faltan ${pesos(falta)}, a liquidar antes del ${fechaLarga(limite)}` : ". Ya quedó liquidado"}.`;

  return (
    <section aria-labelledby={`${id}-t`} className="mt-8">
      <h3 id={`${id}-t`} className="font-titulo text-2xl">
        Pagos
      </h3>
      <p className="mt-2 flex flex-wrap justify-between gap-x-4 text-[15px]">
        <span>
          Pagado <strong className="cifras">{pesos(lleva)}</strong> de{" "}
          <span className="cifras">{pesos(total)}</span>
        </span>
        {falta > 0 ? (
          <span
            className={
              limite < hoy && c.etapa === "aparto" ? "font-semibold text-rosa-oscuro" : "text-tinta-suave"
            }
          >
            Faltan <span className="cifras">{pesos(falta)}</span>
          </span>
        ) : (
          <span className="font-semibold text-hoja">Liquidado</span>
        )}
      </p>
      <div className="mt-2">
        <Avance pagado={lleva} total={total} alto="h-3" />
      </div>

      {c.pagos.length > 0 && (
        <ul className="mt-4 divide-y divide-papel-2 border-y border-papel-2">
          {[...c.pagos].reverse().map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5 text-[15px]"
            >
              <span>
                <span className="cifras font-semibold">{pesos(p.monto)}</span>{" "}
                <span className="text-tinta-suave">
                  en {p.forma}, el {fechaCorta(p.dia)}
                </span>
              </span>
              <span className="flex gap-4">
                <a
                  href={whatsappA(c.telefono, recibo(p.monto, p.dia) + firma())}
                  target="_blank"
                  rel="noopener"
                  className="font-semibold underline underline-offset-4"
                >
                  Mandar recibo
                </a>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Quitar el pago de ${pesos(p.monto)}?`)) quitarPago(c.id, p.id);
                  }}
                  className="text-tinta-suave underline underline-offset-4"
                >
                  Quitar
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {puedePagar && (
        <form
          onSubmit={enviar}
          noValidate
          className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4"
        >
          <label className="flex flex-col gap-1 text-[15px]">
            <span className="font-semibold">{c.pagos.length === 0 ? "Apartado" : "Abono"}</span>
            <span className="flex items-center rounded-xl border-2 border-papel-2 focus-within:border-tinta">
              <span className="pl-3 text-tinta-suave" aria-hidden>
                $
              </span>
              <input
                ref={montoRef}
                inputMode="numeric"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="cifras min-h-11 w-32 rounded-xl px-2 outline-none"
              />
            </span>
          </label>
          <label className="flex flex-col gap-1 text-[15px]">
            <span className="font-semibold">Forma</span>
            <select
              value={forma}
              onChange={(e) => setForma(e.target.value as FormaPago)}
              className="min-h-11 rounded-xl border-2 border-papel-2 px-3 capitalize"
            >
              {FORMAS_PAGO.map((f) => (
                <option key={f} value={f}>
                  {f[0].toUpperCase() + f.slice(1)}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className={`${claseBoton} bg-hoja text-white hover:bg-tinta`}>
            Registrar pago
          </button>
          {error && (
            <p id={`${id}-error`} role="alert" className="w-full text-[15px] font-semibold text-rosa-oscuro">
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  );
}

function CambiarEtapa({ c }: { c: Cliente }) {
  const id = useId();
  return (
    <section aria-labelledby={`${id}-t`} className="mt-8">
      <h3 id={`${id}-t`} className="font-titulo text-2xl">
        Mover a otra etapa
      </h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {ETAPAS.map((e) => (
          <button
            key={e.id}
            type="button"
            aria-pressed={c.etapa === e.id}
            onClick={() => {
              if (e.id === c.etapa) return;
              if (e.id === "perdido") {
                const motivo = prompt("¿Por qué no siguió?") ?? "";
                moverEtapa(c.id, e.id, motivo.trim());
              } else moverEtapa(c.id, e.id as Etapa);
            }}
            className={`min-h-11 rounded-full border-2 border-tinta px-4 text-[15px] font-semibold ${
              c.etapa === e.id ? "bg-tinta text-papel" : "hover:bg-white"
            }`}
          >
            {e.nombre}
          </button>
        ))}
      </div>
    </section>
  );
}

function Notas({ c }: { c: Cliente }) {
  const id = useId();
  const [texto, setTexto] = useState("");
  return (
    <section aria-labelledby={`${id}-t`} className="mt-8">
      <h3 id={`${id}-t`} className="font-titulo text-2xl">
        Notas
      </h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!texto.trim()) return;
          agregarNota(c.id, texto.trim());
          setTexto("");
        }}
        className="mt-3 flex gap-2"
      >
        <label htmlFor={`${id}-nota`} className="sr-only">
          Nueva nota
        </label>
        <input
          id={`${id}-nota`}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Qué platicaron, qué falta…"
          className="min-h-11 flex-1 rounded-xl border-2 border-papel-2 bg-white px-3 focus:border-tinta"
        />
        <button type="submit" className={`${claseBoton} bg-tinta text-papel hover:bg-noche-2`}>
          Guardar
        </button>
      </form>
      <ul className="mt-4 space-y-3">
        {c.notas.map((n) => (
          <li key={n.id} className="text-[15px]">
            <span className="text-tinta-suave">{fechaCorta(n.dia)}: </span>
            <span className={n.sistema ? "text-tinta-suave" : ""}>{n.texto}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
