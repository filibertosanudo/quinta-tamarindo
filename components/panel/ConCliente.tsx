"use client";

import { useEffect, useState } from "react";
import type { Cliente, DatosPanel } from "@/lib/panel/datos";
import { Detalle } from "./Detalle";
import { Hoja } from "./Hoja";

/**
 * El cliente abierto en la hoja lateral. Vive en la dirección (#id), así un
 * enlace desde el resumen o desde el sitio abre directo al cliente, y el botón
 * de atrás del celular no saca del panel.
 */
export function useClienteAbierto() {
  const [abierto, setAbierto] = useState<string | null>(null);

  useEffect(() => {
    const delHash = () => setAbierto(decodeURIComponent(location.hash.slice(1)) || null);
    delHash();
    window.addEventListener("hashchange", delHash);
    return () => window.removeEventListener("hashchange", delHash);
  }, []);

  return {
    abierto,
    abrir: (c: Cliente) => {
      history.replaceState(null, "", `#${c.id}`);
      setAbierto(c.id);
    },
    cerrar: () => {
      history.replaceState(null, "", location.pathname);
      setAbierto(null);
    },
  };
}

export function HojaCliente({
  datos,
  hoy,
  abierto,
  alCerrar,
}: {
  datos: DatosPanel;
  hoy: string;
  abierto: string | null;
  alCerrar: () => void;
}) {
  const cliente = abierto ? datos.clientes.find((c) => c.id === abierto) : undefined;
  return (
    <Hoja abierta={Boolean(cliente)} alCerrar={alCerrar} titulo={cliente?.festejado ?? "Evento"}>
      {cliente && <Detalle key={cliente.id} c={cliente} hoy={hoy} />}
    </Hoja>
  );
}
