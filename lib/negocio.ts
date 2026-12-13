/** Los datos del negocio en un solo lugar: cada cliente real cambia solo este archivo. */
export const negocio = {
  nombre: "Quinta Tamarindo",
  ciudad: "Culiacán",
  direccion: "Carretera a Imala km 4.5, Culiacán, Sinaloa",
  telefono: "667 000 0000",
  /** Para enlaces de wa.me: país y número, sin signos. */
  whatsapp: "526670000000",
  horarioRecorridos: "de martes a viernes de 5 a 8 de la tarde y los sábados de 10 a 1",
  urlSitio: process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000",
  codigoFuente: "https://github.com/filibertosanudo/quinta-tamarindo",
};

export function enlaceWhatsApp(texto: string, numero = negocio.whatsapp) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
