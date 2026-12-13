import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Quinta Tamarindo: ve qué sábados quedan libres y cotiza tu boda o XV años en Culiacán";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fuente = (archivo: string) => readFile(join(process.cwd(), "assets/fuentes", archivo));

export default async function Imagen() {
  return new Response(await generar(), { headers: { "Content-Type": contentType } });
}

const NOCHE = "#0f2620";
const NOCHE_2 = "#1b3b31";
const FOCO = "#ffd36e";
const PAPEL = "#f1f4ef";

// Febrero de 2027 empieza en lunes. Los días apagados ya tienen evento.
const OCUPADOS = new Set([6, 20, 21, 27]);
const ELEGIDO = 13;

/** Lo que se ve al compartir el enlace: la misma pregunta y el calendario del inicio. */
async function generar() {
  "use cache";
  const [young, onest, onestFuerte] = await Promise.all([
    fuente("YoungSerif-400.ttf"),
    fuente("Onest-400.ttf"),
    fuente("Onest-600.ttf"),
  ]);
  const celdas: (number | null)[] = [
    null,
    ...Array.from({ length: 28 }, (_, i) => i + 1),
    ...Array<null>(6).fill(null),
  ];
  const semanas = Array.from({ length: 5 }, (_, s) => celdas.slice(s * 7, s * 7 + 7));
  const focos = [70, 190, 310, 430, 550, 670, 790, 910, 1030, 1150];
  const alto = (x: number) => 40 + 30 * Math.sin((x / 1200) * Math.PI * 2 + 0.6);

  const imagen = new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: NOCHE,
        color: PAPEL,
        fontFamily: "Onest",
      }}
    >
      <svg width="1200" height="110" viewBox="0 0 1200 110" style={{ position: "absolute", top: 0, left: 0 }}>
        <path
          d={`M0 ${alto(0)} ${Array.from({ length: 25 }, (_, i) => `L${i * 50} ${alto(i * 50)}`).join(" ")}`}
          stroke="#2c5244"
          strokeWidth="3"
          fill="none"
        />
        {focos.map((x) => (
          <g key={x}>
            <circle cx={x} cy={alto(x) + 20} r="34" fill={FOCO} fillOpacity="0.06" />
            <circle cx={x} cy={alto(x) + 20} r="22" fill={FOCO} fillOpacity="0.1" />
            <line x1={x} y1={alto(x)} x2={x} y2={alto(x) + 12} stroke="#2c5244" strokeWidth="4" />
            <circle cx={x} cy={alto(x) + 20} r="10" fill={FOCO} />
          </g>
        ))}
      </svg>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "150px 0 60px 72px",
          width: 640,
        }}
      >
        <div style={{ display: "flex", fontFamily: "Young", fontSize: 88, lineHeight: 1.02 }}>
          ¿Qué fecha tienes en mente?
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: "Young", fontSize: 40 }}>Quinta Tamarindo</span>
          <span style={{ fontSize: 26, color: "#c9d3cd" }}>Bodas y XV años en Culiacán</span>
        </div>
      </div>

      <div
        style={{
          marginLeft: "auto",
          marginRight: 72,
          alignSelf: "center",
          marginTop: 70,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          background: NOCHE_2,
          borderRadius: 28,
          padding: "26px 30px 30px",
        }}
      >
        <span style={{ fontFamily: "Young", fontSize: 34 }}>Febrero</span>
        <span style={{ fontSize: 19, color: "#c9d3cd", marginBottom: 12 }}>Queda un sábado libre</span>
        {semanas.map((semana, s) => (
          <div key={s} style={{ display: "flex" }}>
            {semana.map((d, i) => {
              const ocupado = d !== null && OCUPADOS.has(d);
              const elegido = d === ELEGIDO;
              return (
                <div
                  key={i}
                  style={{
                    width: 54,
                    height: 54,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 27,
                    fontSize: 22,
                    fontWeight: elegido ? 600 : 400,
                    background: elegido ? FOCO : "transparent",
                    boxShadow: elegido ? `0 0 26px ${FOCO}` : "none",
                    color: elegido ? NOCHE : ocupado ? "#7d8f86" : FOCO,
                  }}
                >
                  {d ?? ""}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Young", data: young, weight: 400, style: "normal" },
        { name: "Onest", data: onest, weight: 400, style: "normal" },
        { name: "Onest", data: onestFuerte, weight: 600, style: "normal" },
      ],
    },
  );
  return new Uint8Array(await imagen.arrayBuffer());
}
