"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, Settings2, ShoppingBag, X } from "lucide-react";
import { CATEGORIES, type CategoryFilter } from "@/lib/types";
import { useStore } from "./store-provider";
import { ProductImage } from "./product-image";

export function StoreHeader() {
  const { settings, products, category, setCategory, setCartOpen, cartCount, setAdminOpen, isAdmin } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const goTo = (selected: CategoryFilter) => {
    setCategory(selected);
    setMenuOpen(false);
    window.setTimeout(() => document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  };

  const focusSearch = () => {
    setMenuOpen(false);
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => document.getElementById("recherche-produits")?.focus(), 550);
  };

  return (
    <>
      <div className="flex min-h-8 items-center justify-center bg-[#1b1b19] px-4 py-2 text-center text-[9px] font-semibold uppercase tracking-[0.15em] text-[#f5f3ed] sm:text-[10px]">
        <span>{settings.announcement}</span>
      </div>
      <header className="sticky top-0 z-50 border-b border-[#dcd8cf]/80 bg-[#f8f7f3]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[74px] max-w-[1500px] items-center gap-6 px-4 sm:px-7 lg:px-10">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex shrink-0 items-center gap-3 text-left" aria-label="Retour à l’accueil">
            {settings.logoUrl ? <div className="h-10 w-12 overflow-hidden"><ProductImage src={settings.logoUrl} alt={`Logo ${settings.shopName}`} eager className="h-full w-full object-contain" /></div> : <span className="grid size-9 place-items-center bg-[#1b1b19] text-sm font-black tracking-[-0.06em] text-white">{(settings.shopName || "N").slice(0, 1).toUpperCase()}</span>}
            <span><strong className="block max-w-40 truncate text-lg font-black uppercase leading-none tracking-[-0.055em]">{settings.shopName || "NOVA"}</strong><span className="mt-1 hidden text-[8px] font-semibold uppercase tracking-[0.16em] text-[#88837a] sm:block">{settings.tagline}</span></span>
          </button>

          <nav className="ml-auto hidden items-center gap-6 lg:flex" aria-label="Catégories principales">
            <button type="button" onClick={() => goTo("Tout")} className={`nav-link ${category === "Tout" ? "text-[#1b1b19]" : ""}`}>Tout <sup>{products.length}</sup></button>
            {CATEGORIES.map((item) => <button key={item} type="button" onClick={() => goTo(item)} className={`nav-link ${category === item ? "text-[#1b1b19]" : ""}`}>{item}</button>)}
          </nav>

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <button type="button" onClick={focusSearch} className="grid size-10 place-items-center rounded-full transition-colors hover:bg-[#ebe8e0]" aria-label="Rechercher"><Search size={18} strokeWidth={1.7} /></button>
            <button type="button" onClick={() => setAdminOpen(true)} className={`hidden size-10 place-items-center rounded-full transition-colors hover:bg-[#ebe8e0] sm:grid ${isAdmin ? "text-[#e75b36]" : "text-[#777269]"}`} aria-label="Mode administrateur" title="Mode Admin / Modifier la boutique"><Settings2 size={17} strokeWidth={1.7} /></button>
            <button type="button" onClick={() => setCartOpen(true)} className="relative ml-1 flex h-10 items-center gap-2 rounded-full bg-[#1b1b19] px-4 text-white transition-colors hover:bg-[#e75b36]" aria-label={`Ouvrir le panier, ${cartCount} articles`}><ShoppingBag size={16} /><span className="text-xs font-semibold">Panier</span><AnimatePresence mode="popLayout"><motion.span key={cartCount} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid size-5 place-items-center rounded-full bg-white text-[9px] font-bold text-[#1b1b19]">{cartCount}</motion.span></AnimatePresence></button>
            <button type="button" onClick={() => setMenuOpen((open) => !open)} className="grid size-10 place-items-center rounded-full hover:bg-[#ebe8e0] lg:hidden" aria-label="Ouvrir le menu">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-[#dfdbd3] bg-[#f8f7f3] lg:hidden"><div className="space-y-1 px-5 py-5">{(["Tout", ...CATEGORIES] as CategoryFilter[]).map((item, index) => <motion.button initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: index * 0.04 }} key={item} type="button" onClick={() => goTo(item)} className="flex w-full items-center justify-between border-b border-[#e4e0d8] py-3 text-left text-sm font-medium"><span>{item}</span><span className="text-[10px] text-[#8b867d]">{item === "Tout" ? products.length : products.filter((product) => product.category === item).length}</span></motion.button>)}<button type="button" onClick={() => { setMenuOpen(false); setAdminOpen(true); }} className="flex items-center gap-2 pt-4 text-[10px] font-bold uppercase tracking-[0.12em] text-[#777269]"><Settings2 size={14} /> Mode Admin / Modifier la boutique</button></div></motion.nav>}
        </AnimatePresence>
      </header>
    </>
  );
}
