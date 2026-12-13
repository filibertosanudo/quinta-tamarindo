import type { Metadata, Viewport } from "next";
import { Onest, Young_Serif } from "next/font/google";
import "./globals.css";
import { negocio } from "@/lib/negocio";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });
const young = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--font-young" });

export const metadata: Metadata = {
  metadataBase: new URL(negocio.urlSitio),
  title: {
    default: "Quinta para bodas y XV años en Culiacán | Quinta Tamarindo",
    template: "%s | Quinta Tamarindo",
  },
  description:
    "Mira qué fechas quedan libres, cotiza tu boda, XV años o evento al momento según tus invitados y detén tu fecha tres días sin pagar mientras vienes a conocer.",
  openGraph: { locale: "es_MX", type: "website", siteName: "Quinta Tamarindo" },
};

export const viewport: Viewport = { themeColor: "#0f2620" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${onest.variable} ${young.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
