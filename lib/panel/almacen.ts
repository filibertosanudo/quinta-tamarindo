"use client";

import { useSyncExternalStore } from "react";
import { fechaLarga, hoyLocal, sumarDias } from "@/lib/fechas";
import { DIAS_DE_ESPERA, cotizar, nombreTipo, pesos, type Cotizacion } from "@/lib/quinta";
import {
  horaBonita,
  nombreEtapa,
  recorrer,
  saldo,
  sembrar,
  type Cliente,
  type DatosPanel,
  type Etapa,
  type FormaPago,
} from "@/lib/panel/datos";

/**
 * Los datos de la quinta en la demo: viven en el localStorage de quien la
 * prueba, así cada visitante tiene su propia copia. El sitio y el panel leen
 * lo mismo: una fecha que se aparta en el panel deja de estar libre en el
 * calendario del sitio, y una solicitud del sitio llega al panel al momento.
 *
 * Todas las escrituras pasan por `cambiar`, que es lo que en producción se
 * vuelve una llamada al servidor.
 */

const CLAVE = "quinta-tamarindo";
const oyentes = new Set<() => void>();
let cache: DatosPanel | null = null;

function valido(x: unknown): x is DatosPanel {
  const d = x as DatosPanel;
  return Boolean(d && d.version === 1 && typeof d.dia === "string" && Array.isArray(d.clientes));
}

function leer(): DatosPanel {
  if (cache) return cache;
  const hoy = hoyLocal();
  let datos: DatosPanel | null = null;
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    if (valido(crudo)) datos = recorrer(crudo, hoy);
  } catch {
    // Datos dañados o localStorage bloqueado: se empieza de nuevo.
  }
  cache = datos ?? sembrar(hoy);
  guardar(cache);
  return cache;
}

function guardar(datos: DatosPanel) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  } catch {
    // Modo privado o sin espacio: la demo sigue funcionando en memoria.
  }
}

function suscribir(avisar: () => void) {
  oyentes.add(avisar);
  const deOtraPestana = (e: StorageEvent) => {
    if (e.key !== CLAVE) return;
    cache = null;
    avisar();
  };
  window.addEventListener("storage", deOtraPestana);
  return () => {
    oyentes.delete(avisar);
    window.removeEventListener("storage", deOtraPestana);
  };
}

/** Los datos de la quinta; `null` mientras se dibuja en el servidor. */
export function usePanel(): DatosPanel | null {
  return useSyncExternalStore(suscribir, leer, () => null);
}

function cambiar(fn: (d: DatosPanel) => DatosPanel) {
  cache = fn(leer());
  guardar(cache);
  oyentes.forEach((o) => o());
}

function cambiarCliente(id: string, fn: (c: Cliente) => Cliente) {
  cambiar((d) => ({ ...d, clientes: d.clientes.map((c) => (c.id === id ? fn(c) : c)) }));
}

const nuevoId = (prefijo = "n") =>
  `${prefijo}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const nota = (texto: string, sistema = false) => ({ id: nuevoId(), dia: hoyLocal(), texto, sistema });

export type Solicitud = {
  nombre: string;
  telefono: string;
  festejado: string;
  cotizacion: Cotizacion;
  recorrido: { dia: string; hora: string };
};

/** Lo que llega del sitio: un prospecto con su recorrido y la fecha detenida unos días. */
export function solicitarDesdeSitio(s: Solicitud): string {
  const hoy = hoyLocal();
  const id = nuevoId("s");
  const total = cotizar(s.cotizacion).total;
  const cliente: Cliente = {
    id,
    nombre: s.nombre,
    telefono: s.telefono,
    festejado: s.festejado,
    origen: "sitio",
    etapa: "recorrido",
    creado: hoy,
    cotizacion: s.cotizacion,
    total,
    recorrido: s.recorrido,
    esperaHasta: sumarDias(hoy, DIAS_DE_ESPERA),
    pagos: [],
    notas: [
      nota(
        `Cotizó en el sitio (${pesos(total)}) y agendó recorrido el ${fechaLarga(s.recorrido.dia)} a las ${horaBonita(s.recorrido.hora).replace(/\.$/, "")}.`,
        true,
      ),
    ],
    propio: true,
  };
  cambiar((d) => ({ ...d, clientes: [cliente, ...d.clientes] }));
  return id;
}

/** Quien pidió su cotización por WhatsApp sin agendar recorrido: un prospecto para darle seguimiento. */
export function cotizacionDesdeSitio(s: Omit<Solicitud, "recorrido" | "festejado">): string {
  const hoy = hoyLocal();
  const id = nuevoId("s");
  const total = cotizar(s.cotizacion).total;
  const cliente: Cliente = {
    id,
    nombre: s.nombre,
    telefono: s.telefono,
    festejado: `${nombreTipo(s.cotizacion.tipo)} de ${s.nombre.split(" ")[0]}`,
    origen: "sitio",
    etapa: "cotizo",
    creado: hoy,
    cotizacion: s.cotizacion,
    total,
    pagos: [],
    notas: [nota(`Pidió su cotización por WhatsApp desde el sitio (${pesos(total)}).`, true)],
    propio: true,
  };
  cambiar((d) => ({ ...d, clientes: [cliente, ...d.clientes] }));
  return id;
}

/** Quiere una fecha tomada: queda en la lista de espera de esa fecha, sin detenerla. */
export function avisoSiSeLibera(s: Omit<Solicitud, "recorrido" | "festejado">): string {
  const hoy = hoyLocal();
  const id = nuevoId("s");
  const total = cotizar(s.cotizacion).total;
  const cliente: Cliente = {
    id,
    nombre: s.nombre,
    telefono: s.telefono,
    festejado: `${nombreTipo(s.cotizacion.tipo)} de ${s.nombre.split(" ")[0]}`,
    origen: "sitio",
    etapa: "cotizo",
    creado: hoy,
    cotizacion: s.cotizacion,
    total,
    pagos: [],
    notas: [
      nota(
        `Quiere el ${fechaLarga(s.cotizacion.fecha)}, que ya estaba tomado. Pidió que le avisemos si se libera (${pesos(total)}).`,
        true,
      ),
    ],
    propio: true,
    avisarSiSeLibera: true,
  };
  cambiar((d) => ({ ...d, clientes: [cliente, ...d.clientes] }));
  return id;
}

export function moverEtapa(id: string, etapa: Etapa, motivo?: string) {
  cambiarCliente(id, (c) => {
    if (c.etapa === etapa) return c;
    return {
      ...c,
      etapa,
      esperaHasta: etapa === "perdido" ? undefined : c.esperaHasta,
      motivo: etapa === "perdido" ? motivo || c.motivo : undefined,
      notas: [nota(`Pasó a "${nombreEtapa(etapa)}".`, true), ...c.notas],
    };
  });
}

/** Un pago. El primero aparta la fecha; el que completa el total la deja liquidada. */
export function registrarPago(id: string, monto: number, forma: FormaPago) {
  cambiarCliente(id, (c) => {
    const pagos = [...c.pagos, { id: nuevoId("p"), dia: hoyLocal(), monto, forma }];
    const conPago = { ...c, pagos };
    let etapa = c.etapa;
    if (etapa === "cotizo" || etapa === "recorrido") etapa = "aparto";
    if (etapa === "aparto" && saldo(conPago) === 0) etapa = "liquidado";
    const cambio = etapa !== c.etapa ? ` Pasó a "${nombreEtapa(etapa)}".` : "";
    return {
      ...conPago,
      etapa,
      esperaHasta: etapa === "aparto" || etapa === "liquidado" ? undefined : c.esperaHasta,
      notas: [nota(`Pagó ${pesos(monto)} en ${forma}.${cambio}`, true), ...c.notas],
    };
  });
}

/** Quita un pago capturado por error; si ya no alcanza, el evento regresa a "Apartó". */
export function quitarPago(id: string, pagoId: string) {
  cambiarCliente(id, (c) => {
    const pago = c.pagos.find((p) => p.id === pagoId);
    if (!pago) return c;
    const sinPago = { ...c, pagos: c.pagos.filter((p) => p.id !== pagoId) };
    const etapa = c.etapa === "liquidado" && saldo(sinPago) > 0 ? "aparto" : c.etapa;
    return {
      ...sinPago,
      etapa,
      notas: [nota(`Se quitó un pago de ${pesos(pago.monto)}.`, true), ...c.notas],
    };
  });
}

export function agendarRecorrido(id: string, dia: string, hora: string) {
  cambiarCliente(id, (c) => ({
    ...c,
    etapa: c.etapa === "cotizo" ? "recorrido" : c.etapa,
    recorrido: { dia, hora },
    notas: [
      nota(`Recorrido el ${fechaLarga(dia)} a las ${horaBonita(hora).replace(/\.$/, "")}.`, true),
      ...c.notas,
    ],
  }));
}

export function agregarNota(id: string, texto: string) {
  cambiarCliente(id, (c) => ({ ...c, notas: [nota(texto), ...c.notas] }));
}

export function reiniciarDemo() {
  cambiar(() => sembrar(hoyLocal()));
}
