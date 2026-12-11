import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mundo MUFFMENT: el showroom 3D se sirve tal cual el artefacto
  // (copia de showroom-fuente/dist/showroom.html en public/mundo/index.html).
  async rewrites() {
    return [
      { source: "/mundo/ensamble/plegable", destination: "/mundo/ensamble/plegable.html" },
      { source: "/mundo", destination: "/mundo/index.html" },
      // Enlace por producto: /mundo/<código> (ej. /mundo/5437) sirve el mismo
      // showroom; el showroom lee el código desde la dirección.
      { source: "/mundo/:codigo", destination: "/mundo/index.html" },
      // Enlace por sección: /mundo/s/<seccion> (ej. /mundo/s/mesa).
      { source: "/mundo/s/:seccion", destination: "/mundo/index.html" },
    ];
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
