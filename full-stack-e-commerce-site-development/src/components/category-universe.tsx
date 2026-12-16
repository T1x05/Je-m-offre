"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { CATEGORIES, type Category } from "@/lib/types";
import { useStore } from "./store-provider";
import { ProductImage } from "./product-image";

const COPY: Record<Category, { index: string; title: string; description: string }> = {
  "Housses iPhone": { index: "01", title: "Protéger avec style", description: "Silicone, cuir et lignes minimalistes. La protection devient un accessoire." },
  Téléphones: { index: "02", title: "La tech bien choisie", description: "Des smartphones fluides, endurants et sélectionnés pour durer au-delà des tendances." },
  Vêtements: { index: "03", title: "Le vestiaire essentiel", description: "Des coupes nettes, des matières sensibles et des pièces à porter sans saison." },
  Chaussures: { index: "04", title: "Un pas en avant", description: "Du cuir minimal au runner technique, le confort rencontre le caractère." },
};

export function CategoryUniverse() {
  const ref = useRef<HTMLElement>(null);
  const { products, setCategory } = useStore();
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const titleX = useTransform(scrollYProgress, [0, 1], [120, -180]);

  const goToCategory = (category: Category) => {
    setCategory(category);
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#1b1b19] px-4 py-24 text-[#f5f3ed] sm:px-7 lg:px-10 lg:py-32">
      <motion.p style={reducedMotion ? undefined : { x: titleX }} className="pointer-events-none absolute -top-2 left-0 whitespace-nowrap text-[18vw] font-black leading-none tracking-[-0.08em] text-white/[0.025]">NOVA — NOVA — NOVA</motion.p>
      <div className="relative mx-auto max-w-[1400px]">
        <div className="mb-14 grid gap-7 lg:grid-cols-[1fr_0.65fr] lg:items-end">
          <div><p className="section-kicker text-[#d9a28f]">Explorer les univers</p><h2 className="mt-5 max-w-3xl text-[clamp(2.7rem,6vw,5.8rem)] font-medium leading-[0.95] tracking-[-0.065em]">Quatre univers.<br /><span className="text-[#9b978e]">Une même exigence.</span></h2></div>
          <p className="max-w-md text-sm leading-7 text-[#aaa69d] lg:justify-self-end">Nous relions les objets que vous utilisez et les pièces que vous portez. Une sélection courte, cohérente, à découvrir selon vos envies.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2">
          {CATEGORIES.map((category, index) => {
            const product = products.find((item) => item.category === category && item.featured) || products.find((item) => item.category === category);
            return <UniverseCard key={category} category={category} index={index} progress={scrollYProgress} reducedMotion={Boolean(reducedMotion)} image={product?.image || ""} count={products.filter((item) => item.category === category).length} onClick={() => goToCategory(category)} />;
          })}
        </div>
        <div className="mt-10 flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8d8980]"><ArrowDownRight size={16} /> Faites défiler, les univers se rencontrent</div>
      </div>
    </section>
  );
}

function UniverseCard({ category, index, progress, reducedMotion, image, count, onClick }: { category: Category; index: number; progress: MotionValue<number>; reducedMotion: boolean; image: string; count: number; onClick: () => void }) {
  const directions = [{ x: -180, y: 90, rotate: -7 }, { x: 150, y: -90, rotate: 6 }, { x: -130, y: -80, rotate: 5 }, { x: 180, y: 100, rotate: -6 }];
  const direction = directions[index];
  const x = useTransform(progress, [0.05, 0.42, 0.8], [direction.x, 0, 0]);
  const y = useTransform(progress, [0.05, 0.42, 0.8], [direction.y, 0, 0]);
  const rotate = useTransform(progress, [0.05, 0.42, 0.8], [direction.rotate, 0, 0]);
  const scale = useTransform(progress, [0.05, 0.42, 0.8], [0.78, 1, 1]);
  const radius = useTransform(progress, [0.05, 0.42], [70, 2]);
  const layouts = ["lg:col-span-5 lg:row-span-2 lg:min-h-[620px]", "lg:col-span-7 lg:min-h-[300px]", "lg:col-span-4 lg:min-h-[300px]", "lg:col-span-3 lg:min-h-[300px]"];
  const copy = COPY[category];

  return (
    <motion.button
      type="button"
      onClick={onClick}
      style={reducedMotion ? undefined : { x, y, rotate, scale, borderRadius: radius }}
      className={`group relative min-h-[360px] overflow-hidden bg-[#34332f] text-left md:min-h-[420px] ${layouts[index]}`}
    >
      <ProductImage src={image} alt={category} className="absolute inset-0 h-full w-full object-cover opacity-80 transition-all duration-700 group-hover:scale-105 group-hover:opacity-95" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#11110f]/90 via-[#11110f]/10 to-transparent" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 text-[10px] font-bold uppercase tracking-[0.15em]"><span>{copy.index} / 04</span><span className="rounded-full bg-white/10 px-3 py-1.5 backdrop-blur">{count} articles</span></div>
      <div className="absolute inset-x-0 bottom-0 p-6 lg:p-8"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">{category}</p><div className="mt-2 flex items-end justify-between gap-4"><h3 className="text-2xl font-medium tracking-[-0.045em] lg:text-3xl">{copy.title}</h3><span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/40 transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#1b1b19]"><ArrowUpRight size={18} /></span></div><p className="mt-3 max-w-md text-xs leading-6 text-white/65">{copy.description}</p></div>
    </motion.button>
  );
}
