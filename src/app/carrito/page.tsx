import type { Metadata } from "next";
import { SiteHeader } from "@/components/mundo/SiteHeader";
import { SiteFooter } from "@/components/mundo/SiteFooter";
import { leerLlavesBold } from "@/lib/tienda/bold";
import { pedidosDisponibles } from "@/lib/tienda/pedido";
import { errorPago, errorRegistroPedido } from "@/lib/tienda/pago";
import { Carrito } from "./Carrito";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Carrito" };

export default function CarritoPage() {
  const errorConfiguracion = !pedidosDisponibles() ? errorRegistroPedido : !leerLlavesBold() ? errorPago : undefined;
  return (
    <>
      <SiteHeader />
      <main className="min-h-[76svh] bg-cream px-5 pb-20 pt-28 text-cobalt md:px-10 md:pt-32">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-8 text-5xl leading-none md:mb-12 md:text-7xl" style={{ fontFamily: "var(--font-bagel)" }}>
            Tu carrito
          </h1>
          <Carrito errorConfiguracion={errorConfiguracion} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
