import type { Metadata } from "next";
import { SiteHeader } from "@/components/mundo/SiteHeader";
import { SiteFooter } from "@/components/mundo/SiteFooter";
import { referenciaPedido } from "@/lib/tienda/pago";
import { leerPedido, resumirPedido } from "@/lib/tienda/pedido";
import { ResultadoPago } from "./ResultadoPago";

export const metadata: Metadata = { title: "Estado de tu pago" };

export default async function GraciasPage({ searchParams }: PageProps<"/gracias">) {
  const parametros = await searchParams;
  const referencia = parametros["bold-order-id"];
  const orderId = typeof referencia === "string" && referenciaPedido.test(referencia) ? referencia : undefined;

  const pedido = orderId ? await leerPedido(orderId).catch(() => null) : null;
  const resumen = pedido?.estado === "pagado" || pedido?.estado === "despachado" ? resumirPedido(pedido) : undefined;

  return (
    <>
      <SiteHeader />
      <main className="min-h-[76svh] bg-cream px-5 pb-20 pt-28 text-cobalt md:px-10 md:pt-32">
        <ResultadoPago key={orderId} orderId={orderId} resumenInicial={resumen} />
      </main>
      <SiteFooter />
    </>
  );
}
