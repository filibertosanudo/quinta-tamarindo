import Image, { type StaticImageData } from "next/image";
import banquete from "@/public/fotos/banquete.jpg";
import ceremonia from "@/public/fotos/ceremonia.jpg";
import llegada from "@/public/fotos/llegada.jpg";
import mesaLarga from "@/public/fotos/mesa-larga.jpg";
import pareja from "@/public/fotos/pareja.jpg";
import ramo from "@/public/fotos/ramo.jpg";
import salon from "@/public/fotos/salon.jpg";

type Foto = { src: StaticImageData; alt: string; pie: string; clase: string };

// El orden es el de la noche: ceremonia, salida, mesas, banquete, el salón y la fiesta.
const FOTOS: Foto[] = [
  {
    src: ceremonia,
    alt: "Pasillo de la ceremonia con sillas doradas y arreglos de flores blancas y rosas",
    pie: "La ceremonia en el jardín",
    clase: "col-span-2 row-span-2 lg:col-span-2",
  },
  {
    src: llegada,
    alt: "Los novios salen de la ceremonia entre invitados que les avientan arroz",
    pie: "La salida de los novios",
    clase: "col-span-2 lg:col-span-2",
  },
  {
    src: mesaLarga,
    alt: "Mesa imperial con mantel blanco, servilletas a cuadros y flores de campo",
    pie: "Mesas redondas o imperiales",
    clase: "",
  },
  {
    src: banquete,
    alt: "Mesa de buffet con platos calientes, ensaladas y pan",
    pie: "Banquete y taquiza",
    clase: "",
  },
  {
    src: salon,
    alt: "El salón techado con candiles, telas blancas y focos en las paredes de madera",
    pie: "El salón, con clima, para 210",
    clase: "col-span-2",
  },
  {
    src: ramo,
    alt: "La novia está a punto de aventar el ramo y sus amigas esperan detrás",
    pie: "El jardín, para 350",
    clase: "col-span-2",
  },
];

/** Las fotos: lo que una pareja necesita imaginar antes de pedir precio. */
export function Galeria() {
  return (
    <section id="galeria" className="scroll-mt-4 px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-titulo text-4xl sm:text-5xl">Así se vive una noche aquí</h2>
            <p className="mt-4 max-w-[52ch] text-lg text-tinta-suave">
              De la ceremonia al atardecer a la taquiza de la una de la mañana, todo pasa en el mismo lugar y
              nadie tiene que manejar.
            </p>
          </div>
          <a
            href="#recorrido"
            className="inline-flex min-h-12 shrink-0 items-center justify-center self-start rounded-full border-2 border-tinta px-6 font-semibold hover:bg-tinta hover:text-papel sm:self-auto"
          >
            Verla en persona
          </a>
        </div>
        <ul className="mt-10 grid auto-rows-[9.5rem] grid-cols-2 gap-2 sm:auto-rows-[13rem] sm:gap-3 lg:grid-cols-4">
          {FOTOS.map((f, i) => (
            <li key={f.pie} className={`group relative overflow-hidden rounded-2xl bg-papel-2 ${f.clase}`}>
              <Image
                src={f.src}
                alt={f.alt}
                fill
                placeholder="blur"
                sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
              <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-noche/85 to-transparent px-3 pt-10 pb-2.5 text-[14px] font-semibold text-papel sm:px-4 sm:text-[15px]">
                {f.pie}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const OPINIONES = [
  {
    texto:
      "Cotizamos en el sitio un domingo en la noche y el martes ya estábamos haciendo el recorrido. Nos cobraron exactamente lo que nos salió.",
    quien: "Daniela y Omar",
    evento: "Boda en el jardín, 180 invitados",
  },
  {
    texto:
      "Los XV de mi hija fueron en julio y nadie sufrió el calor: el salón estuvo fresco toda la noche y la pista nunca se vació.",
    quien: "Lorena, mamá de Regina",
    evento: "XV años en el salón, 210 invitados",
  },
  {
    texto:
      "Pagamos en cuatro abonos y siempre supimos cuánto faltaba. El recibo nos llegaba por WhatsApp el mismo día.",
    quien: "Héctor y Mariana",
    evento: "Boda en el jardín, 280 invitados",
  },
];

/** Lo que dicen quienes ya hicieron su fiesta aquí. */
export function Opiniones() {
  return (
    <section aria-labelledby="opiniones-titulo" className="bg-papel-2/60 px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
        <div className="relative hidden overflow-hidden rounded-3xl lg:block">
          <Image
            src={pareja}
            alt="Unos novios caminan riéndose bajo una palmera al atardecer"
            fill
            placeholder="blur"
            sizes="26rem"
            className="object-cover"
          />
        </div>
        <div>
          <h2 id="opiniones-titulo" className="font-titulo text-4xl sm:text-5xl">
            Lo que nos dicen después
          </h2>
          <p className="mt-4 flex items-center gap-2 text-lg text-tinta-suave">
            <span className="flex text-tamarindo" aria-hidden>
              {Array.from({ length: 5 }, (_, i) => (
                <svg key={i} viewBox="0 0 20 20" className="size-5">
                  <path
                    fill="currentColor"
                    d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z"
                  />
                </svg>
              ))}
            </span>
            4.9 de 5 en Google, con 186 reseñas.
          </p>
          <ul className="mt-8 space-y-4">
            {OPINIONES.map((o) => (
              <li key={o.quien} className="rounded-2xl bg-white p-6">
                <blockquote>
                  <p className="text-lg leading-relaxed">“{o.texto}”</p>
                </blockquote>
                <p className="mt-4 text-[15px]">
                  <span className="font-semibold">{o.quien}</span>
                  <span className="block text-tinta-suave">{o.evento}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
