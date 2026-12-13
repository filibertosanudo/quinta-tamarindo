import Link from "next/link";
import { CALOR, NOCHE_POR_MES } from "@/lib/clima";
import { negocio } from "@/lib/negocio";
import { APARTADO, DIAS_DE_ESPERA, DIAS_PARA_LIQUIDAR, ESPACIOS } from "@/lib/quinta";
import { Logo } from "./Marca";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGOS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** La temperatura a las nueve de la noche, mes por mes: decide entre jardín y salón. */
function NochesDelAnio() {
  const max = 34;
  const min = 14;
  const alto = (t: number) => ((t - min) / (max - min)) * 100;
  return (
    <figure className="mt-8">
      <div className="relative h-48" aria-hidden>
        <div
          className="absolute inset-x-0 border-t-2 border-dashed border-rosa"
          style={{ bottom: `${alto(CALOR)}%` }}
        >
          <span className="absolute -top-6 left-0 bg-papel pr-2 text-[13px] font-semibold text-rosa-oscuro">
            {CALOR}&nbsp;°C: mejor el salón
          </span>
        </div>
        <div className="absolute inset-0 flex items-end gap-1 sm:gap-2">
          {NOCHE_POR_MES.map((t, i) => (
            <div key={MESES[i]} className="flex h-full flex-1 flex-col justify-end">
              <span className="cifras mb-1 text-center text-[12px] text-tinta-suave sm:text-[13px]">
                {t}°
              </span>
              <div
                className={`rounded-t-[4px] ${t >= CALOR ? "bg-tamarindo" : "bg-hoja"}`}
                style={{ height: `${alto(t)}%` }}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex gap-1 sm:gap-2" aria-hidden>
        {MESES.map((m) => (
          <span key={m} className="flex-1 text-center text-[12px] text-tinta-suave sm:text-[13px]">
            {m}
          </span>
        ))}
      </div>
      <figcaption className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-tinta-suave">
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-[3px] bg-hoja" aria-hidden /> Noche fresca para el jardín
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-[3px] bg-tamarindo" aria-hidden /> Noche de calor
        </span>
        <span>Temperatura típica a las 9 de la noche en Culiacán, aproximada.</span>
      </figcaption>
      <div className="sr-only">
        <table>
          <caption>Temperatura típica a las 9 de la noche en Culiacán por mes</caption>
          <tbody>
            {NOCHE_POR_MES.map((t, i) => (
              <tr key={i}>
                <th scope="row">{MESES_LARGOS[i]}</th>
                <td>
                  {t} °C{t >= CALOR ? ", conviene el salón" : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

export function Lugar() {
  return (
    <section id="lugar" className="scroll-mt-4 px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="font-titulo text-4xl sm:text-5xl">¿Jardín o salón?</h2>
          <p className="mt-4 text-lg text-tinta-suave">
            Depende del mes. De noviembre a abril las noches de Culiacán son para el jardín; de junio a
            septiembre, a las nueve de la noche sigue haciendo calor y el salón con clima se agradece.
          </p>
          <NochesDelAnio />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <article className="rounded-3xl bg-white p-6 sm:p-7">
            <h3 className="font-titulo text-2xl">{ESPACIOS.jardin.nombre}</h3>
            <p className="mt-1 text-[15px] font-semibold text-hoja">
              Hasta {ESPACIOS.jardin.capacidad} invitados
            </p>
            <p className="mt-3 text-tinta-suave">
              Cuatro tamarindos de más de cuarenta años, pasto natural y guirnaldas de foco de árbol a árbol.
              La pista va al centro y la ceremonia, al fondo, con la puesta de sol detrás de los novios.
            </p>
          </article>
          <article className="rounded-3xl bg-white p-6 sm:p-7">
            <h3 className="font-titulo text-2xl">{ESPACIOS.salon.nombre}</h3>
            <p className="mt-1 text-[15px] font-semibold text-hoja">
              Hasta {ESPACIOS.salon.capacidad} invitados
            </p>
            <p className="mt-3 text-tinta-suave">
              Techado, con clima central y ventanales al jardín. Si llueve en temporada de aguas, el evento
              del jardín se pasa aquí sin costo, aunque no lo hayas contratado.
            </p>
          </article>
          <article className="rounded-3xl bg-white p-6 sm:col-span-2 sm:p-7 lg:col-span-1">
            <h3 className="font-titulo text-2xl">En los dos</h3>
            <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-tinta-suave sm:grid-cols-2">
              <li>Estacionamiento para 120 autos</li>
              <li>Planta de luz propia</li>
              <li>Cocina para tu banquetera</li>
              <li>Cuarto para la novia o la quinceañera</li>
              <li>Baños con aire acondicionado</li>
              <li>Música hasta las 2 de la mañana</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

const PREGUNTAS: { p: string; r: string }[] = [
  {
    p: "¿Cómo aparto la fecha?",
    r: `Con el ${APARTADO * 100} % del total, en transferencia, tarjeta o efectivo. Si todavía no conoces la quinta, agenda un recorrido: te detenemos la fecha ${DIAS_DE_ESPERA} días sin pagar nada mientras vienes.`,
  },
  {
    p: "¿Cuándo se liquida?",
    r: `${DIAS_PARA_LIQUIDAR} días antes del evento. Entre el apartado y esa fecha abonas lo que quieras, cuando quieras; en el recibo de cada pago va lo que llevas y lo que falta.`,
  },
  {
    p: "¿Puedo cambiar la fecha?",
    r: "Una vez sin costo, si avisas con más de 90 días y la nueva fecha está libre. El apartado no se reembolsa, pero se respeta para cualquier otra fecha dentro de un año.",
  },
  {
    p: "¿Se puede traer banda?",
    r: "Sí. Banda, mariachi, norteño o grupo versátil, hasta las 2 de la mañana. El escenario tiene corriente para su equipo y la pista aguanta tambora.",
  },
  {
    p: "¿Puedo traer mi propia banquetera o mi pastel?",
    r: "Con el paquete de solo el lugar, sí: la cocina está a su disposición. Pastel, mesa de dulces y bebida los puedes traer con cualquier paquete, sin descorche.",
  },
  {
    p: "¿Qué pasa si llueve?",
    r: "Si tu evento es en el jardín y llueve, lo pasamos al salón sin costo, siempre que tus invitados quepan. Para fechas de julio a septiembre te lo dejamos apartado de una vez.",
  },
];

export function Preguntas() {
  return (
    <section id="preguntas" className="scroll-mt-4 bg-papel-2 px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-titulo text-4xl sm:text-5xl">Lo que todos preguntan</h2>
        <div className="mt-8 divide-y divide-tinta/15 border-y border-tinta/15">
          {PREGUNTAS.map(({ p, r }) => (
            <details key={p} className="group">
              <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-3 text-lg font-semibold">
                {p}
                <span
                  aria-hidden
                  className="text-2xl transition group-open:rotate-45 motion-reduce:transition-none"
                >
                  +
                </span>
              </summary>
              <p className="pb-5 text-tinta-suave">{r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pie() {
  return (
    <footer className="de-noche bg-noche px-5 py-14 text-papel sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="font-titulo text-2xl">{negocio.nombre}</span>
          </div>
          <p className="mt-4 max-w-[40ch] text-papel/75">{negocio.direccion}</p>
          <p className="mt-2 text-papel/75">Recorridos {negocio.horarioRecorridos}.</p>
        </div>
        <div>
          <h2 className="font-semibold">Contacto</h2>
          <ul className="mt-3 space-y-2 text-papel/80">
            <li>
              <a href={`tel:+52${negocio.telefono.replaceAll(" ", "")}`} className="hover:text-foco">
                {negocio.telefono}
              </a>
            </li>
            <li>
              <a
                href={`https://wa.me/${negocio.whatsapp}`}
                target="_blank"
                rel="noopener"
                className="hover:text-foco"
              >
                WhatsApp
              </a>
            </li>
          </ul>
        </div>
        <div className="text-[14px] text-papel/65">
          <p>
            Quinta Tamarindo es un negocio ficticio, igual que sus eventos, precios y clientes: es una
            demostración de lo que se le puede construir a una quinta o salón real.
          </p>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/panel" className="underline underline-offset-4 hover:text-foco">
              Entrar al panel de la quinta
            </Link>
            <a href={negocio.codigoFuente} className="underline underline-offset-4 hover:text-foco">
              Código del sitio
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
