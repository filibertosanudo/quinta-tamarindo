# Quinta Tamarindo: sitio para una quinta de eventos

Sitio de una quinta para bodas y XV años en Culiacán. **Quinta Tamarindo es un
negocio ficticio**, igual que sus eventos, precios y clientes: el sitio se hizo
como pieza de portafolio, para enseñar lo que se le puede construir a una quinta
o salón de eventos real.

Hecho por [Filiberto Sañudo](https://github.com/filibertosanudo). Es el quinto
sistema de la serie por giro de negocio, después de
[Marea](https://github.com/filibertosanudo/marea-restaurant) (restaurantes),
[Voltio](https://github.com/filibertosanudo/voltio) (talleres de reparación),
[Lindero](https://github.com/filibertosanudo/inmobilaria) (inmobiliarias) y
[Mediodía](https://github.com/filibertosanudo/mediodia) (paneles solares).

<p align="center">
  <img src="docs/capturas/inicio.jpg" alt="El inicio: la pregunta y el calendario con las fechas libres encendidas" width="70%">
  <img src="docs/capturas/movil-inicio.jpg" alt="El inicio en el celular" width="24%">
</p>

<details>
<summary>Más pantallas</summary>
<p align="center">
  <img src="docs/capturas/cotizar.jpg" alt="El cotizador: invitados, espacio, paquete, extras y el total" width="70%">
  <img src="docs/capturas/movil-cotizar.jpg" alt="La cotización en el celular" width="24%">
  <img src="docs/capturas/plano.jpg" alt="El plano del jardín con las mesas acomodadas bajo los tamarindos" width="70%">
  <img src="docs/capturas/movil-plano.jpg" alt="El plano en el celular" width="24%">
  <img src="docs/capturas/lugar.jpg" alt="Qué tan fresca es la noche cada mes" width="70%">
  <img src="docs/capturas/apartada.jpg" alt="La fecha queda en espera después de agendar el recorrido" width="70%">
  <img src="docs/capturas/compartir.png" alt="La imagen que aparece al compartir el enlace" width="70%">
</p>
</details>

## La idea

Quien busca dónde hacer su boda o los XV de su hija trae primero una pregunta:
*¿está libre mi fecha?* Casi todas las quintas la contestan por WhatsApp,
horas después, y el precio llega en un PDF. Aquí el inicio es esa pregunta, con
el calendario a la vista: las fechas libres están encendidas como los focos de
una guirnalda y las ocupadas, apagadas. Al elegir una, el sitio dice a qué hora
se mete el sol ese día y qué tan fresca será la noche, y de ahí sale una
cotización completa, el acomodo de las mesas y el recorrido para conocer el
lugar, con la fecha detenida mientras tanto.

## Qué tiene

- **Fechas libres a la vista.** Un año de calendario con lo libre, lo apartado
  y lo que alguien tiene en espera. Si la fecha ya está ocupada, el sitio
  sugiere los sábados libres más cercanos en vez de solo decir que no.
- **El sol y el calor de ese día.** La hora en que se mete el sol en Culiacán
  se calcula para la fecha elegida, y con ella la hora sugerida de la ceremonia
  (45 minutos antes, con la luz de la tarde). También dice qué temperatura
  suele hacer a las nueve de la noche ese mes, y en los meses de calor
  recomienda el salón con clima.
- **Cotización al momento, con IVA.** El precio sale del día (sábado, viernes,
  domingo o entre semana), el espacio, los invitados, el paquete (solo el
  lugar, con banquete o todo incluido) y los extras. Cada evento trae sus
  extras sugeridos: la ceremonia para una boda, la mesa de dulces para unos XV.
  El recibo enseña cada renglón, el costo por invitado, el apartado del 30 % y
  hasta cuándo se liquida.
- **Así se acomodan tus invitados.** El plano del jardín o del salón con las
  mesas de 10 llenándose desde la pista hacia afuera: en el jardín quedan bajo
  los tamarindos, con las guirnaldas de árbol a árbol. Dice cuántas mesas son y
  si sobra o falta lugar.
- **Qué tan fresca es la noche.** Una gráfica de la temperatura típica a las
  nueve de la noche, mes por mes, con la línea de los 28 °C, y una tabla para
  quien no ve la gráfica.
- **Agenda el recorrido y te detenemos la fecha.** Nombre, WhatsApp, quién
  festeja, día y hora del recorrido (de martes a viernes en la tarde y el
  sábado en la mañana). Abre WhatsApp con la cotización ya escrita, y la fecha
  queda en espera tres días sin pagar nada: en el calendario se ve punteada
  para los demás. La confirmación lleva un enlace para verla llegar al panel.
- **Siempre a un toque de agendar.** En el celular, al dejar atrás el inicio
  queda abajo una barra con la fecha, el total y el botón del recorrido.
- **Preguntas frecuentes** sobre el apartado, cuándo se liquida, los cambios de
  fecha, la banda, la banquetera o el pastel propios y qué pasa si llueve.
- **Imagen para compartir** por WhatsApp con la pregunta y el calendario,
  ícono, `robots.txt` y `sitemap.xml`.
- **Accesible:** el calendario es una tabla de botones con el estado de cada día
  en su nombre, los botones de opción usan `aria-pressed`, las respuestas se
  anuncian con `aria-live`, el foco se ve en fondo claro y oscuro, y se respeta
  "reducir movimiento". Revisado con axe en computadora y celular, sin
  problemas.

## Panel de la quinta

En `/panel` está lo que ve el dueño. Los recorridos que se agendan en el sitio
llegan solos, con la cotización de cada cliente.

<p align="center">
  <img src="docs/capturas/panel-hoy.jpg" alt="Hoy: cobrado, por cobrar, pendientes y sábados libres" width="70%">
  <img src="docs/capturas/movil-panel.jpg" alt="El panel en el celular" width="24%">
</p>

<details>
<summary>Más pantallas del panel</summary>
<p align="center">
  <img src="docs/capturas/panel-calendario.jpg" alt="El calendario del mes con eventos, esperas y recorridos" width="70%">
  <img src="docs/capturas/panel-clientes.jpg" alt="Los clientes por etapa" width="70%">
  <img src="docs/capturas/panel-ficha.jpg" alt="La ficha de un cliente con el siguiente paso y sus pagos" width="70%">
</p>
</details>

- **Hoy.** Lo cobrado en el mes, lo que falta por cobrar de los eventos
  apartados, los prospectos con el dinero que hay en juego y cuántos sábados
  de los próximos tres meses ya están vendidos. Abajo, lo que toca hoy y mañana
  (las esperas por vencer, los recorridos, los saldos vencidos, primero), los
  eventos de las próximas dos semanas, lo que hay que cobrar en los próximos 30
  días y los sábados libres de cada mes, para saber cuáles mover en redes.
- **Calendario del mes** con los eventos (liquidados y con saldo), las fechas
  en espera y los recorridos. En el celular se vuelve una agenda.
- **Clientes por etapa:** cotizó, recorrido, apartó y liquidado; aparte, los
  que no siguieron, con el motivo. Cada tarjeta dice qué sigue con ese cliente.
- **La ficha de cada cliente** con su evento y el **siguiente paso**: un
  mensaje de WhatsApp ya escrito para ese momento (invitar al recorrido,
  confirmarlo, preguntar cómo le fue, recordar el saldo, confirmar invitados y
  menú) y el botón para avanzarlo.
- **Pagos y abonos.** El apartado sugerido es el 30 % y cada abono sugiere lo
  que falta. Con el primer pago la fecha queda apartada; con el último, el
  evento pasa solo a liquidado. Cada pago tiene un botón para mandar el recibo
  por WhatsApp.
- Notas por cliente y un enlace con `#id` para abrir a cualquiera desde el
  resumen, el calendario o el sitio.

En la demo los datos viven en el navegador de quien la prueba (no hay
servidor): cada quien mueve su propia copia, las fechas de muestra se recorren
por semanas completas para que los sábados sigan siendo sábados, y "Reiniciar
demo" vuelve al principio.

## Los cálculos

Todo está en `lib/`, sin dependencias:

| Archivo | Qué hace |
| --- | --- |
| `lib/quinta.ts` | Tipos de evento, espacios, paquetes, renta por día, extras y la cotización con apartado |
| `lib/clima.ts` | Puesta de sol en Culiacán para cualquier fecha, hora de la ceremonia y temperatura de la noche por mes |
| `lib/plano.ts` | Plano del jardín y del salón, lugares para mesas y el acomodo desde la pista |
| `lib/fechas.ts` | Fechas en la zona horaria de Culiacán |
| `lib/panel/` | Eventos y clientes de muestra, etapas, pagos y el almacén del panel |

Los precios son de ejemplo. Una quinta real cambia sus rentas, paquetes y
extras en `lib/quinta.ts` y sus datos en `lib/negocio.ts`.

## Diseño

La quinta de noche: el verde casi negro del jardín bajo los árboles y el
amarillo de los focos de la guirnalda, que es también como se marcan las fechas
libres. Los títulos van en Young Serif, redonda y cálida como una invitación;
el texto, en Onest. El rosa se reserva para agendar y para lo que urge.

## Correr el proyecto

```bash
npm install
npm run dev
```

Next.js 16 (App Router), React 19 y Tailwind CSS 4. No necesita base de datos
ni llaves: se publica tal cual en Vercel.
