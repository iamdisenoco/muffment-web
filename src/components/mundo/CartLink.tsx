"use client";

import Link from "next/link";
import { useCarritoShowroom } from "@/lib/tienda/carrito-showroom";

export function CartLink() {
  const cantidad = useCarritoShowroom()?.length ?? 0;
  return (
    <Link href="/carrito" className="flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-2 hover:bg-cream/15 md:px-5">
      Carrito <span className="rounded-full bg-cream px-1.5 text-cobalt tabular-nums">{cantidad}</span>
    </Link>
  );
}
