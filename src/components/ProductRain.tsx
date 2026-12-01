"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";

type ProductMeta = { src: string; slug: string; name: string };
const PRODUCTS: ProductMeta[] = [
  { src: "/img/products/2026/cutouts/bent.png",            slug: "hablador-piso-bent",          name: "Hablador de Piso Bent" },
  { src: "/img/products/2026/cutouts/plegable.png",        slug: "hablador-piso-plegable",      name: "Hablador de Piso Plegable" },
  { src: "/img/products/2026/cutouts/plegable-small.png",  slug: "hablador-piso-plegable-small", name: "Hablador de Piso Plegable Pequeño" },
  { src: "/img/products/2026/cutouts/ov.png",              slug: "hablador-piso-ov",            name: "Hablador de Piso Ovalado" },
  { src: "/img/products/2026/cutouts/luna.png",            slug: "hablador-pared-luna",         name: "Hablador de Pared Luna" },
  { src: "/img/products/2026/cutouts/flag.png",            slug: "hablador-pared-flag",         name: "Aviso de Pared Flag" },
  { src: "/img/products/2026/cutouts/top-shelf.png",       slug: "hablador-piso-top-shelf",     name: "Hablador de Piso Top Shelf" },
  { src: "/img/products/2026/cutouts/doble-lamina.png",    slug: "aviso-piso-doble-lamina-portable",  name: "Doble Lámina Portable" },
  { src: "/img/products/2026/cutouts/swinger.png",         slug: "aviso-piso-menu-swinger",     name: "Aviso de Piso Menu Swinger" },
];

type Drop = {
  product: ProductMeta;
  size: number; // px
  startX: number; // % within column
  duration: number; // s
  delay: number; // s
  rotate: number; // degrees rotation (subtle sway)
  opacity: number;
};

// Pre-baked drop configs — staggered with NEGATIVE delays so all drops are
// already on screen at first paint (no empty side at startup).
// Sizes son los originales del Hero del home. ProductRain acepta una prop
// `scale` que multiplica todos los sizes — el /post usa 0.55 para que se
// vean chiquitos al lado del titulo grande, mientras que el / usa 1.0.
const LEFT_DROPS: Drop[] = [
  { product: PRODUCTS[0], size: 110, startX: 20, duration: 14, delay: 0,     rotate: -8,  opacity: 1    }, // bent
  { product: PRODUCTS[1], size: 85,  startX: 60, duration: 12, delay: -3,    rotate: 6,   opacity: 0.85 }, // plegable
  { product: PRODUCTS[2], size: 120, startX: 35, duration: 16, delay: -6,    rotate: -4,  opacity: 0.95 }, // plegable-small
  { product: PRODUCTS[5], size: 75,  startX: 75, duration: 11, delay: -8,    rotate: 10,  opacity: 0.8  }, // flag
  { product: PRODUCTS[3], size: 95,  startX: 50, duration: 13, delay: -2,    rotate: -6,  opacity: 0.9  }, // ov
  { product: PRODUCTS[4], size: 65,  startX: 12, duration: 10, delay: -5,    rotate: 8,   opacity: 0.75 }, // luna
  { product: PRODUCTS[6], size: 70,  startX: 30, duration: 15, delay: -10,   rotate: 4,   opacity: 0.9  }, // top-shelf
  { product: PRODUCTS[7], size: 105, startX: 18, duration: 13, delay: -4.5,  rotate: -7,  opacity: 0.95 }, // doble-lamina
  { product: PRODUCTS[8], size: 100, startX: 25, duration: 14, delay: -12,   rotate: -9,  opacity: 0.9  }, // swinger
];

const RIGHT_DROPS: Drop[] = [
  { product: PRODUCTS[1], size: 100, startX: 22, duration: 13, delay: -1,    rotate: 7,   opacity: 0.95 }, // plegable
  { product: PRODUCTS[3], size: 85,  startX: 65, duration: 15, delay: -4,    rotate: -8,  opacity: 0.9  }, // ov
  { product: PRODUCTS[0], size: 115, startX: 40, duration: 17, delay: -7,    rotate: 5,   opacity: 1    }, // bent
  { product: PRODUCTS[5], size: 80,  startX: 80, duration: 11, delay: -9,    rotate: -6,  opacity: 0.8  }, // flag
  { product: PRODUCTS[2], size: 90,  startX: 28, duration: 14, delay: -11,   rotate: 9,   opacity: 0.85 }, // plegable-small
  { product: PRODUCTS[4], size: 60,  startX: 55, duration: 9,  delay: -2.5,  rotate: -10, opacity: 0.7  }, // luna
  { product: PRODUCTS[6], size: 110, startX: 70, duration: 16, delay: -13,   rotate: -5,  opacity: 0.95 }, // top-shelf
  { product: PRODUCTS[7], size: 95,  startX: 45, duration: 12, delay: -6,    rotate: 8,   opacity: 0.9  }, // doble-lamina
  { product: PRODUCTS[8], size: 110, startX: 60, duration: 15, delay: -3.5,  rotate: 7,   opacity: 0.92 }, // swinger
];

function Column({
  drops,
  side,
  scale,
  productsHref,
}: {
  drops: Drop[];
  side: "left" | "right";
  scale: number;
  productsHref?: string;
}) {
  // Static classes so Tailwind always includes both left-0 and right-0
  const sideClass = side === "left" ? "left-0" : "right-0";
  const maskGradient =
    side === "left"
      ? "linear-gradient(to right, black 70%, transparent)"
      : "linear-gradient(to left, black 70%, transparent)";
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-y-0 ${sideClass} z-0 hidden w-[26vw] max-w-[340px] overflow-hidden md:block`}
      style={{
        maskImage: maskGradient,
        WebkitMaskImage: maskGradient,
      }}
    >
      {drops.map((drop, i) => (
        <motion.div
          key={`${side}-${i}`}
          className="absolute"
          style={{
            left: `${drop.startX}%`,
            width: drop.size * scale,
            height: drop.size * scale,
            opacity: drop.opacity,
          }}
          initial={{ y: "-30vh", rotate: drop.rotate }}
          animate={{ y: "120vh", rotate: drop.rotate * -0.5 }}
          transition={{
            duration: drop.duration,
            delay: drop.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {/* Click → ir a la página del producto. pointer-events-auto vuelve
              a habilitar el click solo sobre el producto (no sobre área vacía
              de la columna). */}
          <Link
            href={productsHref ?? `/avisos/${drop.product.slug}`}
            prefetch={productsHref ? false : undefined}
            data-cursor="hover"
            aria-label={drop.product.name}
            className="pointer-events-auto block transition-transform hover:scale-110"
          >
            <Image
              src={drop.product.src}
              alt={drop.product.name}
              width={Math.round(drop.size * scale * 2)}
              height={Math.round(drop.size * scale * 2)}
              unoptimized
              className="h-auto w-full select-none"
              draggable={false}
            />
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

export function ProductRain({
  scale = 1,
  productsHref,
}: { scale?: number; productsHref?: string } = {}) {
  return (
    <>
      <Column drops={LEFT_DROPS} side="left" scale={scale} productsHref={productsHref} />
      <Column drops={RIGHT_DROPS} side="right" scale={scale} productsHref={productsHref} />
    </>
  );
}
