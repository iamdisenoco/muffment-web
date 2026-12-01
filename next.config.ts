import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mundo MUFFMENT: el showroom 3D se sirve tal cual el artefacto
  // (copia de showroom-fuente/dist/showroom.html en public/mundo/index.html).
  async rewrites() {
    return [{ source: "/mundo", destination: "/mundo/index.html" }];
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
