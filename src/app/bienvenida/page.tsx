import type { Metadata } from "next";
import { SiteHeader } from "@/components/mundo/SiteHeader";
import { SiteFooter } from "@/components/mundo/SiteFooter";
import { Cursor } from "@/components/Cursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { WorldHero } from "@/components/WorldHero";

export const metadata: Metadata = {
  title: "Bienvenida",
  description:
    "Welcome to MUFFMENT World. Avisos diseñados y fabricados en Colombia.",
};

export default function BienvenidaPage() {
  return (
    <>
      <SmoothScroll />
      <Cursor />
      <SiteHeader />
      <main>
        <WorldHero />
      </main>
      <SiteFooter />
    </>
  );
}
