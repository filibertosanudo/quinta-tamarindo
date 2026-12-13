"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Marca";
import { reiniciarDemo } from "@/lib/panel/almacen";

const SECCIONES = [
  { href: "/panel", nombre: "Hoy" },
  { href: "/panel/calendario", nombre: "Calendario" },
  { href: "/panel/clientes", nombre: "Clientes" },
];

export function Marco({ children }: { children: React.ReactNode }) {
  const ruta = usePathname();

  return (
    <div className="min-h-dvh bg-papel">
      <aside aria-label="Aviso de demo" className="de-noche bg-tinta text-[14px] text-papel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2 sm:px-8">
          <p>Demo: los cambios se guardan solo en este navegador.</p>
          <button
            type="button"
            onClick={() => {
              if (confirm("¿Volver a los eventos de muestra? Se borra lo que hayas cambiado."))
                reiniciarDemo();
            }}
            className="min-h-9 font-semibold text-foco underline underline-offset-4"
          >
            Reiniciar demo
          </button>
        </div>
      </aside>
      <header className="de-noche bg-noche text-papel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 pt-3 sm:px-8">
          <Link href="/panel" className="flex min-h-11 items-center gap-2.5 pb-3">
            <Logo className="size-8" />
            <span className="font-titulo text-xl leading-none">Quinta Tamarindo</span>
            <span className="rounded-full bg-foco px-2.5 py-0.5 text-[13px] font-semibold text-noche">
              Panel
            </span>
          </Link>
          <nav aria-label="Panel" className="flex items-end gap-1 self-end overflow-x-auto">
            {SECCIONES.map((s) => {
              const activa = s.href === "/panel" ? ruta === "/panel" : ruta.startsWith(s.href);
              return (
                <Link
                  key={s.href}
                  href={s.href}
                  aria-current={activa ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-t-xl px-4 font-semibold sm:px-5 ${
                    activa ? "bg-papel text-tinta" : "hover:text-foco"
                  }`}
                >
                  {s.nombre}
                </Link>
              );
            })}
            <Link
              href="/"
              className="ml-2 hidden min-h-11 items-center px-3 font-semibold hover:text-foco md:flex"
            >
              Ver el sitio
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">{children}</main>
    </div>
  );
}
