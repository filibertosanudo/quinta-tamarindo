import { diasEntre, fechaCorta, fechaRelativa, sumarDias } from "@/lib/fechas";
import {
  APARTADO,
  ESPACIOS,
  DIAS_PARA_LIQUIDAR,
  TIPOS,
  cotizar,
  pesos,
  planDePagos,
  type Abono,
  type Cotizacion,
  type Espacio,
  type ExtraId,
  type Paquete,
  type TipoEvento,
} from "@/lib/quinta";

/**
 * El modelo del panel de la quinta y los datos de la demo. Cada cliente es un
 * evento: quien lo contrata, la fecha, lo que cotizó y lo que ha pagado.
 */

export type Etapa = "cotizo" | "recorrido" | "aparto" | "liquidado" | "realizado" | "perdido";

export const ETAPAS: { id: Etapa; nombre: string; detalle: string }[] = [
  { id: "cotizo", nombre: "Cotizó", detalle: "Pidió precio; falta que venga a conocer" },
  { id: "recorrido", nombre: "Recorrido", detalle: "Tiene cita para conocer la quinta" },
  { id: "aparto", nombre: "Apartó", detalle: "Pagó el apartado; falta liquidar" },
  { id: "liquidado", nombre: "Liquidado", detalle: "Pagado completo; falta el evento" },
  { id: "realizado", nombre: "Evento hecho", detalle: "" },
  { id: "perdido", nombre: "No siguió", detalle: "" },
];

export const ETAPAS_ABIERTAS: Etapa[] = ["cotizo", "recorrido", "aparto", "liquidado"];

export function nombreEtapa(e: Etapa): string {
  return ETAPAS.find((x) => x.id === e)!.nombre;
}

export type Origen = "sitio" | "whatsapp" | "recomendacion" | "facebook" | "expo";

export const NOMBRE_ORIGEN: Record<Origen, string> = {
  sitio: "Cotizador del sitio",
  whatsapp: "WhatsApp directo",
  recomendacion: "Recomendación",
  facebook: "Facebook",
  expo: "Expo de bodas",
};

export type FormaPago = "transferencia" | "efectivo" | "tarjeta";
export const FORMAS_PAGO: FormaPago[] = ["transferencia", "efectivo", "tarjeta"];

export type Pago = { id: string; dia: string; monto: number; forma: FormaPago };
export type Nota = { id: string; dia: string; texto: string; sistema?: boolean };

export type Cliente = {
  id: string;
  /** Quien contrata y con quien se habla. */
  nombre: string;
  telefono: string;
  /** "Boda de Andrea y Luis", "XV de Valeria". */
  festejado: string;
  origen: Origen;
  etapa: Etapa;
  creado: string;
  cotizacion: Cotizacion;
  total: number;
  recorrido?: { dia: string; hora: string };
  /** La fecha queda detenida sin pago hasta este día, mientras viene al recorrido. */
  esperaHasta?: string;
  pagos: Pago[];
  notas: Nota[];
  motivo?: string;
  /** Llegó desde el sitio en este navegador: no se recorre con la demo. */
  propio?: boolean;
  /** Quería una fecha que ya estaba tomada y pidió que le avisaran si se libera. */
  avisarSiSeLibera?: boolean;
};

export type DatosPanel = { version: 2; dia: string; clientes: Cliente[] };

/* ------------------------------------------------------------------------ */
/* Cuentas                                                                   */
/* ------------------------------------------------------------------------ */

export const pagado = (c: Cliente) => c.pagos.reduce((s, p) => s + p.monto, 0);
export const saldo = (c: Cliente) => Math.max(0, c.total - pagado(c));
export const liquidarAntes = (c: Cliente) => sumarDias(c.cotizacion.fecha, -DIAS_PARA_LIQUIDAR);

/**
 * Cómo va con su plan de abonos: el apartado fue el primer pago y de ahí, un
 * abono cada mes hasta la fecha límite. Lo pagado se va acomodando en orden.
 */
export function estadoDelPlan(
  c: Cliente,
  hoy: string,
): {
  abonos: (Abono & { cubierto: boolean; vencido: boolean })[];
  atraso: number;
  vencidoDesde?: string;
  siguiente?: Abono;
} | null {
  if (!c.pagos.length) return null;
  const inicio = [...c.pagos].sort((a, b) => a.dia.localeCompare(b.dia))[0];
  const total = pagado(c);
  let acumulado = inicio.monto;
  const abonos = planDePagos(c.total, inicio.monto, inicio.dia, liquidarAntes(c)).map((a) => {
    acumulado += a.monto;
    const cubierto = total >= acumulado;
    return { ...a, cubierto, vencido: !cubierto && a.dia < hoy, acumulado };
  });
  const vencidos = abonos.filter((a) => a.vencido);
  const ultimoVencido = vencidos[vencidos.length - 1];
  return {
    abonos: abonos.map((a) => ({ dia: a.dia, monto: a.monto, cubierto: a.cubierto, vencido: a.vencido })),
    atraso: ultimoVencido ? ultimoVencido.acumulado - total : 0,
    vencidoDesde: vencidos[0]?.dia,
    siguiente: abonos.find((a) => !a.cubierto && !a.vencido),
  };
}

export type EstadoFecha = "libre" | "espera" | "ocupada";

/** Qué tanto ocupa la fecha de su evento este cliente, hoy. */
export function ocupacion(c: Cliente, hoy: string): EstadoFecha {
  if (c.etapa === "aparto" || c.etapa === "liquidado" || c.etapa === "realizado") return "ocupada";
  if ((c.etapa === "cotizo" || c.etapa === "recorrido") && c.esperaHasta && c.esperaHasta >= hoy)
    return "espera";
  return "libre";
}

/** El cliente que ocupa cada fecha, el más firme si hay más de uno. */
export function mapaDeFechas(
  datos: DatosPanel,
  hoy: string,
): Map<string, { estado: EstadoFecha; cliente: Cliente }> {
  const mapa = new Map<string, { estado: EstadoFecha; cliente: Cliente }>();
  for (const c of datos.clientes) {
    const estado = ocupacion(c, hoy);
    if (estado === "libre") continue;
    const ya = mapa.get(c.cotizacion.fecha);
    if (!ya || (ya.estado === "espera" && estado === "ocupada"))
      mapa.set(c.cotizacion.fecha, { estado, cliente: c });
  }
  return mapa;
}

/** Para quien espera una fecha tomada: si ya nadie más la ocupa. */
export function seLibero(c: Cliente, fechas: Map<string, { cliente: Cliente }>): boolean {
  const quien = fechas.get(c.cotizacion.fecha);
  return !quien || quien.cliente.id === c.id;
}

/** Lo que toca hacer con un cliente, y si urge. `fechas` hace falta para la lista de espera. */
export function pendiente(
  c: Cliente,
  hoy: string,
  fechas?: Map<string, { cliente: Cliente }>,
): { texto: string; urgente: boolean; dia?: string } | null {
  const fecha = c.cotizacion.fecha;
  switch (c.etapa) {
    case "cotizo": {
      if (c.avisarSiSeLibera && fechas) {
        return seLibero(c, fechas)
          ? { texto: "Se liberó la fecha que quería: avisarle antes que a nadie", urgente: true, dia: hoy }
          : {
              texto: "Espera a que se libere su fecha: ofrecerle las cercanas",
              urgente: false,
              dia: c.creado,
            };
      }
      if (c.esperaHasta && c.esperaHasta >= hoy && diasEntre(hoy, c.esperaHasta) <= 1) {
        return {
          texto: `La espera vence ${fechaRelativa(c.esperaHasta, hoy)}: invitar al recorrido`,
          urgente: true,
          dia: c.esperaHasta,
        };
      }
      const dias = diasEntre(c.creado, hoy);
      return dias >= 2
        ? {
            texto: `Cotizó ${dias === 1 ? "ayer" : `hace ${dias} días`} y no ha agendado recorrido`,
            urgente: dias >= 4,
            dia: hoy,
          }
        : { texto: "Mandar la cotización y ofrecer recorrido", urgente: false, dia: hoy };
    }
    case "recorrido": {
      if (!c.recorrido) return { texto: "Agendar el recorrido", urgente: true, dia: hoy };
      if (c.recorrido.dia < hoy)
        return { texto: "¿Cómo le fue en el recorrido? Registrar si apartó", urgente: true, dia: hoy };
      return {
        texto: `Recorrido a las ${horaBonita(c.recorrido.hora)}`,
        urgente: false,
        dia: c.recorrido.dia,
      };
    }
    case "aparto": {
      const limite = liquidarAntes(c);
      const falta = saldo(c);
      if (limite < hoy) return { texto: `Saldo vencido: faltan ${pesos(falta)}`, urgente: true, dia: hoy };
      const plan = estadoDelPlan(c, hoy);
      if (plan?.atraso && plan.vencidoDesde)
        return {
          texto: `Abono atrasado desde ${fechaRelativa(plan.vencidoDesde, hoy)}: ${pesos(plan.atraso)}`,
          urgente: diasEntre(plan.vencidoDesde, hoy) > 7,
          dia: plan.vencidoDesde,
        };
      if (plan?.siguiente && diasEntre(hoy, plan.siguiente.dia) <= 3)
        return {
          texto: `Abono de ${pesos(plan.siguiente.monto)} ${fechaRelativa(plan.siguiente.dia, hoy)}`,
          urgente: false,
          dia: plan.siguiente.dia,
        };
      if (diasEntre(hoy, limite) <= 10)
        return {
          texto: `Liquidar ${fechaRelativa(limite, hoy)}: faltan ${pesos(falta)}`,
          urgente: false,
          dia: limite,
        };
      return null;
    }
    case "liquidado":
      if (diasEntre(hoy, fecha) <= 7)
        return {
          texto: "Confirmar invitados, horario y menú",
          urgente: diasEntre(hoy, fecha) <= 2,
          dia: fecha,
        };
      return null;
    default:
      return null;
  }
}

export function horaBonita(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, "0")}\u00a0${h < 12 ? "a.\u00a0m." : "p.\u00a0m."}`;
}

/* ------------------------------------------------------------------------ */
/* Datos de la demo                                                          */
/* ------------------------------------------------------------------------ */

/** Un generador de números al azar que siempre da lo mismo para la misma semilla. */
function azar(semilla: string) {
  let h = 1779033703 ^ semilla.length;
  for (let i = 0; i < semilla.length; i++) {
    h = Math.imul(h ^ semilla.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function elegir<T>(r: () => number, opciones: [T, number][]): T {
  const total = opciones.reduce((s, [, p]) => s + p, 0);
  let x = r() * total;
  for (const [v, p] of opciones) {
    x -= p;
    if (x <= 0) return v;
  }
  return opciones[opciones.length - 1][0];
}

const NOMBRES_M = [
  "Andrea",
  "Valeria",
  "Mariana",
  "Fernanda",
  "Paola",
  "Daniela",
  "Karla",
  "Ximena",
  "Alejandra",
  "Sofía",
  "Lorena",
  "Claudia",
  "Brenda",
  "Yesenia",
  "Rocío",
  "Gabriela",
];
const NOMBRES_H = [
  "Luis",
  "Jesús",
  "Carlos",
  "José Ángel",
  "Manuel",
  "Ricardo",
  "Omar",
  "Héctor",
  "Adrián",
  "Rafael",
  "Iván",
  "Francisco",
  "Martín",
  "Alonso",
  "Eduardo",
  "Ramón",
];
const NINOS = [
  "Mateo",
  "Santiago",
  "Regina",
  "Emiliano",
  "Camila",
  "Leonardo",
  "Renata",
  "Iker",
  "Valentina",
  "Sebastián",
];
const APELLIDOS = [
  "Félix",
  "Inzunza",
  "Gastélum",
  "Quintero",
  "López",
  "Zazueta",
  "Ochoa",
  "Valenzuela",
  "Beltrán",
  "Castro",
  "Sauceda",
  "Avendaño",
  "Ibarra",
  "Leyva",
  "Osuna",
  "Payán",
  "Rubio",
  "Urías",
  "Camacho",
  "Medina",
  "Acosta",
  "Salazar",
  "Bojórquez",
  "Armenta",
];
const EMPRESAS = [
  "Grupo Riberas",
  "Agrícola Los Sauces",
  "Clínica del Valle",
  "Constructora Humaya",
  "Transportes del Pacífico",
  "Despacho Aguilar y Asociados",
];

const PROB_DIA = [0.3, 0.035, 0.035, 0.04, 0.05, 0.45, 0.86];
const PROB_MES = [0.85, 0.9, 1.05, 1.05, 1.05, 0.85, 0.7, 0.7, 0.8, 0.95, 1, 1.1];

function tipoPara(r: () => number, dow: number, mes: number): TipoEvento {
  if (dow === 6)
    return elegir(r, [
      ["boda", 45],
      ["xv", 35],
      ["graduacion", mes === 6 || mes === 7 ? 25 : 4],
      ["empresa", mes === 12 ? 30 : 4],
      ["cumple", 6],
    ]);
  if (dow === 5)
    return elegir(r, [
      ["empresa", mes === 12 ? 60 : 25],
      ["cumple", 25],
      ["boda", 18],
      ["xv", 15],
      ["graduacion", 10],
    ]);
  if (dow === 0)
    return elegir(r, [
      ["bautizo", 60],
      ["cumple", 25],
      ["xv", 15],
    ]);
  return elegir(r, [
    ["empresa", 70],
    ["cumple", 30],
  ]);
}

function personas(r: () => number, tipo: TipoEvento) {
  const base = TIPOS.find((t) => t.id === tipo)!.invitados;
  return Math.max(40, Math.min(340, Math.round((base * (0.65 + r() * 0.75)) / 10) * 10));
}

function telefono(r: () => number) {
  const n = () => Math.floor(r() * 10);
  return `667${n()}${n()}${n()}${n()}${n()}${n()}${n()}`;
}

function quien(r: () => number, tipo: TipoEvento): { nombre: string; festejado: string } {
  const ap = () => APELLIDOS[Math.floor(r() * APELLIDOS.length)];
  const m = NOMBRES_M[Math.floor(r() * NOMBRES_M.length)];
  const h = NOMBRES_H[Math.floor(r() * NOMBRES_H.length)];
  const apellido = ap();
  switch (tipo) {
    case "boda":
      return r() < 0.6
        ? { nombre: `${m} ${apellido}`, festejado: `Boda de ${m} y ${h}` }
        : { nombre: `${h} ${apellido}`, festejado: `Boda de ${h} y ${m}` };
    case "xv": {
      const quinceanera = NOMBRES_M[Math.floor(r() * NOMBRES_M.length)];
      return { nombre: `${m} ${apellido}`, festejado: `XV de ${quinceanera === m ? "Regina" : quinceanera}` };
    }
    case "bautizo":
      return { nombre: `${m} ${apellido}`, festejado: `Bautizo de ${NINOS[Math.floor(r() * NINOS.length)]}` };
    case "cumple": {
      const anos = elegir(r, [
        [40, 1],
        [50, 2],
        [60, 2],
        [70, 1],
        [18, 1],
      ]);
      return { nombre: `${h} ${apellido}`, festejado: `${anos} años de ${r() < 0.5 ? m : h}` };
    }
    case "empresa": {
      const empresa = EMPRESAS[Math.floor(r() * EMPRESAS.length)];
      return { nombre: `${m} ${apellido}`, festejado: `Evento de ${empresa}` };
    }
    case "graduacion":
      return { nombre: `${h} ${apellido}`, festejado: "Graduación de preparatoria" };
  }
}

function cotizacionPara(r: () => number, tipo: TipoEvento, fecha: string, mes: number): Cotizacion {
  const invitados = personas(r, tipo);
  const calor = mes >= 5 && mes <= 10;
  const espacio: Espacio =
    invitados > ESPACIOS.salon.capacidad
      ? "jardin"
      : calor
        ? r() < 0.75
          ? "salon"
          : "jardin"
        : r() < 0.8
          ? "jardin"
          : "salon";
  const paquete: Paquete = elegir(r, [
    ["lugar", 20],
    ["banquete", 35],
    ["todo", 45],
  ]);
  const sugeridos = TIPOS.find((t) => t.id === tipo)!.sugeridos;
  const extras: ExtraId[] = sugeridos.filter(() => r() < 0.6);
  if ((tipo === "boda" || tipo === "xv") && r() < 0.35) extras.push("tiffany");
  if (paquete !== "todo" && r() < 0.4) extras.push("dj");
  if (espacio === "salon") {
    const i = extras.indexOf("ceremonia");
    if (i >= 0) extras.splice(i, 1);
  }
  return { tipo, fecha, invitados, espacio, paquete, extras };
}

const forma = (r: () => number): Pago["forma"] =>
  elegir(r, [
    ["transferencia", 70],
    ["efectivo", 20],
    ["tarjeta", 10],
  ]);

/** Los pagos de un evento: el apartado y, según la etapa, abonos hasta liquidar. */
function pagosPara(
  r: () => number,
  id: string,
  total: number,
  creado: string,
  etapa: Etapa,
  fecha: string,
  hoy: string,
): Pago[] {
  const apartado = Math.round((total * APARTADO) / 100) * 100;
  const pagos: Pago[] = [{ id: `${id}p0`, dia: creado, monto: apartado, forma: forma(r) }];
  const limite = sumarDias(fecha, -DIAS_PARA_LIQUIDAR);
  if (etapa === "aparto") {
    // La mayoría va al corriente con su plan; uno de cada diez se atrasa con el último abono.
    const vencidos = planDePagos(total, apartado, creado, limite).filter((a) => a.dia < hoy);
    const atrasado = r() < 0.1;
    vencidos.forEach((a, i) => {
      if (atrasado && i === vencidos.length - 1) return;
      const dia = sumarDias(a.dia, Math.floor(r() * 4) - 1);
      pagos.push({
        id: `${id}p${i + 1}`,
        dia: dia < hoy ? dia : sumarDias(hoy, -1),
        monto: a.monto,
        forma: forma(r),
      });
    });
  } else {
    const resto = total - apartado;
    const mitad = Math.round(resto / 2 / 100) * 100;
    pagos.push({
      id: `${id}p1`,
      dia: sumarDias(creado, Math.max(5, Math.floor(diasEntre(creado, limite) / 2))),
      monto: mitad,
      forma: forma(r),
    });
    pagos.push({
      id: `${id}p2`,
      dia: sumarDias(limite, -Math.floor(r() * 6)),
      monto: resto - mitad,
      forma: forma(r),
    });
  }
  return pagos;
}

const sistema = (id: string, dia: string, texto: string): Nota => ({ id, dia, texto, sistema: true });

/** Los eventos que ya están apartados o hechos, de dos meses atrás a un año adelante. */
function eventosGenerados(hoy: string): Cliente[] {
  const clientes: Cliente[] = [];
  for (let d = -60; d <= 365; d++) {
    const fecha = sumarDias(hoy, d);
    const r = azar(`quinta-${fecha}`);
    const f = new Date(`${fecha}T12:00:00Z`);
    const dow = f.getUTCDay();
    const mes = f.getUTCMonth() + 1;
    // Las fechas lejanas todavía no se venden tanto.
    const lejania = d <= 75 ? 1 : Math.max(0.3, 1 - ((d - 75) / 290) * 0.7);
    if (r() > PROB_DIA[dow] * PROB_MES[mes - 1] * lejania) continue;

    const tipo = tipoPara(r, dow, mes);
    const cotizacion = cotizacionPara(r, tipo, fecha, mes);
    const total = cotizar(cotizacion).total;
    const anticipacion = tipo === "boda" ? 150 + Math.floor(r() * 200) : 40 + Math.floor(r() * 160);
    const creado =
      sumarDias(fecha, -anticipacion) < sumarDias(hoy, -1)
        ? sumarDias(fecha, -anticipacion)
        : sumarDias(hoy, -1 - Math.floor(r() * 20));
    const etapa: Etapa =
      d < 0
        ? "realizado"
        : d <= DIAS_PARA_LIQUIDAR
          ? "liquidado"
          : r() < 0.15 && d < 60
            ? "liquidado"
            : "aparto";
    const id = `e${fecha.replaceAll("-", "")}`;
    const { nombre, festejado } = quien(r, tipo);
    const pagos = pagosPara(r, id, total, creado, etapa, fecha, hoy);
    const completo = pagos.reduce((s, p) => s + p.monto, 0) >= total;
    clientes.push({
      id,
      nombre,
      telefono: telefono(r),
      festejado,
      origen: elegir(r, [
        ["recomendacion", 35],
        ["sitio", 25],
        ["facebook", 20],
        ["whatsapp", 15],
        ["expo", 5],
      ]),
      etapa: etapa === "aparto" && completo ? "liquidado" : etapa,
      creado,
      cotizacion,
      total,
      pagos,
      notas: [
        sistema(
          `${id}n0`,
          creado,
          `Apartó la fecha con ${pesos(Math.round((total * APARTADO) / 100) * 100)}.`,
        ),
      ],
    });
  }
  return clientes;
}

/** El primer día libre del día de la semana pedido, a partir de `desde`. */
function libreDesde(ocupadas: Set<string>, desde: string, dow: number): string {
  let dia = desde;
  while (new Date(`${dia}T12:00:00Z`).getUTCDay() !== dow || ocupadas.has(dia)) dia = sumarDias(dia, 1);
  ocupadas.add(dia);
  return dia;
}

/** Los prospectos y los casos con algo pendiente, escritos a mano para que la demo cuente algo. */
function casosDeLaDemo(hoy: string, ocupadas: Set<string>): Cliente[] {
  const caso = (
    id: string,
    base: Omit<Cliente, "id" | "total" | "pagos" | "notas" | "cotizacion"> & {
      cotizacion: Omit<Cotizacion, "fecha">;
      fecha: string;
      notas: [number, string][];
      pagos?: [number, number, Pago["forma"]][];
    },
  ): Cliente => {
    const cotizacion = { ...base.cotizacion, fecha: base.fecha };
    const { fecha: _f, notas, pagos, ...resto } = base;
    void _f;
    return {
      ...resto,
      id,
      cotizacion,
      total: cotizar(cotizacion).total,
      pagos: (pagos ?? []).map(([dias, monto, f], i) => ({
        id: `${id}p${i}`,
        dia: sumarDias(hoy, dias),
        monto,
        forma: f,
      })),
      notas: notas.map(([dias, texto], i) => ({ id: `${id}n${i}`, dia: sumarDias(hoy, dias), texto })),
    };
  };

  const s = (desde: number, dow = 6) => libreDesde(ocupadas, sumarDias(hoy, desde), dow);

  // Un evento apartado que ya debió liquidarse y otro que está por llegar al límite.
  const vencido = s(9);
  const porLiquidar = s(22);
  const vencidoTotal = cotizar({
    tipo: "xv",
    fecha: vencido,
    invitados: 170,
    espacio: "salon",
    paquete: "todo",
    extras: ["foto", "dulces"],
  }).total;
  const porLiquidarTotal = cotizar({
    tipo: "boda",
    fecha: porLiquidar,
    invitados: 220,
    espacio: "jardin",
    paquete: "banquete",
    extras: ["ceremonia", "dj", "taquiza"],
  }).total;

  return [
    caso("c01", {
      nombre: "Daniela Zazueta",
      telefono: "6671230101",
      festejado: "Boda de Daniela y Omar",
      origen: "sitio",
      etapa: "cotizo",
      creado: sumarDias(hoy, -2),
      esperaHasta: sumarDias(hoy, 1),
      fecha: s(110),
      cotizacion: {
        tipo: "boda",
        invitados: 180,
        espacio: "jardin",
        paquete: "todo",
        extras: ["ceremonia", "foto"],
      },
      notas: [[-2, "Cotizó en el sitio y detuvo la fecha. Quiere ceremonia a la puesta de sol."]],
    }),
    caso("c02", {
      nombre: "Héctor Gastélum",
      telefono: "6671230102",
      festejado: "Evento de Constructora Humaya",
      origen: "whatsapp",
      etapa: "cotizo",
      creado: sumarDias(hoy, -5),
      fecha: s(12, 5),
      cotizacion: { tipo: "empresa", invitados: 140, espacio: "salon", paquete: "todo", extras: ["hora"] },
      notas: [[-5, "Pidió precio para la posada de su empresa. Le mandé la cotización por WhatsApp."]],
    }),
    caso("c03", {
      nombre: "Rocío Avendaño",
      telefono: "6671230103",
      festejado: "XV de Ximena",
      origen: "facebook",
      etapa: "recorrido",
      creado: sumarDias(hoy, -6),
      recorrido: { dia: hoy, hora: "17:30" },
      esperaHasta: sumarDias(hoy, 2),
      fecha: s(150),
      cotizacion: {
        tipo: "xv",
        invitados: 200,
        espacio: "jardin",
        paquete: "todo",
        extras: ["foto", "dulces", "taquiza"],
      },
      notas: [[-6, "Vio el anuncio en Facebook. Viene con la quinceañera y el papá."]],
    }),
    caso("c04", {
      nombre: "Alonso Bojórquez",
      telefono: "6671230104",
      festejado: "Boda de Alonso y Fernanda",
      origen: "recomendacion",
      etapa: "recorrido",
      creado: sumarDias(hoy, -4),
      recorrido: { dia: sumarDias(hoy, 1), hora: "18:00" },
      fecha: s(200),
      cotizacion: {
        tipo: "boda",
        invitados: 250,
        espacio: "jardin",
        paquete: "banquete",
        extras: ["ceremonia", "tiffany", "dj"],
      },
      notas: [[-4, "Lo recomendó la boda Inzunza de octubre."]],
    }),
    caso("c05", {
      nombre: "Brenda Salazar",
      telefono: "6671230105",
      festejado: "Bautizo de Iker",
      origen: "sitio",
      etapa: "recorrido",
      creado: sumarDias(hoy, -8),
      recorrido: { dia: sumarDias(hoy, -1), hora: "11:00" },
      fecha: s(45, 0),
      cotizacion: {
        tipo: "bautizo",
        invitados: 90,
        espacio: "jardin",
        paquete: "banquete",
        extras: ["dulces"],
      },
      notas: [[-8, "Cotizó en el sitio un domingo en la mañana."]],
    }),
    caso("c06", {
      nombre: "Gabriela Camacho",
      telefono: "6671230106",
      festejado: "XV de Renata",
      origen: "recomendacion",
      etapa: "aparto",
      creado: sumarDias(hoy, -160),
      fecha: vencido,
      cotizacion: {
        tipo: "xv",
        invitados: 170,
        espacio: "salon",
        paquete: "todo",
        extras: ["foto", "dulces"],
      },
      pagos: [
        [-160, Math.round((vencidoTotal * APARTADO) / 100) * 100, "transferencia"],
        [-70, 30_000, "efectivo"],
      ],
      notas: [
        [-160, "Apartó en el recorrido."],
        [-3, "Dice que liquida el viernes con la transferencia del padrino."],
      ],
    }),
    caso("c07", {
      nombre: "Ricardo Payán",
      telefono: "6671230107",
      festejado: "Boda de Ricardo y Sofía",
      origen: "expo",
      etapa: "aparto",
      creado: sumarDias(hoy, -240),
      fecha: porLiquidar,
      cotizacion: {
        tipo: "boda",
        invitados: 220,
        espacio: "jardin",
        paquete: "banquete",
        extras: ["ceremonia", "dj", "taquiza"],
      },
      pagos: [
        [-240, Math.round((porLiquidarTotal * APARTADO) / 100) * 100, "tarjeta"],
        [-90, 60_000, "transferencia"],
      ],
      notas: [[-240, "Los conocimos en la Expo de bodas. Apartaron ahí mismo."]],
    }),
    caso("c08", {
      nombre: "Karla Medina",
      telefono: "6671230108",
      festejado: "50 años de Ramón",
      origen: "sitio",
      etapa: "perdido",
      creado: sumarDias(hoy, -20),
      fecha: s(30),
      cotizacion: { tipo: "cumple", invitados: 120, espacio: "salon", paquete: "banquete", extras: [] },
      motivo: "Se fue a un salón más barato",
      notas: [[-14, "Le pareció caro el sábado; le ofrecí viernes y no quiso."]],
    }),
  ];
}

export function sembrar(hoy: string): DatosPanel {
  const generados = eventosGenerados(hoy);
  const ocupadas = new Set(generados.map((c) => c.cotizacion.fecha));
  return { version: 2, dia: hoy, clientes: [...casosDeLaDemo(hoy, ocupadas), ...generados] };
}

/**
 * Mueve los datos guardados al día de hoy en semanas completas, para que los
 * sábados sigan siendo sábados y "mañana" siga siendo mañana (más o menos).
 * Lo que llegó desde el sitio no se mueve.
 */
export function recorrer(datos: DatosPanel, hoy: string): DatosPanel {
  const semanas = Math.floor(diasEntre(datos.dia, hoy) / 7);
  if (semanas <= 0) return datos;
  const n = semanas * 7;
  const m = (d: string) => sumarDias(d, n);
  return {
    version: 2,
    dia: m(datos.dia),
    clientes: datos.clientes.map((c) =>
      c.propio
        ? c
        : {
            ...c,
            creado: m(c.creado),
            cotizacion: { ...c.cotizacion, fecha: m(c.cotizacion.fecha) },
            recorrido: c.recorrido && { ...c.recorrido, dia: m(c.recorrido.dia) },
            esperaHasta: c.esperaHasta && m(c.esperaHasta),
            pagos: c.pagos.map((p) => ({ ...p, dia: m(p.dia) })),
            notas: c.notas.map((x) => ({ ...x, dia: m(x.dia) })),
          },
    ),
  };
}

/** "sáb 14 mar" para listas cortas. */
export function fechaDeEvento(c: Cliente): string {
  return fechaCorta(c.cotizacion.fecha);
}
