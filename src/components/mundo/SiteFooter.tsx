import Link from "next/link";
import { Logo } from "@/components/Logo";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export function SiteFooter() {
  return (
    <footer data-header-theme="dark" className="has-grain relative overflow-hidden bg-cobalt text-cream">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-[6vw] left-1/2 select-none whitespace-nowrap text-[28vw] leading-none text-cream/[0.05] -translate-x-1/2"
        style={{ fontFamily: "var(--font-bagel)" }}
      >
        MUFFMENT
      </div>

      <div className="relative mx-auto max-w-[1600px] px-6 py-20 md:px-10 md:py-28">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <Logo variant="white" size={120} withLink={false} />
            <p
              className="mt-8 max-w-[14ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[0.95] tracking-tight"
              style={{ fontFamily: "var(--font-bagel)" }}
            >
              Creative signs <span className="text-[#f9c80e]">for creative</span> brands.
            </p>
          </div>

          <nav aria-label="Enlaces del pie de página" className="md:col-span-3">
            <ul className="space-y-3">
              <li><Link href="/mundo" prefetch={false} className="hover:underline">Productos</Link></li>
              <li><Link href="/preguntas-frecuentes" className="hover:underline">Preguntas frecuentes</Link></li>
            </ul>
          </nav>

          <div className="md:col-span-3">
            <WhatsAppButton className="bg-cream text-cobalt hover:bg-white hover:text-cobalt-dark">
              Escríbenos a WhatsApp
            </WhatsAppButton>
            <p className="mt-3 text-cream/80">304 416 0172</p>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-cream/15 pt-8 text-xs text-cream/60 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} MUFFMENT — by INKSPIRA. Todos los derechos reservados.</p>
          <p>Bogotá / Colombia</p>
        </div>
      </div>
    </footer>
  );
}
