"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ProductRain } from "./ProductRain";

// Misma paleta que Hero.tsx (LETTER_COLORS).
const LETTER_COLORS = ["#ff6b35", "#f9c80e", "#06d6a0", "#ef476f", "#4cc9f0"];

// «MUFFMENT» lleva cada letra de un color fijo, ciclando la paleta en orden.
const MUFFMENT_COLORS = Array.from(
  { length: "MUFFMENT".length },
  (_, i) => LETTER_COLORS[i % LETTER_COLORS.length],
);

const TITLE = "Welcome to MUFFMENT World";

// Pseudoaleatorio determinista (mismo resultado en servidor y cliente → sin
// errores de hidratación). Devuelve un número en [0, 1).
function seeded(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type LetterProps = {
  char: string;
  index: number; // índice global en el título, para que cada letra tenga su desfase
  color?: string; // color fijo (solo «MUFFMENT»)
  reduceMotion: boolean;
};

function SwayLetter({ char, index, color, reduceMotion }: LetterProps) {
  const r1 = seeded(index + 1);
  const r2 = seeded(index + 101);
  const r3 = seeded(index + 201);
  const dir = index % 2 === 0 ? 1 : -1;
  const rotate = (2 + r1 * 1) * dir; // ±2–3°
  const lift = 2 + r2 * 2; // 2–4 px
  const duration = 2.5 + r3 * 1.5; // 2.5–4 s
  const delay = 1.2 + r1 * 1.5; // arranca después de la entrada del h1

  return (
    <motion.span
      aria-hidden
      className="inline-block transition-colors duration-150 ease-out"
      style={color ? { color } : undefined}
      animate={
        reduceMotion
          ? undefined
          : { rotate: [0, rotate, 0, -rotate, 0], y: [0, -lift, 0, lift * 0.6, 0] }
      }
      transition={
        reduceMotion
          ? undefined
          : { duration, repeat: Infinity, ease: "easeInOut", delay }
      }
      // Igual que Hero.tsx: hover por letra con la paleta (solo letras crema).
      onMouseEnter={
        color
          ? undefined
          : (e) => {
              e.currentTarget.style.color = LETTER_COLORS[index % LETTER_COLORS.length];
            }
      }
      onMouseLeave={
        color
          ? undefined
          : (e) => {
              e.currentTarget.style.color = "";
            }
      }
    >
      {char}
    </motion.span>
  );
}

/** Una palabra: sus letras no se separan entre líneas (whitespace-nowrap). */
function Word({
  text,
  startIndex,
  colors,
  reduceMotion,
}: {
  text: string;
  startIndex: number;
  colors?: string[];
  reduceMotion: boolean;
}) {
  return (
    <span className="inline-block whitespace-nowrap">
      {text.split("").map((char, i) => (
        <SwayLetter
          key={i}
          char={char}
          index={startIndex + i}
          color={colors?.[i]}
          reduceMotion={reduceMotion}
        />
      ))}
    </span>
  );
}

export function WorldHero() {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <section
      data-header-theme="dark"
      className="relative min-h-[100svh] snap-start overflow-hidden bg-cobalt text-cream"
    >
      {/* Lluvia de productos a los costados (igual que la portada) */}
      <ProductRain />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1600px] flex-col items-center justify-center px-6 pb-20 pt-32 text-center md:px-10">
        <motion.h1
          aria-label={TITLE}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.21, 0.6, 0.35, 1] }}
          className="relative max-w-[20ch] text-[clamp(3rem,9vw,9.5rem)] font-normal leading-[0.9] tracking-tight"
          style={{ fontFamily: "var(--font-bagel)" }}
        >
          {/* Muñequito asomando, igual que en Hero.tsx */}
          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -6 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 1.1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute left-[2%] top-0 z-20 -translate-y-[18%] md:left-[3%]"
            aria-hidden
          >
            {/* Idle breathing — el muñeco respira sutil */}
            <motion.div
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, -3, 0, 2, 0], rotate: [0, 1.2, 0, -1.2, 0] }
              }
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
            >
              <Image
                src="/logos/muneco-cream.svg"
                alt=""
                width={300}
                height={239}
                priority
                unoptimized
                className="h-auto w-[160px] md:w-[260px] lg:w-[320px]"
                style={{ clipPath: "inset(0 0 62% 0)" }}
              />
            </motion.div>
          </motion.div>

          {/* Tres líneas en todos los tamaños: «MUFFMENT World» no cabe en una
              línea a 1280px con este clamp, así que cada bloque va solo. */}
          <span className="block">
            <Word text="Welcome" startIndex={0} reduceMotion={reduceMotion} />{" "}
            <Word text="to" startIndex={8} reduceMotion={reduceMotion} />
          </span>
          <span className="block">
            <Word
              text="MUFFMENT"
              startIndex={11}
              colors={MUFFMENT_COLORS}
              reduceMotion={reduceMotion}
            />
          </span>
          <span className="block">
            <Word text="World" startIndex={20} reduceMotion={reduceMotion} />
          </span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-12 flex flex-col items-center gap-3 sm:flex-row"
        >
          {/* TODO: cambiar a /mundo cuando exista el showroom */}
          <Link
            href="/avisos"
            data-cursor="hover"
            className="rounded-full bg-white px-6 py-2.5 text-sm font-medium uppercase tracking-wider text-cobalt transition-colors hover:bg-cream-light"
          >
            Ver productos
          </Link>
          <Link
            href="/preguntas-frecuentes"
            data-cursor="hover"
            className="rounded-full border border-cream/40 px-6 py-2.5 text-center text-sm font-medium uppercase tracking-wider text-cream transition-colors hover:bg-cream/10"
          >
            Preguntas frecuentes
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
