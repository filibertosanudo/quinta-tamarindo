import { BarraMovil } from "@/components/BarraMovil";
import { Cotizar } from "@/components/Cotizar";
import { ProveedorEvento } from "@/components/Evento";
import { Guirnalda, Inicio } from "@/components/Inicio";
import { Encabezado } from "@/components/Marca";
import { Plano } from "@/components/Plano";
import { Recorrido } from "@/components/Recorrido";
import { Lugar, Pie, Preguntas } from "@/components/Secciones";

export default function Pagina() {
  return (
    <ProveedorEvento>
      <div className="relative overflow-hidden bg-noche pt-16 sm:pt-20">
        <Guirnalda />
        <Encabezado />
      </div>
      <main>
        <Inicio />
        <Cotizar />
        <Plano />
        <Lugar />
        <Preguntas />
        <Recorrido />
      </main>
      <Pie />
      <BarraMovil />
    </ProveedorEvento>
  );
}
