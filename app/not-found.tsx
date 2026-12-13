import Link from "next/link";
import { Encabezado } from "@/components/Marca";
import { Pie } from "@/components/Secciones";

export default function NoEncontrada() {
  return (
    <>
      <Encabezado claro />
      <main className="de-noche bg-noche text-papel">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-24 sm:px-8">
          <h1 className="max-w-[18ch] font-titulo text-5xl leading-[1.05] sm:text-6xl">
            Esta página se nos apagó.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-papel/80">
            Puede que el enlace esté mal escrito o que la página ya no exista. Desde el inicio ves qué fechas
            siguen libres y cuánto costaría tu evento.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex min-h-12 items-center rounded-full bg-foco px-6 font-semibold text-noche hover:bg-foco-suave"
          >
            Ver fechas libres
          </Link>
        </div>
      </main>
      <Pie />
    </>
  );
}
