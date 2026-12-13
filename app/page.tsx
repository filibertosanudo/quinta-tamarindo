import { BarraMovil } from "@/components/BarraMovil";
import { Cotizar } from "@/components/Cotizar";
import { ProveedorEvento } from "@/components/Evento";
import { Galeria, Opiniones } from "@/components/Fotos";
import { Inicio } from "@/components/Inicio";
import { Plano } from "@/components/Plano";
import { Portada } from "@/components/Portada";
import { Recorrido } from "@/components/Recorrido";
import { Lugar, Pie, Preguntas } from "@/components/Secciones";
import { WhatsAppFlotante } from "@/components/WhatsAppFlotante";

export default function Pagina() {
  return (
    <ProveedorEvento>
      <Portada />
      <main>
        <Inicio />
        <Galeria />
        <Cotizar />
        <Plano />
        <Opiniones />
        <Lugar />
        <Preguntas />
        <Recorrido />
      </main>
      <Pie />
      <BarraMovil />
      <WhatsAppFlotante />
    </ProveedorEvento>
  );
}
