import type { Metadata } from "next";
import { Calendario } from "@/components/panel/Calendario";

export const metadata: Metadata = { title: "Calendario" };

export default function PaginaCalendario() {
  return <Calendario />;
}
