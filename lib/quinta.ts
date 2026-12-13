import { diaDeLaSemana, mismoDiaEnMeses, sumarDias } from "./fechas";

/**
 * Lo que vende la quinta y cuánto cuesta. Todos los precios llevan IVA y son
 * de una quinta ficticia: cada cliente real pone los suyos aquí.
 */

export type TipoEvento = "boda" | "xv" | "bautizo" | "cumple" | "empresa" | "graduacion";

export const TIPOS: { id: TipoEvento; nombre: string; invitados: number; sugeridos: ExtraId[] }[] = [
  { id: "boda", nombre: "Boda", invitados: 200, sugeridos: ["ceremonia", "foto", "taquiza"] },
  { id: "xv", nombre: "XV años", invitados: 180, sugeridos: ["foto", "dulces", "taquiza"] },
  { id: "bautizo", nombre: "Bautizo o comunión", invitados: 100, sugeridos: ["dulces"] },
  { id: "cumple", nombre: "Cumpleaños", invitados: 80, sugeridos: [] },
  { id: "empresa", nombre: "Evento de empresa", invitados: 120, sugeridos: [] },
  { id: "graduacion", nombre: "Graduación", invitados: 250, sugeridos: ["taquiza"] },
];

export function nombreTipo(t: TipoEvento): string {
  return TIPOS.find((x) => x.id === t)!.nombre;
}

export type Espacio = "jardin" | "salon";

export const ESPACIOS: Record<Espacio, { nombre: string; detalle: string; capacidad: number }> = {
  jardin: { nombre: "El jardín", detalle: "Al aire libre, bajo los tamarindos", capacidad: 350 },
  salon: { nombre: "El salón", detalle: "Techado y con clima", capacidad: 210 },
};

export const MIN_INVITADOS = 30;
export const MAX_INVITADOS = 350;

export type Paquete = "lugar" | "banquete" | "todo";

export const PAQUETES: { id: Paquete; nombre: string; porPersona: number; incluye: string[] }[] = [
  {
    id: "lugar",
    nombre: "Solo el lugar",
    porPersona: 0,
    incluye: [
      "Seis horas de evento",
      "Mesas redondas, sillas y mantelería",
      "Planta de luz y estacionamiento con vigilancia",
    ],
  },
  {
    id: "banquete",
    nombre: "Con banquete",
    porPersona: 420,
    incluye: ["Todo lo del lugar", "Banquete de tres tiempos", "Loza, cristalería y meseros"],
  },
  {
    id: "todo",
    nombre: "Todo incluido",
    porPersona: 790,
    incluye: [
      "Todo lo del banquete",
      "Barra libre nacional por cinco horas",
      "DJ con pista iluminada",
      "Coordinadora el día del evento",
    ],
  },
];

export function nombrePaquete(p: Paquete): string {
  return PAQUETES.find((x) => x.id === p)!.nombre;
}

export type TipoDia = "sabado" | "viernes" | "domingo" | "semana";

export const NOMBRE_TIPO_DIA: Record<TipoDia, string> = {
  sabado: "sábado",
  viernes: "viernes",
  domingo: "domingo",
  semana: "entre semana",
};

/** La renta del lugar según el día: el sábado es lo que más se pide. */
export const RENTA: Record<Espacio, Record<TipoDia, number>> = {
  jardin: { sabado: 42_000, viernes: 34_000, domingo: 28_000, semana: 22_000 },
  salon: { sabado: 46_000, viernes: 38_000, domingo: 32_000, semana: 24_000 },
};

export function tipoDeDia(fecha: string): TipoDia {
  const d = diaDeLaSemana(fecha);
  if (d === 6) return "sabado";
  if (d === 5) return "viernes";
  if (d === 0) return "domingo";
  return "semana";
}

export type ExtraId = "ceremonia" | "tiffany" | "dulces" | "foto" | "dj" | "taquiza" | "hora";

export const EXTRAS: {
  id: ExtraId;
  nombre: string;
  detalle: string;
  precio: number;
  porPersona?: boolean;
  /** Paquetes que ya lo traen. */
  incluidoEn?: Paquete[];
}[] = [
  { id: "ceremonia", nombre: "Ceremonia en el jardín", detalle: "Arco, sillas y sonido", precio: 7_500 },
  {
    id: "tiffany",
    nombre: "Sillas Tiffany",
    detalle: "En lugar de las plegables",
    precio: 45,
    porPersona: true,
  },
  { id: "dulces", nombre: "Mesa de dulces y postres", detalle: "Para todos los invitados", precio: 6_800 },
  { id: "foto", nombre: "Foto y video", detalle: "Todo el evento, con álbum", precio: 16_500 },
  { id: "dj", nombre: "DJ con pista iluminada", detalle: "Cinco horas", precio: 9_500, incluidoEn: ["todo"] },
  {
    id: "taquiza",
    nombre: "Taquiza de madrugada",
    detalle: "A la una de la mañana",
    precio: 95,
    porPersona: true,
  },
  { id: "hora", nombre: "Hora extra", detalle: "Con todo lo contratado", precio: 5_000 },
];

/** Lo que se paga para apartar la fecha. */
export const APARTADO = 0.3;
/** Días antes del evento en que se liquida. */
export const DIAS_PARA_LIQUIDAR = 15;
/** Días que se detiene una fecha sin pagar, mientras vienen al recorrido. */
export const DIAS_DE_ESPERA = 3;

export type Cotizacion = {
  tipo: TipoEvento;
  fecha: string;
  invitados: number;
  espacio: Espacio;
  paquete: Paquete;
  extras: ExtraId[];
};

export type Renglon = { concepto: string; detalle: string; monto: number };

export type Resultado = {
  renglones: Renglon[];
  total: number;
  porPersona: number;
  apartado: number;
  liquidarAntesDe: string;
  /** Invitados de más para el espacio elegido. */
  excede: number;
};

const pesosSimples = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export function extrasValidos(paquete: Paquete, extras: ExtraId[]): ExtraId[] {
  return extras.filter((id) => !EXTRAS.find((e) => e.id === id)!.incluidoEn?.includes(paquete));
}

export function cotizar(c: Cotizacion): Resultado {
  const dia = tipoDeDia(c.fecha);
  const paquete = PAQUETES.find((p) => p.id === c.paquete)!;
  const renglones: Renglon[] = [
    {
      concepto: `${ESPACIOS[c.espacio].nombre}, ${NOMBRE_TIPO_DIA[dia]}`,
      detalle: "Renta por seis horas",
      monto: RENTA[c.espacio][dia],
    },
  ];
  if (paquete.porPersona) {
    renglones.push({
      concepto: paquete.id === "todo" ? "Banquete, barra y DJ" : "Banquete de tres tiempos",
      detalle: `${c.invitados} personas a ${pesosSimples(paquete.porPersona)}`,
      monto: paquete.porPersona * c.invitados,
    });
  }
  for (const id of extrasValidos(c.paquete, c.extras)) {
    const e = EXTRAS.find((x) => x.id === id)!;
    renglones.push({
      concepto: e.nombre,
      detalle: e.porPersona ? `${c.invitados} a ${pesosSimples(e.precio)}` : e.detalle,
      monto: e.porPersona ? e.precio * c.invitados : e.precio,
    });
  }
  const total = renglones.reduce((s, r) => s + r.monto, 0);
  return {
    renglones,
    total,
    porPersona: total / c.invitados,
    apartado: Math.round((total * APARTADO) / 100) * 100,
    liquidarAntesDe: sumarDias(c.fecha, -DIAS_PARA_LIQUIDAR),
    excede: Math.max(0, c.invitados - ESPACIOS[c.espacio].capacidad),
  };
}

export type Abono = { dia: string; monto: number };

/**
 * El resto después del apartado, en abonos mensuales el mismo día de cada mes
 * hasta la fecha límite. Los montos se redondean a cientos; el último ajusta.
 * Sin un mes completo de por medio, es un solo pago en la fecha límite.
 */
export function planDePagos(total: number, apartado: number, desde: string, hasta: string): Abono[] {
  const resto = Math.max(0, total - apartado);
  if (!resto) return [];
  const dias: string[] = [];
  for (let k = 1; k <= 24; k++) {
    const d = mismoDiaEnMeses(desde, k);
    if (d > hasta) break;
    dias.push(d);
  }
  if (!dias.length) return [{ dia: hasta, monto: resto }];
  const monto = Math.ceil(resto / dias.length / 100) * 100;
  return dias.map((dia, i) => ({
    dia,
    monto: i < dias.length - 1 ? monto : resto - monto * (dias.length - 1),
  }));
}

/** "$1,234" */
export function pesos(n: number): string {
  return pesosSimples(n);
}

/** "$245 mil", "$1.2 millones" */
export function pesosCortos(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")} millones`;
  if (n >= 10_000) return `$${Math.round(n / 1000)} mil`;
  return pesosSimples(n);
}

/** La cotización en la dirección del sitio, para mandarla a quien decide contigo. */
export function cotizacionEnEnlace(c: Cotizacion): string {
  const q = new URLSearchParams({
    f: c.fecha,
    t: c.tipo,
    i: String(c.invitados),
    e: c.espacio,
    p: c.paquete,
  });
  if (c.extras.length) q.set("x", c.extras.join(","));
  return q.toString();
}

/** Lee una cotización compartida; ignora lo que no reconoce en vez de fallar. */
export function cotizacionDeEnlace(busqueda: string): Partial<Cotizacion> | null {
  const q = new URLSearchParams(busqueda);
  if (!q.has("f") && !q.has("t")) return null;
  const c: Partial<Cotizacion> = {};
  const f = q.get("f");
  if (f && /^\d{4}-\d{2}-\d{2}$/.test(f)) c.fecha = f;
  const t = q.get("t");
  if (TIPOS.some((x) => x.id === t)) c.tipo = t as TipoEvento;
  const i = Number(q.get("i"));
  if (Number.isInteger(i) && i >= MIN_INVITADOS && i <= MAX_INVITADOS) c.invitados = i;
  const e = q.get("e");
  if (e === "jardin" || e === "salon") c.espacio = e;
  const p = q.get("p");
  if (PAQUETES.some((x) => x.id === p)) c.paquete = p as Paquete;
  if (q.has("x"))
    c.extras = (q.get("x") ?? "").split(",").filter((x): x is ExtraId => EXTRAS.some((y) => y.id === x));
  return c;
}
