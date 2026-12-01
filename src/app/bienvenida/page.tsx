import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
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
      <Header />
      <main>
        <WorldHero />
      </main>
      <Footer />
    </>
  );
}
