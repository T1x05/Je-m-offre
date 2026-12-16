"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Heart, Plus, Star } from "lucide-react";
import { formatPrice, type Product } from "@/lib/types";
import { useStore } from "./store-provider";
import { ProductImage } from "./product-image";

export function ProductCard({ product, index, onQuickView }: { product: Product; index: number; onQuickView: (product: Product) => void }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const liked = wishlist.includes(product.id);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 38, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: Math.min(index % 4, 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group flex min-w-0 flex-col"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[#ebe9e3]">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="absolute inset-0 z-[1] w-full cursor-pointer"
          aria-label={`Voir ${product.name}`}
        >
          <ProductImage
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.055]"
          />
        </button>
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-2">
          {product.badge && <span className="bg-[#f7f5ef]/95 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#181816]">{product.badge}</span>}
          {product.stock === 0 && <span className="bg-[#1c1c1a] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white">Épuisé</span>}
        </div>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full backdrop-blur-md transition-all duration-300 ${liked ? "bg-[#181816] text-white" : "bg-white/80 text-[#181816] hover:bg-white"}`}
          aria-label={liked ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Heart size={16} fill={liked ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="absolute bottom-3 left-3 right-3 z-10 hidden translate-y-3 items-center justify-between bg-white/95 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.1em] opacity-0 backdrop-blur transition-all duration-300 hover:bg-[#181816] hover:text-white group-hover:translate-y-0 group-hover:opacity-100 md:flex"
        >
          Aperçu rapide <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#858178]">
          <span className="truncate">{product.category}</span>
          <span className="flex shrink-0 items-center gap-1 normal-case tracking-normal text-[#5f5b54]"><Star size={10} fill="currentColor" /> {product.rating.toFixed(1)}</span>
        </div>
        <button type="button" onClick={() => onQuickView(product)} className="text-left">
          <h3 className="text-[15px] font-semibold leading-tight tracking-[-0.025em] text-[#1b1b19] transition-colors hover:text-[#787268] md:text-base">{product.name}</h3>
        </button>
        <p className="mt-2 line-clamp-2 text-xs leading-[1.6] text-[#79756d]">{product.description}</p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-[15px] font-semibold tracking-tight">{formatPrice(product.price)}</span>
          {product.compareAtPrice !== null && product.compareAtPrice > product.price && (
            <span className="text-xs text-[#9b968c] line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>
        <button
          type="button"
          disabled={product.stock === 0}
          onClick={() => addToCart(product.id)}
          className="mt-4 flex w-full items-center justify-center gap-2 border border-[#d8d4cb] px-3 py-3 text-[10px] font-bold uppercase tracking-[0.1em] transition-all duration-300 hover:border-[#1b1b19] hover:bg-[#1b1b19] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-current md:text-[11px]"
        >
          <Plus size={14} /> {product.stock === 0 ? "Indisponible" : "Ajouter au panier"}
        </button>
        {product.stock > 0 && product.stock <= 8 && <p className="mt-2 text-[10px] font-medium text-[#a04b32]">Plus que {product.stock} en stock</p>}
      </div>
    </motion.article>
  );
}
