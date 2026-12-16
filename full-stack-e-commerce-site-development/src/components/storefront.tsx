"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { AlertCircle, ArrowDown, ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown, Heart, Leaf, Mail, MapPin, PackageCheck, Phone, RotateCcw, Search, Settings2, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, Star, Truck, X } from "lucide-react";
import { CATEGORIES, formatPrice, type Category, type CategoryFilter, type Product } from "@/lib/types";
import { useStore } from "./store-provider";
import { StoreHeader } from "./store-header";
import { ProductImage } from "./product-image";
import { ProductCard } from "./product-card";
import { ProductQuickView } from "./product-quick-view";
import { CartDrawer } from "./cart-drawer";
import { AdminPanel } from "./admin-panel";
import { CategoryUniverse } from "./category-universe";

export function Storefront() {
  const { settings, products, isAdmin, setAdminOpen, toast } = useStore();
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);

  return (
    <div className="min-h-screen overflow-clip bg-[#f8f7f3] text-[#1b1b19]">
      <StoreHeader />
      <main>
        <Hero onQuickView={setQuickProduct} />
        <TrustStrip />
        <Catalog onQuickView={setQuickProduct} />
        <CategoryUniverse />
        <EditorialStory />
        <ServiceSection />
        <FaqSection />
      </main>
      <Footer />
      <AnimatePresence>{quickProduct && <ProductQuickView key={quickProduct.id} product={products.find((item) => item.id === quickProduct.id) || quickProduct} onClose={() => setQuickProduct(null)} />}</AnimatePresence>
      <CartDrawer />
      <AdminPanel />
      <AnimatePresence>{isAdmin && <motion.button type="button" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} onClick={() => setAdminOpen(true)} className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-[#e75b36] px-4 py-3 text-[10px] font-bold uppercase tracking-[0.11em] text-white shadow-xl transition-transform hover:-translate-y-1"><Settings2 size={15} /> Modifier la boutique</motion.button>}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div key={toast.id} initial={{ y: 25, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 15, opacity: 0, scale: 0.97 }} className={`fixed bottom-5 left-4 right-4 z-[130] mx-auto flex w-auto max-w-md items-center gap-3 px-5 py-4 text-xs font-medium text-white shadow-2xl ${toast.tone === "error" ? "bg-[#94472f]" : toast.tone === "success" ? "bg-[#3f5c47]" : "bg-[#1b1b19]"}`} role="status">{toast.tone === "error" ? <AlertCircle size={17} className="shrink-0" /> : <CheckCircle2 size={17} className="shrink-0" />}<span>{toast.message}</span></motion.div>}</AnimatePresence>
      <span className="sr-only">{settings.shopName} — {products.length} produits disponibles</span>
    </div>
  );
}

function Hero({ onQuickView }: { onQuickView: (product: Product) => void }) {
  const ref = useRef<HTMLElement>(null);
  const { settings, products, setCategory } = useStore();
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const clip = useTransform(scrollYProgress, [0, 1], ["inset(0% 0% 0% 0% round 0px)", "inset(8% 5% 8% 5% round 36px)"]);
  const heroProduct = products.find((product) => product.category === "Chaussures" && product.featured) || products[0];
  const words = settings.heroTitle.split(/\s+/).filter(Boolean);

  const discover = () => document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
  const chooseCategory = (category: Category) => { setCategory(category); discover(); };

  return (
    <section ref={ref} className="relative min-h-[calc(100svh_-_106px)] overflow-hidden bg-[#efede7]">
      <div className="pointer-events-none absolute left-[47%] top-0 hidden h-full w-px bg-[#d8d4ca] lg:block" />
      <div className="mx-auto grid min-h-[calc(100svh_-_106px)] max-w-[1600px] lg:grid-cols-[0.92fr_1.08fr]">
        <motion.div style={reducedMotion ? undefined : { y: copyY, opacity: copyOpacity }} className="relative z-10 flex flex-col justify-center px-5 pb-16 pt-16 sm:px-10 lg:px-14 lg:pb-20 lg:pt-12 xl:pl-20">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-7 flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.18em] text-[#6f6a62]"><span className="h-px w-8 bg-[#e75b36]" />{settings.heroEyebrow}</motion.div>
          <h1 className="max-w-[780px] text-[clamp(3.4rem,7.3vw,7.8rem)] font-medium leading-[0.86] tracking-[-0.075em]">
            {words.map((word, index) => <span key={`${word}-${index}`} className="mr-[0.19em] inline-block overflow-hidden pb-[0.09em] align-top"><motion.span className="inline-block" initial={reducedMotion ? false : { y: "115%", rotate: 4 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 0.9, delay: 0.15 + index * 0.075, ease: [0.16, 1, 0.3, 1] }}>{word}</motion.span></span>)}
          </h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.7 }} className="mt-7 max-w-lg text-sm leading-7 text-[#6e6961] sm:text-base">{settings.heroDescription}</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.7 }} className="mt-8 flex flex-wrap items-center gap-4"><button type="button" onClick={discover} className="group flex items-center gap-5 bg-[#1b1b19] px-6 py-4 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#e75b36]">Découvrir la sélection <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></button><button type="button" onClick={() => document.getElementById("histoire")?.scrollIntoView({ behavior: "smooth" })} className="group flex items-center gap-2 px-2 py-4 text-[10px] font-bold uppercase tracking-[0.13em]">Notre démarche <ArrowDown size={14} className="transition-transform group-hover:translate-y-1" /></button></motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05 }} className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-[#d7d3ca] pt-5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7e7970]"><span><strong className="mr-1.5 text-[#1b1b19]">{products.length}</strong> pièces choisies</span><span><strong className="mr-1.5 text-[#1b1b19]">04</strong> univers</span><span><strong className="mr-1.5 text-[#1b1b19]">30</strong> jours pour changer d’avis</span></motion.div>
        </motion.div>

        <motion.div initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} transition={{ duration: 1.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }} className="relative min-h-[560px] overflow-hidden bg-[#d85b39] lg:min-h-0">
          <motion.div style={reducedMotion ? undefined : { clipPath: clip }} className="absolute inset-0 overflow-hidden">
            <motion.div style={reducedMotion ? undefined : { y: imageY, scale: imageScale }} className="absolute -inset-[8%]"><ProductImage src={settings.heroImage} alt="Sélection principale NOVA" eager className="h-full w-full object-cover" /></motion.div>
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1, type: "spring" }} className="absolute right-5 top-5 flex items-center gap-2 rounded-full bg-[#f8f7f3]/90 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.13em] backdrop-blur sm:right-8 sm:top-8"><Sparkles size={12} className="text-[#e75b36]" /> Sélection du moment</motion.div>
          {heroProduct && <motion.button type="button" onClick={() => onQuickView(heroProduct)} initial={{ opacity: 0, x: 35 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.05, duration: 0.6 }} className="group absolute bottom-6 right-5 flex w-[min(340px,calc(100%_-_2.5rem))] items-center gap-4 bg-[#f8f7f3]/95 p-4 text-left backdrop-blur transition-transform hover:-translate-y-1 sm:bottom-9 sm:right-8"><div className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1b1b19] text-white"><ShoppingBag size={16} /></div><div className="min-w-0 flex-1"><p className="text-[8px] font-bold uppercase tracking-[0.15em] text-[#8a857c]">L’objet à la une</p><p className="mt-1 truncate text-sm font-semibold">{heroProduct.name}</p><p className="mt-1 text-xs text-[#777269]">{formatPrice(heroProduct.price)}</p></div><ArrowUpRight size={18} className="transition-transform group-hover:rotate-45" /></motion.button>}
          <div className="absolute bottom-8 left-6 hidden -rotate-90 origin-bottom-left items-center gap-3 text-[9px] font-bold uppercase tracking-[0.16em] text-white/80 lg:flex"><span className="h-px w-10 bg-white/60" /> Scroll pour explorer</div>
        </motion.div>
      </div>
      <div className="absolute bottom-0 left-0 z-20 hidden w-[46%] grid-cols-4 border-t border-r border-[#d8d4ca] bg-[#efede7]/90 backdrop-blur lg:grid">{CATEGORIES.map((category, index) => <button key={category} type="button" onClick={() => chooseCategory(category)} className="group border-r border-[#d8d4ca] px-3 py-4 text-center text-[8px] font-bold uppercase tracking-[0.1em] last:border-r-0 hover:bg-[#1b1b19] hover:text-white"><span className="mr-1.5 text-[#a39e94] group-hover:text-white/50">0{index + 1}</span>{category}</button>)}</div>
    </section>
  );
}

function TrustStrip() {
  const items = [{ icon: Truck, title: "Expédition 24 h", text: "Suivie, offerte dès 80 €" }, { icon: RotateCcw, title: "Retours sereins", text: "30 jours pour décider" }, { icon: ShieldCheck, title: "Sélection vérifiée", text: "Design, qualité, utilité" }, { icon: Phone, title: "Service humain", text: "Une équipe à votre écoute" }];
  return <section className="border-y border-[#dedad2] bg-[#f8f7f3]"><div className="mx-auto grid max-w-[1500px] grid-cols-2 px-4 sm:px-7 lg:grid-cols-4 lg:px-10">{items.map((item, index) => <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }} className="flex items-center gap-3 border-b border-r border-[#e2ded6] px-3 py-6 last:border-r-0 odd:border-l-0 sm:px-6 lg:border-b-0"><item.icon size={20} strokeWidth={1.4} className="shrink-0 text-[#e75b36]" /><div><h3 className="text-[11px] font-bold uppercase tracking-[0.08em]">{item.title}</h3><p className="mt-1 text-[10px] text-[#88837a]">{item.text}</p></div></motion.div>)}</div></section>;
}

function Catalog({ onQuickView }: { onQuickView: (product: Product) => void }) {
  const { products, category, setCategory, query, setQuery, wishlist } = useStore();
  const [sort, setSort] = useState("selection");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => setVisibleCount(12), [category, query, sort, availableOnly, favoritesOnly]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const result = products.filter((product) => {
      const matchesCategory = category === "Tout" || product.category === category;
      const haystack = `${product.name} ${product.description} ${product.category} ${product.variants.join(" ")} ${product.badge}`.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      return matchesCategory && (!normalizedQuery || haystack.includes(normalizedQuery)) && (!availableOnly || product.stock > 0) && (!favoritesOnly || wishlist.includes(product.id));
    });
    return result.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating || b.reviews - a.reviews;
      if (sort === "new") return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      return Number(b.featured) - Number(a.featured) || Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });
  }, [products, category, query, sort, availableOnly, favoritesOnly, wishlist]);

  const reset = () => { setCategory("Tout"); setQuery(""); setAvailableOnly(false); setFavoritesOnly(false); setSort("selection"); };

  return (
    <section id="catalogue" className="scroll-mt-24 px-4 py-24 sm:px-7 lg:px-10 lg:py-32">
      <div className="mx-auto max-w-[1500px]">
        <motion.div initial={{ opacity: 0, y: 35 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7 }} className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end"><div><p className="section-kicker">Le catalogue</p><h2 className="mt-4 text-[clamp(2.8rem,5.5vw,5.6rem)] font-medium leading-[0.95] tracking-[-0.065em]">Choisi pour vous.<br /><span className="text-[#aaa59b]">Pensé pour durer.</span></h2></div><p className="max-w-sm text-sm leading-7 text-[#777269]">Du dernier smartphone à la coque qui le protège, du sweat parfait aux sneakers du quotidien. Cherchez, comparez, composez.</p></motion.div>

        <div className="sticky top-[74px] z-30 -mx-4 mt-12 border-y border-[#dcd8cf] bg-[#f8f7f3]/95 px-4 py-4 backdrop-blur-xl sm:-mx-7 sm:px-7 lg:-mx-10 lg:px-10">
          <div className="mx-auto flex max-w-[1500px] flex-col gap-4 xl:flex-row xl:items-center">
            <div className="flex gap-1 overflow-x-auto pb-1 xl:pb-0">{(["Tout", ...CATEGORIES] as CategoryFilter[]).map((item) => <button type="button" key={item} onClick={() => setCategory(item)} className={`relative shrink-0 rounded-full px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.09em] transition-colors ${category === item ? "bg-[#1b1b19] text-white" : "text-[#777269] hover:bg-[#ebe8e0]"}`}>{item}<sup className="ml-1.5 opacity-60">{item === "Tout" ? products.length : products.filter((product) => product.category === item).length}</sup></button>)}</div>
            <div className="flex flex-1 flex-col gap-3 sm:flex-row xl:justify-end"><label className="flex min-w-0 flex-1 items-center gap-2 border-b border-[#bdb8ae] py-2 focus-within:border-[#1b1b19] xl:max-w-xs"><Search size={16} className="shrink-0 text-[#88837a]" /><input id="recherche-produits" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Recherche instantanée…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#9b968c]" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Effacer la recherche"><X size={14} /></button>}</label><label className="flex items-center gap-2 border border-[#d8d4cb] px-3 py-2.5"><SlidersHorizontal size={14} className="text-[#88837a]" /><select value={sort} onChange={(event) => setSort(event.target.value)} className="bg-transparent text-[10px] font-bold uppercase tracking-[0.07em] outline-none"><option value="selection">Notre sélection</option><option value="new">Nouveautés</option><option value="price-asc">Prix croissant</option><option value="price-desc">Prix décroissant</option><option value="rating">Mieux notés</option></select></label></div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4"><div className="flex flex-wrap gap-4 text-xs text-[#777269]"><label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} className="size-3.5 accent-[#1b1b19]" />En stock uniquement</label><button type="button" onClick={() => setFavoritesOnly((value) => !value)} className={`flex items-center gap-2 ${favoritesOnly ? "font-semibold text-[#1b1b19]" : ""}`}><Heart size={13} fill={favoritesOnly ? "currentColor" : "none"} />Mes favoris ({wishlist.length})</button></div><motion.p key={filtered.length} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#88837a]">{filtered.length} résultat{filtered.length !== 1 ? "s" : ""}</motion.p></div>

        {filtered.length > 0 ? <motion.div layout className="mt-8 grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-16"><AnimatePresence mode="popLayout">{filtered.slice(0, visibleCount).map((product, index) => <ProductCard key={product.id} product={product} index={index} onQuickView={onQuickView} />)}</AnimatePresence></motion.div> : <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="mt-10 border border-dashed border-[#cfcac0] py-24 text-center"><Search size={30} strokeWidth={1.2} className="mx-auto text-[#aaa59b]" /><h3 className="mt-5 text-2xl font-medium tracking-[-0.04em]">Aucune trouvaille ici.</h3><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#777269]">Essayez un autre mot, élargissez la catégorie ou affichez de nouveau tout le catalogue.</p><button type="button" onClick={reset} className="mt-6 bg-[#1b1b19] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white">Réinitialiser les filtres</button></motion.div>}
        {visibleCount < filtered.length && <div className="mt-16 text-center"><button type="button" onClick={() => setVisibleCount((count) => count + 8)} className="group border border-[#1b1b19] px-8 py-4 text-[10px] font-bold uppercase tracking-[0.13em] transition-colors hover:bg-[#1b1b19] hover:text-white">Afficher 8 articles de plus <ArrowDown className="ml-2 inline transition-transform group-hover:translate-y-1" size={14} /></button><p className="mt-3 text-[10px] text-[#88837a]">{visibleCount} sur {filtered.length} articles</p></div>}
      </div>
    </section>
  );
}

function EditorialStory() {
  const { settings, products } = useStore();
  const image = products.find((product) => product.category === "Vêtements" && product.featured)?.image || settings.heroImage;
  return <section id="histoire" className="scroll-mt-20 bg-[#e9e5dc] px-4 py-24 sm:px-7 lg:px-10 lg:py-32"><div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-2 lg:items-center"><motion.div initial={{ clipPath: "inset(12% 12% 12% 12%)", scale: 0.94 }} whileInView={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} className="relative min-h-[520px] overflow-hidden bg-[#d9d4c9] lg:min-h-[700px]"><ProductImage src={image} alt="La sélection mode NOVA" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute bottom-5 left-5 bg-[#f8f7f3] px-5 py-4"><p className="text-[9px] font-bold uppercase tracking-[0.15em]">Notre manifeste</p><p className="mt-1 text-xs text-[#777269]">Moins, mais mieux.</p></div></motion.div><motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.8 }} className="lg:pl-10"><p className="section-kicker">La vision NOVA</p><h2 className="mt-5 text-[clamp(2.8rem,5.5vw,5.4rem)] font-medium leading-[0.96] tracking-[-0.065em]">{settings.promoTitle}</h2><p className="mt-7 max-w-xl text-base leading-8 text-[#69655d]">{settings.promoText}</p><div className="mt-10 divide-y divide-[#ccc7bc] border-y border-[#ccc7bc]">{[{ icon: Star, number: "01", title: "Une sélection courte", text: "Nous privilégions les pièces que nous aurions envie de garder longtemps." }, { icon: ShieldCheck, number: "02", title: "Des informations claires", text: "Prix, stocks, tailles et délais : tout est visible avant votre décision." }, { icon: Leaf, number: "03", title: "Des choix plus sensés", text: "Des matières durables et des objets utiles, sans suremballage superflu." }].map((item) => <div key={item.number} className="grid grid-cols-[32px_1fr] gap-4 py-5 sm:grid-cols-[40px_28px_1fr]"><span className="text-[10px] font-bold text-[#999389]">{item.number}</span><item.icon size={18} strokeWidth={1.5} className="hidden sm:block" /><div><h3 className="text-sm font-semibold">{item.title}</h3><p className="mt-1.5 text-xs leading-6 text-[#777168]">{item.text}</p></div></div>)}</div></motion.div></div></section>;
}

function ServiceSection() {
  const { settings } = useStore();
  return <section className="px-4 py-24 sm:px-7 lg:px-10"><div className="mx-auto max-w-[1400px]"><div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]"><div><p className="section-kicker">Le service, simplement</p><h2 className="mt-4 text-4xl font-medium tracking-[-0.055em] sm:text-5xl">Tout est clair,<br />du clic à la porte.</h2></div><div className="grid gap-px bg-[#dcd8cf] sm:grid-cols-2"><div className="bg-[#f8f7f3] p-7 sm:p-9"><PackageCheck size={25} strokeWidth={1.4} className="text-[#e75b36]" /><h3 className="mt-6 font-semibold">Livraison</h3><p className="mt-3 text-sm leading-7 text-[#777269]">{settings.shippingText}</p></div><div className="bg-[#f8f7f3] p-7 sm:p-9"><RotateCcw size={25} strokeWidth={1.4} className="text-[#e75b36]" /><h3 className="mt-6 font-semibold">Retours</h3><p className="mt-3 text-sm leading-7 text-[#777269]">{settings.returnsText}</p></div></div></div></div></section>;
}

function FaqSection() {
  const { settings } = useStore();
  const [open, setOpen] = useState(0);
  const questions = [
    { q: "Comment choisir la bonne coque pour mon iPhone ?", a: "Ouvrez l’aperçu de la coque puis sélectionnez exactement votre modèle dans la liste. Les versions Pro, Pro Max et mini ont des dimensions différentes : vérifiez le nom dans Réglages > Général > Informations avant de commander." },
    { q: "Quels sont les délais et frais de livraison ?", a: settings.shippingText },
    { q: "Puis-je retourner un vêtement ou des chaussures ?", a: `${settings.returnsText} Pour les pièces textiles, conservez les étiquettes et essayez les chaussures sur une surface propre.` },
    { q: "La commande en ligne débite-t-elle une carte bancaire ?", a: "Non. Cette version de la boutique propose un parcours de commande de démonstration : le formulaire et l’enregistrement sont fonctionnels, mais aucune donnée bancaire n’est demandée et aucun paiement n’est traité." },
    { q: "Comment sauvegarder mes modifications d’administrateur ?", a: "Chaque modification est enregistrée automatiquement dans ce navigateur puis synchronisée avec la base lorsque la connexion est disponible. Dans Mode Admin > Données, exportez aussi un fichier JSON pour conserver une copie sur votre ordinateur." },
  ];
  return <section className="border-t border-[#dedad2] px-4 py-24 sm:px-7 lg:px-10"><div className="mx-auto grid max-w-[1300px] gap-12 lg:grid-cols-[0.65fr_1fr]"><div><p className="section-kicker">Questions fréquentes</p><h2 className="mt-4 text-4xl font-medium tracking-[-0.055em] sm:text-5xl">Avant de<br />vous décider.</h2><p className="mt-5 max-w-sm text-sm leading-7 text-[#777269]">Une autre question ? Écrivez-nous à <a className="text-[#1b1b19] underline underline-offset-4" href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>.</p></div><div className="border-t border-[#d5d1c8]">{questions.map((item, index) => <div key={item.q} className="border-b border-[#d5d1c8]"><button type="button" onClick={() => setOpen(open === index ? -1 : index)} className="flex w-full items-center justify-between gap-5 py-6 text-left text-sm font-semibold" aria-expanded={open === index}><span>{item.q}</span><ChevronDown size={17} className={`shrink-0 transition-transform duration-300 ${open === index ? "rotate-180" : ""}`} /></button><AnimatePresence initial={false}>{open === index && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><p className="max-w-2xl pb-6 text-sm leading-7 text-[#777269]">{item.a}</p></motion.div>}</AnimatePresence></div>)}</div></div></section>;
}

function Footer() {
  const { settings, setCategory, setAdminOpen } = useStore();
  const go = (category: CategoryFilter) => { setCategory(category); document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" }); };
  return <footer className="bg-[#1b1b19] px-4 pb-8 pt-20 text-[#f5f3ed] sm:px-7 lg:px-10"><div className="mx-auto max-w-[1500px]"><div className="grid gap-14 border-b border-white/15 pb-16 lg:grid-cols-[1.25fr_0.65fr_0.65fr_1fr]"><div><div className="flex items-center gap-3">{settings.logoUrl ? <div className="h-12 w-16 bg-white p-1"><ProductImage src={settings.logoUrl} alt="" className="h-full w-full object-contain" /></div> : <span className="grid size-11 place-items-center bg-[#f5f3ed] text-xl font-black text-[#1b1b19]">{settings.shopName.slice(0, 1) || "N"}</span>}<strong className="text-3xl font-black uppercase tracking-[-0.06em]">{settings.shopName || "NOVA"}</strong></div><p className="mt-6 max-w-sm text-sm leading-7 text-[#a9a59c]">{settings.footerNote}</p><p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d8d4ca]">{settings.tagline}</p></div><div><h3 className="footer-heading">La boutique</h3><div className="mt-5 flex flex-col items-start gap-3">{(["Tout", ...CATEGORIES] as CategoryFilter[]).map((category) => <button key={category} type="button" onClick={() => go(category)} className="text-xs text-[#a9a59c] transition-colors hover:text-white">{category}</button>)}</div></div><div><h3 className="footer-heading">Nous trouver</h3><div className="mt-5 space-y-4 text-xs leading-6 text-[#a9a59c]"><a href={`mailto:${settings.contactEmail}`} className="flex items-start gap-2 hover:text-white"><Mail size={14} className="mt-1 shrink-0" />{settings.contactEmail}</a><a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`} className="flex items-start gap-2 hover:text-white"><Phone size={14} className="mt-1 shrink-0" />{settings.contactPhone}</a><p className="flex items-start gap-2"><MapPin size={14} className="mt-1 shrink-0" />{settings.address}</p></div></div><div className="bg-white/[0.055] p-6"><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#d9a28f]">Mode propriétaire</p><h3 className="mt-3 text-xl font-medium tracking-[-0.035em]">Votre boutique,<br />entre vos mains.</h3><p className="mt-3 text-xs leading-6 text-[#a9a59c]">Produits, prix, identité, images et textes : tout se modifie sans code.</p><button type="button" onClick={() => setAdminOpen(true)} className="mt-5 flex items-center gap-2 border border-white/25 px-4 py-3 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:bg-white hover:text-[#1b1b19]"><Settings2 size={14} /> Mode Admin / Modifier la boutique</button></div></div><div className="flex flex-col gap-3 pt-7 text-[9px] uppercase tracking-[0.12em] text-[#77736c] sm:flex-row sm:items-center sm:justify-between"><p>© 2026 {settings.shopName || "NOVA"}. Tous droits réservés.</p><p>Commande de démonstration · Aucun paiement réel</p><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-2 text-left hover:text-white">Retour en haut <ArrowUpRight size={12} /></button></div></div></footer>;
}
