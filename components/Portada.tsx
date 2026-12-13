import Image from "next/image";
import portada from "@/public/fotos/portada.jpg";
import { AvisoDeFechas } from "./Inicio";
import { Encabezado } from "./Marca";

/** Lo primero que se ve: una noche en la quinta, la promesa y por qué creerla. */
export function Portada() {
  return (
    <div id="portada" className="relative isolate overflow-hidden bg-noche text-papel">
      <Image
        src={portada}
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        placeholder="blur"
        className="-z-20 object-cover object-[62%_35%]"
      />
      {/* Oscurece de arriba hacia abajo para leer el texto y unirse con el calendario. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(15_38_32/0.82)_0%,rgb(15_38_32/0.55)_38%,rgb(15_38_32/0.78)_72%,#0f2620_100%)] sm:bg-[linear-gradient(90deg,rgb(15_38_32/0.9)_0%,rgb(15_38_32/0.6)_48%,rgb(15_38_32/0.15)_100%),linear-gradient(180deg,transparent_70%,#0f2620_100%)]"
      />
      <Encabezado />
      <section
        aria-labelledby="portada-titulo"
        className="mx-auto max-w-6xl px-5 pt-10 pb-16 sm:px-8 sm:pt-20 sm:pb-28 lg:pt-28 lg:pb-36"
      >
        <AvisoDeFechas />
        <h1
          id="portada-titulo"
          className="mt-5 max-w-[13ch] font-titulo text-[2.75rem] leading-[1.02] text-balance sm:text-7xl"
        >
          Bodas y XV años bajo los tamarindos
        </h1>
        <p className="mt-5 max-w-[42ch] text-lg text-papel/90 sm:text-xl">
          Jardín para 350 invitados y salón con clima para 210, en Culiacán. Ve qué fechas siguen libres,
          cotiza en un minuto y ven a conocerla.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href="#fechas"
            className="inline-flex min-h-13 items-center justify-center rounded-full bg-foco px-7 text-[17px] font-semibold text-noche hover:bg-foco-suave"
          >
            Ver fechas libres y precios
          </a>
          <a
            href="#recorrido"
            className="inline-flex min-h-13 items-center justify-center rounded-full border-2 border-papel/80 px-7 text-[17px] font-semibold hover:bg-papel hover:text-noche"
          >
            Agendar recorrido
          </a>
        </div>
        <ul className="mt-10 flex flex-col gap-2 text-[15px] text-papel/90 sm:flex-row sm:flex-wrap sm:gap-x-8">
          <li className="flex items-center gap-2">
            <svg viewBox="0 0 20 20" className="size-4 shrink-0 text-foco" aria-hidden>
              <path
                fill="currentColor"
                d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z"
              />
            </svg>
            <span>
              <strong className="font-semibold text-papel">4.9 en Google</strong>, 186 reseñas
            </span>
          </li>
          <li>
            <strong className="font-semibold text-papel">Más de 600 eventos</strong> desde 2012
          </li>
          <li>
            Te contestamos por WhatsApp <strong className="font-semibold text-papel">en 15 minutos</strong>
          </li>
        </ul>
      </section>
    </div>
  );
}
