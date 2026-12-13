"use client";

import { useEffect, useState } from "react";
import { fechaCorta, semanaCorta } from "@/lib/fechas";
import { pesos } from "@/lib/quinta";
import { useEvento } from "./Evento";

/**
 * En el celular, una vez que se deja atrás el calendario, abajo queda la fecha,
 * el total y el botón para agendar el recorrido. Se esconde al llegar al
 * formulario, donde ya no hace falta.
 */
export function BarraMovil() {
  const { fecha, resultado } = useEvento();
  const [pasoInicio, setPasoInicio] = useState(false);
  const [enRecorrido, setEnRecorrido] = useState(false);

  useEffect(() => {
    const inicio = document.getElementById("portada");
    const recorrido = document.getElementById("recorrido");
    if (!inicio || !recorrido) return;
    const a = new IntersectionObserver(([e]) => setPasoInicio(!e.isIntersecting), {
      rootMargin: "-120px 0px 0px 0px",
    });
    const b = new IntersectionObserver(([e]) =>
      setEnRecorrido(e.isIntersecting || e.boundingClientRect.top < 0),
    );
    a.observe(inicio);
    b.observe(recorrido);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, []);

  const visible = Boolean(pasoInicio && !enRecorrido && fecha && resultado);

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 bg-noche px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-papel shadow-[0_-8px_24px_rgb(15_38_32/0.25)] transition-transform duration-300 motion-reduce:transition-none md:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        {fecha && resultado && (
          <p className="text-[15px] leading-tight">
            <span className="block font-semibold capitalize">
              {semanaCorta(fecha)} {fechaCorta(fecha)}
            </span>
            <span className="cifras block text-foco">{pesos(resultado.total)}</span>
          </p>
        )}
        <a
          href="#recorrido"
          tabIndex={visible ? undefined : -1}
          className="inline-flex min-h-11 items-center rounded-full bg-foco px-5 font-semibold text-noche"
        >
          Agendar recorrido
        </a>
      </div>
    </div>
  );
}
