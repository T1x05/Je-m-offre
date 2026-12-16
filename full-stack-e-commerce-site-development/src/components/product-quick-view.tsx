"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Star, Truck, X } from "lucide-react";
import { formatPrice, type Product } from "@/lib/types";
import { ProductImage } from "./product-image";
import { useStore } from "./store-provider";

export function ProductQuickView({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addToCart, setCartOpen } = useStore();
  const [variant, setVariant] = useState(product.variants[0] || "Standard");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose]);

  const addAndOpen = () => {
    addToCart(product.id, variant, quantity);
    onClose();
    setCartOpen(true);
  };

  return (
    <motion.div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button type="button" aria-label="Fermer" onClick={onClose} className="absolute inset-0 bg-[#11110f]/60 backdrop-blur-[3px]" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Détails de ${product.name}`}
        initial={{ y: 60, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0, scale: 0.98 }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="relative grid max-h-[94dvh] w-full max-w-5xl overflow-y-auto bg-[#f8f7f3] sm:max-h-[88vh] sm:grid-cols-[0.95fr_1.05fr] sm:overflow-hidden"
      >
        <button type="button" onClick={onClose} className="absolute right-4 top-4 z-20 grid size-10 place-items-center rounded-full bg-white/90 transition-transform hover:rotate-90" aria-label="Fermer l’aperçu"><X size={18} /></button>
        <div className="relative min-h-[340px] bg-[#e9e7e1] sm:min-h-[620px]">
          <ProductImage src={product.image} alt={product.name} eager className="absolute inset-0 h-full w-full object-cover" />
          {product.badge && <span className="absolute left-5 top-5 bg-[#f8f7f3] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em]">{product.badge}</span>}
        </div>
        <div className="overflow-y-auto p-6 sm:p-10 lg:p-12">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a857c]">{product.category}</p>
          <h2 className="mt-3 text-3xl font-medium leading-[1.08] tracking-[-0.045em] sm:text-4xl">{product.name}</h2>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex items-baseline gap-2"><span className="text-xl font-semibold">{formatPrice(product.price)}</span>{product.compareAtPrice !== null && <span className="text-sm text-[#99948a] line-through">{formatPrice(product.compareAtPrice)}</span>}</div>
            <span className="flex items-center gap-1.5 text-xs text-[#706c64]"><Star size={13} fill="currentColor" /> {product.rating.toFixed(1)} · {product.reviews} avis</span>
          </div>
          <p className="mt-6 text-sm leading-7 text-[#69665f]">{product.description}</p>

          {product.variants.length > 0 && (
            <fieldset className="mt-7">
              <legend className="mb-3 flex w-full items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em]"><span>{product.category === "Chaussures" || product.category === "Vêtements" ? "Choisir une taille" : "Choisir un modèle"}</span><span className="font-normal normal-case tracking-normal text-[#8b867d]">{product.variants.length} options</span></legend>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((item) => (
                  <button key={item} type="button" onClick={() => setVariant(item)} className={`min-w-11 border px-3 py-2.5 text-xs transition-all ${variant === item ? "border-[#1c1c1a] bg-[#1c1c1a] text-white" : "border-[#d8d4ca] hover:border-[#1c1c1a]"}`} aria-pressed={variant === item}>{item}</button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-8 flex gap-3">
            <div className="flex h-13 shrink-0 items-center border border-[#d8d4ca]">
              <button type="button" className="grid h-full w-10 place-items-center hover:bg-[#ece9e2]" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Diminuer la quantité"><Minus size={14} /></button>
              <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
              <button type="button" className="grid h-full w-10 place-items-center hover:bg-[#ece9e2]" onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))} aria-label="Augmenter la quantité"><Plus size={14} /></button>
            </div>
            <button type="button" disabled={product.stock === 0} onClick={addAndOpen} className="flex h-13 flex-1 items-center justify-center gap-2 bg-[#1b1b19] px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#e75b36] disabled:opacity-40"><ShoppingBag size={16} /> Ajouter · {formatPrice(product.price * quantity)}</button>
          </div>
          <p className="mt-3 flex items-center gap-2 text-[11px] text-[#777269]"><Check size={13} className="text-[#52715a]" />{product.stock > 0 ? `${product.stock} pièces disponibles · Expédition sous 24 h` : "Article momentanément indisponible"}</p>

          <div className="mt-8 grid gap-4 border-t border-[#dedad1] pt-6 text-xs text-[#66625b] sm:grid-cols-3">
            <div><Truck size={17} className="mb-2" /><strong className="block text-[#22221f]">Livraison suivie</strong>Offerte dès 80 €</div>
            <div><RotateCcw size={17} className="mb-2" /><strong className="block text-[#22221f]">Retour facile</strong>Sous 30 jours</div>
            <div><ShieldCheck size={17} className="mb-2" /><strong className="block text-[#22221f]">Sélection testée</strong>Par notre équipe</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
