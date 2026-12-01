"use client";

import Link from "next/link";
import { useCarritoShowroom } from "@/lib/tienda/carrito-showroom";

export function CartLink({ sobrio = false }: { sobrio?: boolean } = {}) {
  const cantidad = useCarritoShowroom()?.length ?? 0;
  return (
    <Link href="/carrito" className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-2 md:px-5 ${sobrio ? "hover:bg-neutral-100" : "hover:bg-cream/15"}`}>
      Carrito <span className={`rounded-full px-1.5 tabular-nums ${sobrio ? "bg-neutral-200" : "bg-cream text-cobalt"}`}>{cantidad}</span>
    </Link>
  );
}
