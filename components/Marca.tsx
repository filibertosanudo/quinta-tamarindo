import Link from "next/link";

/** Un foco colgado de su cable: el logo. */
export function Logo({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M2 6 Q20 16 38 6" fill="none" stroke="currentColor" strokeWidth="2" />
      <line x1="20" y1="11" x2="20" y2="17" stroke="currentColor" strokeWidth="2" />
      <rect x="16.5" y="16" width="7" height="5" rx="1" fill="currentColor" />
      <circle cx="20" cy="28" r="8" fill="#ffd36e" />
    </svg>
  );
}

const ENLACES = [
  { href: "/#fechas", texto: "Fechas libres" },
  { href: "/#cotizar", texto: "Precios" },
  { href: "/#galeria", texto: "Fotos" },
  { href: "/#plano", texto: "Tus mesas" },
  { href: "/#preguntas", texto: "Preguntas" },
];

export function Encabezado({ claro = false }: { claro?: boolean }) {
  return (
    <header className={claro ? "bg-noche text-papel" : "relative z-10 text-papel"}>
      <div className="de-noche mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2 rounded-sm sm:gap-2.5">
          <Logo className="size-8 shrink-0 sm:size-9" />
          <span className="font-titulo text-base leading-none whitespace-nowrap min-[400px]:text-lg sm:text-2xl">
            Quinta Tamarindo
          </span>
        </Link>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-6 text-[15px]">
            {ENLACES.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className="rounded-sm hover:text-foco">
                  {e.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href="/#recorrido"
          className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-foco px-4 text-[14px] font-semibold whitespace-nowrap text-noche hover:bg-foco-suave sm:px-5 sm:text-[15px]"
        >
          Agendar<span className="max-[399px]:sr-only">&nbsp;recorrido</span>
        </Link>
      </div>
    </header>
  );
}
