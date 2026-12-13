import type { Espacio } from "./quinta";

/**
 * El acomodo de las mesas en cada espacio, en metros. Las mesas son redondas
 * de 10 (1.8 m con las sillas alrededor ocupan unos 3 m) y se acomodan de la
 * pista hacia afuera: las primeras que se llenan son las más cercanas a donde
 * pasa todo. En el jardín se esquivan los troncos de los tamarindos; bajo la
 * copa sí van mesas, que es justo donde se quiere estar.
 */

export type Rect = { x: number; y: number; ancho: number; alto: number; nombre: string };
export type Arbol = { x: number; y: number; copa: number };
export type Mesa = { x: number; y: number };

export type Plano = {
  ancho: number;
  alto: number;
  pista: Rect;
  escenario: Rect;
  honor: Rect;
  barra: Rect;
  entrada: { x: number; y: number };
  arboles: Arbol[];
  /** Todos los lugares para mesa, de la pista hacia afuera. */
  lugares: Mesa[];
};

export const RADIO_MESA = 0.9;
const HUELLA = 1.55; // radio de la mesa con las sillas ocupadas
const PASO = 3.6; // de centro a centro, para que se pueda pasar entre mesas

const choca = (m: Mesa, r: Rect, margen: number) =>
  m.x > r.x - margen - HUELLA &&
  m.x < r.x + r.ancho + margen + HUELLA &&
  m.y > r.y - margen - HUELLA &&
  m.y < r.y + r.alto + margen + HUELLA;

function acomodar(base: Omit<Plano, "lugares">): Plano {
  const { ancho, alto, pista, escenario, honor, barra, entrada, arboles } = base;
  const centro = { x: pista.x + pista.ancho / 2, y: pista.y + pista.alto / 2 };
  const lugares: Mesa[] = [];
  // Filas desfasadas (tresbolillo): caben más y se ve mejor desde la pista.
  for (let fila = 0, y = 1.9; y <= alto - 1.9; fila++, y += PASO * 0.9) {
    for (let x = 1.9 + (fila % 2 ? PASO / 2 : 0); x <= ancho - 1.9; x += PASO) {
      const m = { x, y };
      if ([pista, escenario, honor, barra].some((r) => choca(m, r, r === pista ? 0.8 : 0.3))) continue;
      if (arboles.some((a) => Math.hypot(a.x - m.x, a.y - m.y) < HUELLA + 0.9)) continue;
      if (Math.hypot(entrada.x - m.x, entrada.y - m.y) < 3.2) continue;
      lugares.push(m);
    }
  }
  lugares.sort(
    (a, b) => Math.hypot(a.x - centro.x, a.y - centro.y) - Math.hypot(b.x - centro.x, b.y - centro.y),
  );
  return { ...base, lugares };
}

export const PLANOS: Record<Espacio, Plano> = {
  jardin: acomodar({
    ancho: 37,
    alto: 26,
    pista: { x: 13, y: 5, ancho: 10, alto: 8, nombre: "Pista" },
    escenario: { x: 14, y: 0.8, ancho: 8, alto: 2.8, nombre: "DJ o banda" },
    honor: { x: 14.5, y: 14.4, ancho: 7, alto: 1.2, nombre: "Mesa de honor" },
    barra: { x: 32, y: 0.8, ancho: 3.2, alto: 6.5, nombre: "Barra" },
    entrada: { x: 18, y: 26 },
    arboles: [
      { x: 5, y: 5, copa: 5.5 },
      { x: 29, y: 10, copa: 5 },
      { x: 28, y: 21, copa: 5.5 },
      { x: 7, y: 18, copa: 5 },
    ],
  }),
  salon: acomodar({
    ancho: 30,
    alto: 19,
    pista: { x: 10, y: 4, ancho: 8, alto: 6.5, nombre: "Pista" },
    escenario: { x: 10, y: 0.6, ancho: 8, alto: 2.4, nombre: "DJ o banda" },
    honor: { x: 10.5, y: 11.6, ancho: 7, alto: 1.2, nombre: "Mesa de honor" },
    barra: { x: 0.6, y: 0.6, ancho: 3, alto: 6, nombre: "Barra" },
    entrada: { x: 15, y: 19 },
    arboles: [],
  }),
};
