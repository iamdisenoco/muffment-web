import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Cursor } from "@/components/Cursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description:
    "Lo que más nos preguntan: materiales, tiempos de entrega, colores, garantía y cada forma de poner la información en tu aviso MUFFMENT.",
};

type Faq = {
  q: string;
  /** Ancla para enlazar la respuesta (al abrir el enlace, el navegador despliega el <details>). */
  id?: string;
  /** Bloques de la respuesta: un texto es un párrafo; una lista de textos, una lista con viñetas. */
  a: (string | string[])[];
  /** Enlaces internos a otras respuestas (solo en «¿Cómo pongo la información…?»). */
  links?: { label: string; text: string; href: string }[];
  cta?: { label: string; href: string };
};

// Fuente: showroom-fuente/productos.json y el Paso 2 del showroom (index.src.html,
// rama claude/showroom-fuente). Los valores marcados en el showroom como
// «* Valor supuesto» aquí dicen «valor por confirmar». No agregar datos sin
// confirmar con el dueño (p. ej. «proceso de metalizado» sigue pendiente).
const FAQS: Faq[] = [
  // ── Generales ─────────────────────────────────────────────────────────
  {
    q: "¿Quiénes son MUFFMENT?",
    a: ["Somos una empresa de diseño. Todo lo diseñamos nosotros, desde cero."],
  },
  {
    q: "¿De qué están hechos los avisos?",
    a: [
      "Casi todos son de lámina de acero, cortada a láser y doblada. Según el modelo, la lámina es galvanizada o cold rolled.",
      "El Aviso de Pared Cuadrado Paralelo es de aluminio. Los habladores de mesa llevan base de madera, y el Hablador de Mesa CLEAR tiene caras de acrílico.",
      "Los tornillos son de acero inoxidable y todas las piezas metálicas van con pintura electrostática.",
    ],
  },
  {
    q: "¿Por qué todos salen iguales?",
    a: ["Cortamos la lámina a láser. Así cada aviso sale igual y perfecto."],
  },
  {
    q: "¿Trabajan bajo pedido? ¿Cuánto se demoran?",
    a: ["Sí, trabajamos bajo pedido. La entrega toma aproximadamente 4 semanas."],
  },
  {
    q: "¿Cómo llega el aviso?",
    a: ["Llega para ensamblar, con su manual."],
  },
  {
    q: "¿Se puede pintar del color de mi marca?",
    a: [
      "Sí. Pintamos con pintura electrostática horneable y tenemos más de 90 colores.",
      "El único que no se pinta es el Hablador de Mesa CLEAR: es de acrílico claro con base de roble.",
    ],
    cta: { label: "Ver carta de color", href: "/colores" },
  },
  {
    q: "¿Tienen garantía?",
    a: ["Sí. Nuestros avisos tienen 3 años de garantía."],
  },
  {
    q: "¿El valor del aviso incluye la información?",
    a: [
      "No. El valor de cada aviso es por unidad y no incluye la información (el arte).",
      "La forma que elijas para poner tu información se cobra aparte y se suma al valor del aviso. Si quieres, también puedes pedir el aviso sin información.",
    ],
  },

  // ── Formas de poner la información ────────────────────────────────────
  {
    q: "¿Cómo pongo la información en mi aviso?",
    a: [
      "Tienes cinco formas. Elige según si quieres la información fija o si la vas a cambiar seguido. No todas sirven en todos los avisos, y el valor depende del tamaño del aviso.",
    ],
    links: [
      { label: "Adhesivo", text: "fijo, como un sticker.", href: "#info-adhesivo" },
      {
        label: "Lámina magnética impresa",
        text: "un imán a color que pones y quitas.",
        href: "#info-lamina",
      },
      {
        label: "Letras magnéticas",
        text: "para armar y cambiar menús y precios.",
        href: "#info-letras",
      },
      {
        label: "Letras en alto relieve",
        text: "letras metálicas con volumen.",
        href: "#info-relieve",
      },
      {
        label: "Información impresa dentro del acrílico",
        text: "solo en el Hablador de Mesa CLEAR.",
        href: "#info-impresa",
      },
      {
        label: "Otras opciones",
        text: "vinilo de corte, impresión UV de logo y diseño gráfico.",
        href: "#info-otras",
      },
    ],
  },
  {
    id: "info-adhesivo",
    q: "¿Qué es la información en adhesivo?",
    a: [
      "Es tu diseño como un sticker: se pega al aviso y queda fijo y duradero. Es ideal para información que no vas a cambiar.",
      "Sirve en todos los avisos, menos en el Hablador de Mesa CLEAR. Se cobra por cara: puedes poner uno en cada cara del aviso.",
      [
        "Avisos de piso grandes y Menú Display: $60.000 por cara.",
        "Plegable Mediano y Aviso Flag: $35.000 por cara.",
        "Avisos de pared pequeños: $18.000 por cara.",
        "Habladores de mesa: $15.000 por cara (valor por confirmar).",
      ],
    ],
  },
  {
    id: "info-lamina",
    q: "¿Qué es la lámina magnética impresa?",
    a: [
      "Es un imán grande, impreso a color con tu gráfica, que se pega al aviso. Puedes tener varias láminas y cambiarlas cuando quieras.",
      "Sirve en todos los avisos, menos en el Hablador de Mesa CLEAR. Se cobra por lámina y puedes pedir las que necesites.",
      [
        "Avisos de piso grandes y Menú Display: $95.000 por lámina.",
        "Plegable Mediano y Aviso Flag: $45.000 por lámina.",
        "Avisos de pared pequeños: $35.000 por lámina (valor por confirmar).",
        "Habladores de mesa: $15.000 por lámina (valor por confirmar).",
      ],
    ],
  },
  {
    id: "info-letras",
    q: "¿Cómo funcionan las letras magnéticas?",
    a: [
      "Son letras imantadas de 25 mm para armar tus propios mensajes. Las cambias cuando quieras, por eso son ideales para menús y precios.",
      "Vienen en un paquete de 450 letras por $320.000. Eliges si las quieres negras o blancas, y puedes pedir más de un paquete.",
      "Sirven en casi todos los avisos. No están disponibles para el Hablador de Mesa CLEAR ni para el Aviso de Pared Cuadrado Paralelo.",
    ],
  },
  {
    id: "info-relieve",
    q: "¿Qué son las letras en alto relieve?",
    a: [
      "Son letras metálicas en acero galvanizado que sobresalen 2 mm sobre tu aviso. Le dan volumen a tu marca. En el showroom las ves de ejemplo con nuestra mascota y el nombre MUFFMENT.",
      "Tú eliges el color de las letras en nuestra carta de colores. Se cobran por cara: puedes ponerlas en cada cara del aviso. No están disponibles en los habladores de mesa.",
      [
        "Avisos de piso grandes y Menú Display: $180.000 por cara (valor por confirmar).",
        "Plegable Mediano y Aviso Flag: $110.000 por cara.",
        "Avisos de pared pequeños: $65.000 por cara (valor por confirmar).",
      ],
    ],
  },
  {
    id: "info-impresa",
    q: "¿Cómo va la información impresa dentro del acrílico?",
    a: [
      "Es una hoja impresa que se mete entre las dos láminas de acrílico del Hablador de Mesa CLEAR (18 × 12 cm). Es la única forma de poner información en ese hablador.",
      "Cuesta $14.900 por impresión. Puedes pedir una por cara, máximo 2.",
    ],
  },
  {
    id: "info-otras",
    q: "¿Hay otras opciones para la información?",
    a: [
      "Sí. En algunos avisos también ofrecemos:",
      [
        "Vinilo de corte: en el Plegable Grande, el Top Shelf y el Doble Lámina.",
        "Impresión UV de logo: en el Doble Lámina.",
        "Diseño gráfico, si necesitas ayuda con tu diseño: en el Plegable Grande, el Top Shelf y el Doble Lámina.",
      ],
      "Estas opciones se cotizan aparte. Escríbenos por WhatsApp y te damos el valor.",
    ],
  },
];

export default function PreguntasFrecuentesPage() {
  return (
    <>
      <SmoothScroll />
      <Cursor />
      <Header />
      <main>
        <section
          data-header-theme="dark"
          className="bg-cobalt pb-20 pt-32 text-cream md:pb-28 md:pt-40"
        >
          <div className="mx-auto max-w-[1100px] px-6 md:px-10">
            <p className="text-xs font-medium uppercase tracking-widest text-cream/60">
              ▷ Preguntas frecuentes
            </p>
            <h1
              className="mt-6 text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.95]"
              style={{ fontFamily: "var(--font-bagel)" }}
            >
              Lo que más nos <br /> preguntan.
            </h1>

            {/* Acordeón nativo con <details>/<summary>: accesible por teclado y
                lector de pantalla sin JavaScript. */}
            <div className="mt-14 divide-y divide-cream/15 border-y border-cream/15">
              {FAQS.map((item, i) => (
                <details key={item.q} className="group" open={i === 0}>
                  <summary
                    data-cursor="hover"
                    className="flex cursor-pointer list-none items-center justify-between gap-6 py-7 text-left md:py-9 [&::-webkit-details-marker]:hidden"
                  >
                    <h2
                      className="text-2xl leading-tight md:text-4xl"
                      style={{ fontFamily: "var(--font-bagel)" }}
                    >
                      {item.q}
                    </h2>
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream/40 transition-transform group-open:rotate-45 md:h-12 md:w-12"
                      aria-hidden
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </span>
                  </summary>
                  <div
                    id={item.id}
                    className="scroll-mt-48 space-y-4 pb-8 pr-4 md:pb-10 md:pr-16"
                  >
                    {item.a.map((block, j) =>
                      typeof block === "string" ? (
                        <p
                          key={j}
                          className="text-base leading-relaxed text-cream/85 md:text-lg"
                        >
                          {block}
                        </p>
                      ) : (
                        <ul
                          key={j}
                          className="list-disc space-y-1.5 pl-5 text-base leading-relaxed text-cream/85 marker:text-cream/50 md:text-lg"
                        >
                          {block.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      ),
                    )}
                    {item.links && (
                      <ul className="space-y-2 text-base leading-relaxed text-cream/85 md:text-lg">
                        {item.links.map((link) => (
                          <li key={link.href}>
                            <a
                              href={link.href}
                              data-cursor="hover"
                              className="font-medium text-cream underline decoration-cream/40 underline-offset-4 transition-colors hover:decoration-cream"
                            >
                              {link.label}
                            </a>
                            {": "}
                            {link.text}
                          </li>
                        ))}
                      </ul>
                    )}
                    {item.cta && (
                      <Link
                        href={item.cta.href}
                        data-cursor="hover"
                        className="mt-2 inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 text-xs font-medium uppercase tracking-wider text-cobalt transition-colors hover:bg-white md:text-sm"
                      >
                        {item.cta.label}
                        <span aria-hidden>→</span>
                      </Link>
                    )}
                  </div>
                </details>
              ))}
            </div>

            {/* Cierre: WhatsApp, mismo patrón que Hero.tsx */}
            <div className="mt-16 flex flex-col items-start gap-5 md:mt-20 md:flex-row md:items-center md:justify-between">
              <p
                className="text-2xl leading-tight md:text-3xl"
                style={{ fontFamily: "var(--font-bagel)" }}
              >
                ¿Te quedó alguna duda?
              </p>
              <a
                href={whatsappLink("Hola MUFFMENT, tengo una pregunta sobre sus avisos.")}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="hover"
                className="rounded-full bg-white px-6 py-2.5 text-sm font-medium uppercase tracking-wider text-cobalt transition-colors hover:bg-cream-light"
              >
                Escríbenos por WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
