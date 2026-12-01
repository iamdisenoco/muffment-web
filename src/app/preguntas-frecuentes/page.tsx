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
    "Lo que más nos preguntan: materiales, tiempos de entrega, colores, garantía y cómo llega tu aviso MUFFMENT.",
};

type Faq = {
  q: string;
  a: string;
  cta?: { label: string; href: string };
};

// Contenido aprobado. No agregar datos sin confirmar con el dueño
// (p. ej. «proceso de metalizado» está pendiente de confirmación).
const FAQS: Faq[] = [
  {
    q: "¿Quiénes son MUFFMENT?",
    a: "Somos una empresa de diseño. Todo lo diseñamos nosotros, desde cero.",
  },
  {
    q: "¿De qué están hechos los productos?",
    a: "Todo es en lámina metálica plegada, galvanizada o inoxidable, así que no se oxida.",
  },
  {
    q: "¿Por qué todos salen iguales?",
    a: "Todo se corta a láser, lo que garantiza que cada producto salga igual y perfecto.",
  },
  {
    q: "¿Trabajan bajo pedido? ¿Cuánto se demora?",
    a: "Sí, trabajamos bajo pedido. El tiempo de entrega es de aproximadamente 4 semanas.",
  },
  {
    q: "¿Cómo llega el producto?",
    a: "Llega para ensamblar, con su manual.",
  },
  {
    q: "¿Se puede pintar del color de mi marca?",
    a: "Pintamos con una pintura horneable. Tenemos más de 90 colores disponibles.",
    cta: { label: "Ver carta de color", href: "/colores" },
  },
  {
    q: "¿Tienen garantía?",
    a: "Nuestros productos cuentan con 3 años de garantía.",
  },
  {
    q: "¿Cómo pongo la información en mi aviso?",
    a: "Tenemos varias opciones para poner la info, sea que la necesites fija o cambiable. Vinilo, letras magnéticas, papel impreso intercambiable, etc.",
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
                  <div className="pb-8 pr-4 md:pb-10 md:pr-16">
                    <p className="text-base leading-relaxed text-cream/85 md:text-lg">
                      {item.a}
                    </p>
                    {item.cta && (
                      <Link
                        href={item.cta.href}
                        data-cursor="hover"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 text-xs font-medium uppercase tracking-wider text-cobalt transition-colors hover:bg-white md:text-sm"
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
