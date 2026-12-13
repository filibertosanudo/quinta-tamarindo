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
  { href: "/#cotizar", texto: "Cotizar" },
  { href: "/#plano", texto: "Tus mesas" },
  { href: "/#lugar", texto: "El lugar" },
  { href: "/#preguntas", texto: "Preguntas" },
];

export function Encabezado({ claro = false }: { claro?: boolean }) {
  return (
    <header className={claro ? "bg-noche text-papel" : "relative z-10 text-papel"}>
      <div className="de-noche mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-sm">
          <Logo />
          <span className="font-titulo text-lg leading-none whitespace-nowrap sm:text-2xl">
            Quinta Tamarindo
          </span>
        </Link>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-7 text-[15px]">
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
          className="inline-flex min-h-11 items-center rounded-full bg-foco px-4 text-[14px] font-semibold whitespace-nowrap text-noche hover:bg-foco-suave sm:px-5 sm:text-[15px]"
        >
          Agendar recorrido
        </Link>
      </div>
    </header>
  );
}
