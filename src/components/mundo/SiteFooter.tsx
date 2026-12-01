import Link from "next/link";
import { Logo } from "@/components/Logo";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export function SiteFooter({ sobrio = false }: { sobrio?: boolean } = {}) {
  return (
    <footer data-header-theme={sobrio ? undefined : "dark"} className={sobrio
      ? "border-t border-neutral-300 bg-neutral-100 text-neutral-800"
      : "has-grain relative overflow-hidden bg-cobalt text-cream"}>
      {!sobrio && <div
        aria-hidden
        className="pointer-events-none absolute -bottom-[6vw] left-1/2 select-none whitespace-nowrap text-[28vw] leading-none text-cream/[0.05] -translate-x-1/2"
        style={{ fontFamily: "var(--font-bagel)" }}
      >
        MUFFMENT
      </div>}

      <div className={`relative mx-auto px-6 md:px-10 ${sobrio ? "max-w-6xl py-10" : "max-w-[1600px] py-20 md:py-28"}`}>
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <Logo variant="white" size={sobrio ? 72 : 120} className={sobrio ? "brightness-0" : undefined} withLink={false} />
            <p
              className={sobrio ? "mt-4 font-medium" : "mt-8 max-w-[14ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[0.95] tracking-tight"}
              style={sobrio ? undefined : { fontFamily: "var(--font-bagel)" }}
            >
              Creative signs <span className={sobrio ? undefined : "text-[#f9c80e]"}>for creative</span> brands.
            </p>
          </div>

          <nav aria-label="Enlaces del pie de página" className="md:col-span-3">
            <ul className="space-y-3">
              <li><Link href="/mundo" prefetch={false} className="hover:underline">Productos</Link></li>
              <li><Link href="/preguntas-frecuentes" className="hover:underline">Preguntas frecuentes</Link></li>
            </ul>
          </nav>

          <div className="md:col-span-3">
            <WhatsAppButton variant={sobrio ? "neutro" : "primary"} className={sobrio ? undefined : "bg-cream text-cobalt hover:bg-white hover:text-cobalt-dark"}>
              Escríbenos a WhatsApp
            </WhatsAppButton>
            <p className={sobrio ? "mt-3 text-neutral-600" : "mt-3 text-cream/80"}>304 416 0172</p>
          </div>
        </div>

        <div className={`flex flex-col items-start justify-between gap-4 border-t text-xs md:flex-row md:items-center ${sobrio ? "mt-8 border-neutral-300 pt-5 text-neutral-600" : "mt-16 border-cream/15 pt-8 text-cream/60"}`}>
          <p>© {new Date().getFullYear()} MUFFMENT — by INKSPIRA. Todos los derechos reservados.</p>
          <p>Bogotá / Colombia</p>
        </div>
      </div>
    </footer>
  );
}
