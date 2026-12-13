"use client";

import { PLANOS, RADIO_MESA, type Rect } from "@/lib/plano";
import { ESPACIOS, MAX_INVITADOS, MIN_INVITADOS, type Espacio } from "@/lib/quinta";
import { useEvento } from "./Evento";

const SILLAS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2;
  return { x: Math.cos(a) * (RADIO_MESA + 0.35), y: Math.sin(a) * (RADIO_MESA + 0.35) };
});

function Zona({ r, claro = false }: { r: Rect; claro?: boolean }) {
  return (
    <g>
      <rect
        x={r.x}
        y={r.y}
        width={r.ancho}
        height={r.alto}
        rx={0.3}
        fill={claro ? "#fff1c9" : "#2c5244"}
        stroke={claro ? "#ffd36e" : "none"}
        strokeWidth={0.12}
      />
      <text
        x={r.x + r.ancho / 2}
        y={r.y + r.alto / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={r.alto < 2 ? 0.8 : 1}
        fill={claro ? "#0f2620" : "#f1f4ef"}
        transform={r.alto > r.ancho ? `rotate(-90 ${r.x + r.ancho / 2} ${r.y + r.alto / 2})` : undefined}
      >
        {r.nombre}
      </text>
    </g>
  );
}

function Dibujo({ espacio, mesas }: { espacio: Espacio; mesas: number }) {
  const p = PLANOS[espacio];
  const usadas = p.lugares.slice(0, mesas);
  const libres = p.lugares.slice(mesas);
  // Guirnaldas de árbol a árbol y del árbol más cercano a la pista.
  const cables = p.arboles.map((a, i) => [a, p.arboles[(i + 1) % p.arboles.length]] as const);

  return (
    <svg
      viewBox={`-1 -1 ${p.ancho + 2} ${p.alto + 3.5}`}
      className="h-auto w-full"
      role="img"
      aria-label={`Plano de ${ESPACIOS[espacio].nombre.toLowerCase()} con ${usadas.length} mesas de 10 alrededor de la pista`}
    >
      <rect
        x={0}
        y={0}
        width={p.ancho}
        height={p.alto}
        rx={espacio === "jardin" ? 1.5 : 0.4}
        fill="#1b3b31"
      />
      {espacio === "salon" && (
        <rect
          x={0}
          y={0}
          width={p.ancho}
          height={p.alto}
          rx={0.4}
          fill="none"
          stroke="#f1f4ef"
          strokeWidth={0.25}
        />
      )}

      <Zona r={p.pista} claro />
      <Zona r={p.escenario} />
      <Zona r={p.honor} />
      <Zona r={p.barra} />

      {/* Las copas, debajo de las mesas: las de ahí quedan a la sombra de día y bajo los focos de noche. */}
      {p.arboles.map((a) => (
        <g key={`${a.x}-${a.y}`}>
          <circle cx={a.x} cy={a.y} r={a.copa} fill="#2f6b4f" opacity={0.55} />
          <circle cx={a.x} cy={a.y} r={0.7} fill="#8a5a35" />
        </g>
      ))}
      {libres.map((m) => (
        <circle
          key={`${m.x}-${m.y}`}
          cx={m.x}
          cy={m.y}
          r={RADIO_MESA}
          fill="none"
          stroke="#2c5244"
          strokeWidth={0.1}
          strokeDasharray="0.25 0.2"
        />
      ))}
      {usadas.map((m) => (
        <g key={`${m.x}-${m.y}`} transform={`translate(${m.x} ${m.y})`}>
          {SILLAS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={0.2} fill="#f1f4ef" opacity={0.7} />
          ))}
          <circle r={RADIO_MESA} fill="#f1f4ef" />
        </g>
      ))}

      {cables.length > 1 &&
        cables.map(([a, b], i) => {
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2 + 1.5;
          return (
            <g key={i}>
              <path
                d={`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke="#ffd36e"
                strokeWidth={0.06}
                opacity={0.6}
              />
              {[0.2, 0.4, 0.6, 0.8].map((t) => {
                const x = (1 - t) ** 2 * a.x + 2 * (1 - t) * t * mx + t ** 2 * b.x;
                const y = (1 - t) ** 2 * a.y + 2 * (1 - t) * t * my + t ** 2 * b.y;
                return <circle key={t} cx={x} cy={y} r={0.22} fill="#ffd36e" />;
              })}
            </g>
          );
        })}

      <path
        d={`M${p.entrada.x - 1} ${p.alto + 1.6} L${p.entrada.x} ${p.alto + 0.4} L${p.entrada.x + 1} ${p.alto + 1.6}`}
        fill="none"
        stroke="#ffd36e"
        strokeWidth={0.2}
      />
      <text x={p.entrada.x + 1.6} y={p.alto + 1.5} fontSize={1} fill="#f1f4ef">
        Entrada
      </text>
    </svg>
  );
}

export function Plano() {
  const { invitados, elegirInvitados, espacio, elegirEspacio } = useEvento();
  const p = PLANOS[espacio];
  const mesas = Math.ceil(invitados / 10);
  const caben = Math.min(mesas, p.lugares.length);
  const faltan = mesas - caben;

  return (
    <section id="plano" className="de-noche scroll-mt-4 bg-noche px-5 py-16 text-papel sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-titulo text-4xl sm:text-5xl">Así se acomodan tus invitados</h2>
        <p className="mt-4 max-w-[62ch] text-lg text-papel/80">
          Las mesas son redondas de 10 y se llenan de la pista hacia afuera. En el jardín quedan bajo los
          tamarindos, con las guirnaldas de foco colgadas de árbol a árbol.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[18rem_1fr] lg:gap-14">
          <div className="space-y-8">
            <div>
              <label htmlFor="invitados-plano" className="text-[15px] font-semibold">
                Invitados
              </label>
              <div className="mt-1 flex items-center gap-4">
                <output htmlFor="invitados-plano" className="cifras w-20 font-titulo text-4xl text-foco">
                  {invitados}
                </output>
                <input
                  id="invitados-plano"
                  type="range"
                  className="deslizador claro"
                  min={MIN_INVITADOS}
                  max={MAX_INVITADOS}
                  step={10}
                  value={invitados}
                  onChange={(e) => elegirInvitados(Number(e.target.value))}
                />
              </div>
            </div>
            <fieldset>
              <legend className="text-[15px] font-semibold">Espacio</legend>
              <div className="mt-2 flex gap-2">
                {(Object.keys(ESPACIOS) as Espacio[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={espacio === id}
                    onClick={() => elegirEspacio(id)}
                    className={`min-h-11 flex-1 rounded-full px-4 text-[15px] ${
                      espacio === id
                        ? "bg-papel font-semibold text-noche"
                        : "border border-noche-3 hover:border-papel/60"
                    }`}
                  >
                    {ESPACIOS[id].nombre.replace("El ", "")}
                  </button>
                ))}
              </div>
            </fieldset>
            <p aria-live="polite" className="text-lg">
              {faltan > 0 ? (
                <>
                  <span className="font-semibold text-foco">No caben.</span> En{" "}
                  {ESPACIOS[espacio].nombre.toLowerCase()} entran {p.lugares.length} mesas; te faltarían{" "}
                  {faltan === 1 ? "una" : faltan}.{espacio === "salon" && " En el jardín sí caben."}
                </>
              ) : (
                <>
                  <span className="font-semibold text-foco">
                    {caben === 1 ? "Una mesa" : `${caben} mesas`}
                  </span>{" "}
                  y te sobra lugar para {p.lugares.length - caben} más.
                </>
              )}
            </p>
          </div>
          <figure>
            <Dibujo espacio={espacio} mesas={caben} />
            <figcaption className="mt-3 text-[14px] text-papel/65">
              {ESPACIOS[espacio].nombre}, {espacio === "jardin" ? "37 × 26 m" : "30 × 19 m"}. Los círculos
              punteados son lugares libres.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
