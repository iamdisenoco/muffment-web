import Link from "next/link";
import { CartLink } from "./CartLink";
import { Logo } from "@/components/Logo";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export function SiteHeader({ sobrio = false }: { sobrio?: boolean } = {}) {
  return (
    <header className={`fixed inset-x-0 top-0 z-50 ${sobrio ? "border-b border-neutral-300 bg-white" : ""}`}>
      <div className="mx-auto grid max-w-[1600px] grid-cols-[auto_1fr_auto] items-center gap-2 px-3 py-4 md:grid-cols-[1fr_auto_1fr] md:gap-4 md:px-10">
        <Link
          href="/bienvenida"
          aria-label="MUFFMENT — Inicio"
          className={`w-fit rounded-full p-1.5 ${sobrio ? "bg-neutral-800" : "bg-cobalt/90"}`}
        >
          <Logo variant="icon-cream" size={36} withLink={false} />
        </Link>

        <nav
          aria-label="Navegación principal"
          className={`flex w-fit items-center justify-self-center rounded-full p-1 text-center text-xs md:text-base ${sobrio
            ? "font-medium"
            : "border border-cream/30 bg-cobalt/90 text-cream backdrop-blur-md"}`}
          style={sobrio ? undefined : { fontFamily: "var(--font-bagel)" }}
        >
          <Link href="/mundo" prefetch={false} className={`rounded-full px-2 py-2 md:px-5 ${sobrio ? "hover:bg-neutral-100" : "hover:bg-cream/15"}`}>
            Productos
          </Link>
          <Link href="/preguntas-frecuentes" className={`rounded-full px-2 py-2 whitespace-nowrap leading-tight md:px-5 ${sobrio ? "hover:bg-neutral-100" : "hover:bg-cream/15"}`}>
            <span className="min-[480px]:hidden">Preguntas</span>
            <span className="hidden min-[480px]:inline">Preguntas frecuentes</span>
          </Link>
          <CartLink sobrio={sobrio} />
        </nav>

        <WhatsAppButton
          message="Hola MUFFMENT, quisiera saber más de los avisos."
          size="sm"
          variant={sobrio ? "neutro" : "primary"}
          className={`justify-self-end gap-1.5 whitespace-nowrap px-2.5 text-xs md:px-4 md:text-sm ${sobrio ? "" : "bg-cream text-cobalt hover:bg-white"}`}
        >
          <span className="sr-only sm:not-sr-only">¡Hablemos!</span>
        </WhatsAppButton>
      </div>
    </header>
  );
}
