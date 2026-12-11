import { type NextRequest, NextResponse } from "next/server";

const pages = new Set([
  "/bienvenida",
  "/preguntas-frecuentes",
  "/mundo",
  "/mundo/ensamble/plegable",
  "/carrito",
  "/pago",
  "/gracias",
]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pages.has(pathname) ||
    /^\/mundo\/(s\/)?[^/]+\/?$/.test(pathname) ||
    /^\/api\/(envio|pago|bold)(\/|$)/.test(pathname)
  ) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL("/bienvenida", request.url), 307);
}

export const config = {
  matcher: "/((?!_next(?:/|$)|.*\\.[^/]+$).*)",
};
