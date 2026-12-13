"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { hoyLocal, sumarDias } from "@/lib/fechas";
import { usePanel } from "@/lib/panel/almacen";
import { mapaDeFechas, type Cliente, type EstadoFecha } from "@/lib/panel/datos";
import {
  TIPOS,
  cotizar,
  extrasValidos,
  type Espacio,
  type ExtraId,
  type Paquete,
  type Resultado,
  type TipoEvento,
} from "@/lib/quinta";

/**
 * El evento que el visitante va armando: tipo, fecha, invitados, espacio,
 * paquete y extras. Lo comparten el calendario, el cotizador, el plano y el
 * formulario, así lo que se cambia en uno se ve en todos.
 */

type Estado = {
  hoy: string | null;
  tipo: TipoEvento;
  fecha: string | null;
  /** Si la fecha la eligió el visitante o es la que sugerimos. */
  fechaElegida: boolean;
  invitados: number;
  espacio: Espacio;
  paquete: Paquete;
  extras: ExtraId[];
  resultado: Resultado | null;
  /** Qué tan ocupada está cada fecha; null hasta que carga en el navegador. */
  fechas: Map<string, { estado: EstadoFecha; cliente: Cliente }> | null;
  /** La espera que el visitante ya puso desde este navegador, si la hay. */
  miEspera: Cliente | null;
  elegirTipo: (t: TipoEvento) => void;
  elegirFecha: (f: string) => void;
  elegirInvitados: (n: number) => void;
  elegirEspacio: (e: Espacio) => void;
  elegirPaquete: (p: Paquete) => void;
  alternarExtra: (e: ExtraId) => void;
};

const Contexto = createContext<Estado | null>(null);

const sinSuscripcion = () => () => {};
function useHoy() {
  return useSyncExternalStore(sinSuscripcion, hoyLocal, () => null);
}

/** El primer sábado libre a partir de `desde`. */
export function primerSabadoLibre(
  fechas: Map<string, { estado: EstadoFecha }>,
  desde: string,
  limite = 400,
): string | null {
  for (let i = 0; i < limite; i++) {
    const dia = sumarDias(desde, i);
    if (new Date(`${dia}T12:00:00Z`).getUTCDay() === 6 && !fechas.has(dia)) return dia;
  }
  return null;
}

export function ProveedorEvento({ children }: { children: ReactNode }) {
  const hoy = useHoy();
  const datos = usePanel();
  const [tipo, setTipo] = useState<TipoEvento>("boda");
  const [fechaPropia, setFechaPropia] = useState<string | null>(null);
  const [invitados, setInvitados] = useState(200);
  const [invitadosTocados, setInvitadosTocados] = useState(false);
  const [espacio, setEspacio] = useState<Espacio>("jardin");
  const [paquete, setPaquete] = useState<Paquete>("todo");
  const [extras, setExtras] = useState<ExtraId[]>(TIPOS[0].sugeridos);
  const [extrasTocados, setExtrasTocados] = useState(false);

  const fechas = useMemo(() => (datos && hoy ? mapaDeFechas(datos, hoy) : null), [datos, hoy]);
  const sugerida = useMemo(
    () => (fechas && hoy ? primerSabadoLibre(fechas, sumarDias(hoy, 45)) : null),
    [fechas, hoy],
  );
  const fecha = fechaPropia ?? sugerida;
  const miEspera = useMemo(
    () =>
      datos?.clientes.find(
        (c) => c.propio && hoy && c.esperaHasta && c.esperaHasta >= hoy && c.etapa !== "perdido",
      ) ?? null,
    [datos, hoy],
  );

  const resultado = useMemo(
    () =>
      fecha
        ? cotizar({ tipo, fecha, invitados, espacio, paquete, extras: extrasValidos(paquete, extras) })
        : null,
    [tipo, fecha, invitados, espacio, paquete, extras],
  );

  const valor: Estado = {
    hoy,
    tipo,
    fecha,
    fechaElegida: fechaPropia !== null,
    invitados,
    espacio,
    paquete,
    extras: extrasValidos(paquete, extras),
    resultado,
    fechas,
    miEspera,
    elegirTipo: (t) => {
      setTipo(t);
      const base = TIPOS.find((x) => x.id === t)!;
      if (!invitadosTocados) setInvitados(base.invitados);
      if (!extrasTocados)
        setExtras(base.sugeridos.filter((e) => !(e === "ceremonia" && espacio === "salon")));
    },
    elegirFecha: setFechaPropia,
    elegirInvitados: (n) => {
      setInvitadosTocados(true);
      setInvitados(n);
    },
    elegirEspacio: (e) => {
      setEspacio(e);
      // La ceremonia es en el jardín: en el salón no se ofrece.
      if (e === "salon") setExtras((xs) => xs.filter((x) => x !== "ceremonia"));
    },
    elegirPaquete: setPaquete,
    alternarExtra: (e) => {
      setExtrasTocados(true);
      setExtras((xs) => (xs.includes(e) ? xs.filter((x) => x !== e) : [...xs, e]));
    },
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useEvento(): Estado {
  const v = useContext(Contexto);
  if (!v) throw new Error("useEvento va dentro de ProveedorEvento");
  return v;
}
