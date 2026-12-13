"use client";

import { useSyncExternalStore } from "react";
import { hoyLocal } from "@/lib/fechas";
import { negocio } from "@/lib/negocio";
import { nombreEtapa, type Etapa } from "@/lib/panel/datos";

const nada = () => () => {};
/** Hoy en Culiacán; `null` en el servidor. */
export const useHoy = () => useSyncExternalStore(nada, hoyLocal, () => null);

export function Cargando() {
  return (
    <div role="status" className="py-24 text-center text-tinta-suave">
      Cargando el panel…
    </div>
  );
}

export function Titulo({ children, detalle }: { children: React.ReactNode; detalle?: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="font-titulo text-4xl leading-tight sm:text-5xl">{children}</h1>
      {detalle && <p className="mt-1 text-[15px] text-tinta-suave first-letter:uppercase">{detalle}</p>}
    </div>
  );
}

export const ESTILO_ETAPA: Record<Etapa, string> = {
  cotizo: "bg-[#e7e3f3] text-tinta",
  recorrido: "bg-foco-suave text-tinta",
  aparto: "bg-[#f7dfe8] text-rosa-oscuro",
  liquidado: "bg-hoja text-white",
  realizado: "bg-papel-2 text-tinta-suave",
  perdido: "bg-papel-2 text-tinta-suave",
};

export function EtiquetaEtapa({ etapa }: { etapa: Etapa }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold whitespace-nowrap ${ESTILO_ETAPA[etapa]}`}
    >
      {nombreEtapa(etapa)}
    </span>
  );
}

/** "6671234567" → "667 123 4567" */
export const telefonoBonito = (d: string) => `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;

/** WhatsApp al cliente (no a la quinta), con el mensaje ya escrito. */
export const whatsappA = (telefono: string, mensaje: string) =>
  `https://wa.me/52${telefono}?text=${encodeURIComponent(mensaje)}`;

export const primerNombre = (nombre: string) => nombre.split(" ")[0];

export const firma = () => `\n\n${negocio.nombre}, ${negocio.telefono}`;

/** Una barra de lo pagado contra el total. */
export function Avance({ pagado, total, alto = "h-2" }: { pagado: number; total: number; alto?: string }) {
  const parte = Math.min(1, total ? pagado / total : 0);
  return (
    <div className={`${alto} overflow-hidden rounded-full bg-papel-2`} aria-hidden>
      <div className="h-full rounded-full bg-hoja" style={{ width: `${parte * 100}%` }} />
    </div>
  );
}
