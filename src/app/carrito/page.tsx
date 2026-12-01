import type { Metadata } from "next";
import { SiteHeader } from "@/components/mundo/SiteHeader";
import { SiteFooter } from "@/components/mundo/SiteFooter";
import { leerLlavesBold } from "@/lib/tienda/bold";
import { Carrito } from "./Carrito";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Carrito" };

export default function CarritoPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[76svh] bg-cream px-5 pb-20 pt-28 text-cobalt md:px-10 md:pt-32">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-8 text-5xl leading-none md:mb-12 md:text-7xl" style={{ fontFamily: "var(--font-bagel)" }}>
            Tu carrito
          </h1>
          <Carrito pagoDisponible={Boolean(leerLlavesBold())} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
