import Link from "next/link";
import { CartLink } from "./CartLink";
import { Logo } from "@/components/Logo";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto grid max-w-[1600px] grid-cols-[auto_1fr_auto] items-center gap-2 px-3 py-4 md:grid-cols-[1fr_auto_1fr] md:gap-4 md:px-10">
        <Link
          href="/bienvenida"
          aria-label="MUFFMENT — Inicio"
          className="w-fit rounded-full bg-cobalt/90 p-1.5"
        >
          <Logo variant="icon-cream" size={36} withLink={false} />
        </Link>

        <nav
          aria-label="Navegación principal"
          className="flex w-fit items-center justify-self-center rounded-full border border-cream/30 bg-cobalt/90 p-1 text-center text-xs text-cream backdrop-blur-md md:text-base"
          style={{ fontFamily: "var(--font-bagel)" }}
        >
          <Link href="/mundo" prefetch={false} className="rounded-full px-2 py-2 hover:bg-cream/15 md:px-5">
            Productos
          </Link>
          <Link href="/preguntas-frecuentes" className="rounded-full px-2 py-2 whitespace-nowrap leading-tight hover:bg-cream/15 md:px-5">
            <span className="min-[480px]:hidden">Preguntas</span>
            <span className="hidden min-[480px]:inline">Preguntas frecuentes</span>
          </Link>
          <CartLink />
        </nav>

        <WhatsAppButton
          message="Hola MUFFMENT, quisiera saber más de los avisos."
          size="sm"
          className="justify-self-end gap-1.5 whitespace-nowrap bg-cream px-2.5 text-xs text-cobalt hover:bg-white md:px-4 md:text-sm"
        >
          <span className="sr-only sm:not-sr-only">¡Hablemos!</span>
        </WhatsAppButton>
      </div>
    </header>
  );
}
