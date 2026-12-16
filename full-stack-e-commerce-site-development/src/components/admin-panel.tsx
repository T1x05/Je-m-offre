"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownToLine, ArrowUpFromLine, Check, ChevronRight, Eye, EyeOff, FileJson, LockKeyhole, LogOut, PackagePlus, Pencil, Plus, RotateCcw, Search, Settings2, ShieldCheck, Trash2, Upload, X } from "lucide-react";
import { CATEGORIES, formatPrice, type Product, type StoreSettings } from "@/lib/types";
import { normalizeSnapshot } from "@/lib/validation";
import { readImageFile } from "@/lib/client-files";
import { useStore } from "./store-provider";
import { ProductImage } from "./product-image";

type Tab = "identity" | "products" | "content" | "data";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "identity", label: "Identité" },
  { id: "products", label: "Articles" },
  { id: "content", label: "Textes" },
  { id: "data", label: "Données" },
];

export function AdminPanel() {
  const { adminOpen, setAdminOpen, isAdmin, authenticate, logoutAdmin, syncStatus, settings, products } = useStore();
  const [tab, setTab] = useState<Tab>("identity");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (!adminOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setAdminOpen(false);
    window.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", escape);
    };
  }, [adminOpen, setAdminOpen]);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setConnecting(true);
    const success = await authenticate(password);
    setConnecting(false);
    if (success) setPassword("");
  };

  return (
    <AnimatePresence>
      {adminOpen && (
        <motion.div className="fixed inset-0 z-[100]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" className="absolute inset-0 bg-[#121210]/65 backdrop-blur-[3px]" onClick={() => setAdminOpen(false)} aria-label="Fermer l’administration" />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Administration de la boutique"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-[860px] flex-col bg-[#f6f5f1] shadow-2xl"
          >
            <header className="flex min-h-20 shrink-0 items-center justify-between border-b border-[#dcd8cf] bg-[#faf9f6] px-5 sm:px-8">
              <div><p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#e75b36]"><Settings2 size={12} /> Espace administrateur</p><h2 className="mt-1 text-xl font-semibold tracking-[-0.035em]">{isAdmin ? "Modifier la boutique" : "Zone protégée"}</h2></div>
              <div className="flex items-center gap-2">{isAdmin && <button type="button" onClick={logoutAdmin} className="hidden items-center gap-2 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#777269] hover:text-[#1b1b19] sm:flex"><LogOut size={14} /> Verrouiller</button>}<button type="button" onClick={() => setAdminOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-[#eae7df]" aria-label="Fermer"><X size={19} /></button></div>
            </header>

            {!isAdmin ? (
              <div className="flex flex-1 items-center justify-center overflow-y-auto p-6">
                <motion.form onSubmit={login} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-sm border border-[#dcd8cf] bg-white p-7 sm:p-9">
                  <div className="grid size-14 place-items-center rounded-full bg-[#efede7]"><LockKeyhole size={23} strokeWidth={1.5} /></div>
                  <h3 className="mt-6 text-2xl font-medium tracking-[-0.04em]">Activez le mode édition.</h3>
                  <p className="mt-3 text-sm leading-6 text-[#777269]">Modifiez le catalogue et les contenus sans toucher au code. Vos changements sont visibles immédiatement.</p>
                  <label className="mt-7 block text-[10px] font-bold uppercase tracking-[0.13em]">Mot de passe</label>
                  <div className="mt-2 flex border border-[#d5d1c8] focus-within:border-[#1b1b19]"><input autoFocus required type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm outline-none" placeholder="Votre mot de passe" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="grid w-12 place-items-center text-[#777269]" aria-label={showPassword ? "Masquer" : "Afficher"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
                  <button type="submit" disabled={connecting} className="mt-4 flex w-full items-center justify-center gap-2 bg-[#1b1b19] py-4 text-[11px] font-bold uppercase tracking-[0.13em] text-white hover:bg-[#e75b36] disabled:opacity-50">{connecting ? "Vérification…" : "Déverrouiller"}<ChevronRight size={15} /></button>
                  <p className="mt-5 bg-[#f2f0ea] p-3 text-[11px] leading-5 text-[#777269]">Mot de passe initial : <code className="font-semibold text-[#1b1b19]">admin123</code><br />Personnalisable avec la variable serveur <code>ADMIN_PASSWORD</code>.</p>
                </motion.form>
              </div>
            ) : (
              <>
                <div className="flex shrink-0 items-center justify-between border-b border-[#dcd8cf] bg-[#faf9f6] px-3 sm:px-8">
                  <nav className="flex min-w-0 flex-1 overflow-x-auto" aria-label="Sections d’administration">{tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`relative shrink-0 px-4 py-4 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors sm:px-5 ${tab === item.id ? "text-[#1b1b19]" : "text-[#8b867d] hover:text-[#1b1b19]"}`}>{item.label}{tab === item.id && <motion.span layoutId="admin-tab" className="absolute inset-x-3 bottom-0 h-0.5 bg-[#e75b36]" />}</button>)}</nav>
                  <span className={`ml-2 hidden shrink-0 items-center gap-1.5 text-[10px] md:flex ${syncStatus === "offline" ? "text-[#a04b32]" : "text-[#55705a]"}`}><span className={`size-1.5 rounded-full ${syncStatus === "saving" ? "animate-pulse bg-[#e75b36]" : syncStatus === "offline" ? "bg-[#a04b32]" : "bg-[#628069]"}`} />{syncStatus === "saving" ? "Synchronisation…" : syncStatus === "synced" ? "Synchronisé" : syncStatus === "offline" ? "Local uniquement" : "Sauvegarde locale"}</span>
                </div>
                <div className="flex-1 overflow-y-auto p-5 sm:p-8">
                  <AnimatePresence mode="wait">
                    <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                      {tab === "identity" && <IdentityEditor />}
                      {tab === "products" && <ProductsEditor />}
                      {tab === "content" && <ContentEditor />}
                      {tab === "data" && <DataManager />}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <footer className="flex shrink-0 items-center justify-between border-t border-[#dcd8cf] bg-[#faf9f6] px-5 py-3 text-[10px] text-[#8b867d] sm:px-8"><span>{products.length} articles · {settings.shopName || "Boutique sans nom"}</span><span className="flex items-center gap-1.5"><ShieldCheck size={12} /> Sauvegarde automatique</span></footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function IdentityEditor() {
  const { settings, updateSettings } = useStore();
  return <div><EditorHeading eyebrow="Votre marque" title="Identité & bannière" description="Chaque champ met immédiatement à jour la boutique visible derrière ce panneau." /><div className="grid gap-5 sm:grid-cols-2"><AdminField label="Nom de la boutique"><input className="admin-input" value={settings.shopName} onChange={(e) => updateSettings({ shopName: e.target.value })} /></AdminField><AdminField label="Slogan court"><input className="admin-input" value={settings.tagline} onChange={(e) => updateSettings({ tagline: e.target.value })} /></AdminField></div><div className="mt-5"><ImageField label="Logo (URL ou fichier local)" value={settings.logoUrl} onChange={(logoUrl) => updateSettings({ logoUrl })} maxDimension={500} /><p className="mt-2 text-[11px] text-[#8b867d]">Laissez vide pour utiliser le monogramme typographique.</p></div><div className="mt-6"><AdminField label="Bandeau promotionnel supérieur"><input className="admin-input" value={settings.announcement} onChange={(e) => updateSettings({ announcement: e.target.value })} /></AdminField></div><div className="my-7 h-px bg-[#dedad2]" /><div className="grid gap-5"><AdminField label="Titre de la bannière principale"><textarea rows={2} className="admin-input resize-none" value={settings.heroTitle} onChange={(e) => updateSettings({ heroTitle: e.target.value })} /></AdminField><AdminField label="Texte d’introduction"><textarea rows={4} className="admin-input resize-none" value={settings.heroDescription} onChange={(e) => updateSettings({ heroDescription: e.target.value })} /></AdminField><ImageField label="Image principale de la bannière" value={settings.heroImage} onChange={(heroImage) => updateSettings({ heroImage })} maxDimension={1600} /></div></div>;
}

function ContentEditor() {
  const { settings, updateSettings } = useStore();
  const field = (key: keyof StoreSettings) => ({ value: settings[key], onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => updateSettings({ [key]: event.target.value }) });
  return <div><EditorHeading eyebrow="Contenu éditorial" title="Textes de la boutique" description="Personnalisez l’accueil, la présentation et toutes les informations pratiques du pied de page." /><SectionLabel>Accueil</SectionLabel><div className="grid gap-5"><AdminField label="Sur-titre d’accueil"><input className="admin-input" {...field("heroEyebrow")} /></AdminField><div className="grid gap-5 sm:grid-cols-2"><AdminField label="Titre de la section éditoriale"><textarea rows={2} className="admin-input resize-none" {...field("promoTitle")} /></AdminField><AdminField label="Texte de la section éditoriale"><textarea rows={4} className="admin-input resize-none" {...field("promoText")} /></AdminField></div></div><SectionLabel>Contact & service client</SectionLabel><div className="grid gap-5 sm:grid-cols-2"><AdminField label="E-mail de contact"><input type="email" className="admin-input" {...field("contactEmail")} /></AdminField><AdminField label="Téléphone"><input className="admin-input" {...field("contactPhone")} /></AdminField></div><div className="mt-5"><AdminField label="Adresse"><input className="admin-input" {...field("address")} /></AdminField></div><div className="mt-5 grid gap-5 sm:grid-cols-2"><AdminField label="Informations de livraison"><textarea rows={4} className="admin-input resize-none" {...field("shippingText")} /></AdminField><AdminField label="Informations de retour"><textarea rows={4} className="admin-input resize-none" {...field("returnsText")} /></AdminField></div><div className="mt-5"><AdminField label="Note de pied de page"><textarea rows={3} className="admin-input resize-none" {...field("footerNote")} /></AdminField></div></div>;
}

function ProductsEditor() {
  const { products, deleteProduct } = useStore();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const filtered = products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(search.toLowerCase()));

  const createProduct = (): Product => ({
    id: `article-${Date.now().toString(36)}`, name: "", category: "Housses iPhone", price: 0, compareAtPrice: null,
    description: "", image: "", badge: "Nouveau", rating: 5, reviews: 0, stock: 10, variants: [], featured: false, createdAt: new Date().toISOString(),
  });

  return <div><EditorHeading eyebrow="Catalogue" title="Gestion des articles" description="Ajoutez, modifiez ou supprimez n’importe quel produit. Les changements apparaissent sans rechargement." />
    {editing ? <ProductForm key={editing.id} initialProduct={editing} onCancel={() => setEditing(null)} onSaved={() => setEditing(null)} /> : <>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row"><label className="flex min-w-0 flex-1 items-center gap-2 border border-[#d8d4cb] bg-white px-3"><Search size={15} className="text-[#8b867d]" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un article…" className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none" /></label><button type="button" onClick={() => setEditing(createProduct())} className="flex items-center justify-center gap-2 bg-[#1b1b19] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#e75b36]"><Plus size={15} /> Nouvel article</button></div>
      <div className="space-y-2">{filtered.map((product) => <div key={product.id} className="border border-[#dfdbd3] bg-white p-3"><div className="flex items-center gap-3"><div className="h-16 w-13 shrink-0 overflow-hidden bg-[#ebe8e1]"><ProductImage src={product.image} alt="" className="h-full w-full object-cover" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{product.name}</p><p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-[#8b867d]">{product.category} · Stock {product.stock}</p><p className="mt-1 text-xs font-semibold">{formatPrice(product.price)}</p></div><div className="flex shrink-0 gap-1"><button type="button" onClick={() => setEditing(product)} className="grid size-9 place-items-center border border-[#dfdbd3] hover:bg-[#efede7]" aria-label={`Modifier ${product.name}`}><Pencil size={14} /></button><button type="button" onClick={() => setPendingDelete(product.id)} className="grid size-9 place-items-center border border-[#dfdbd3] text-[#a04b32] hover:bg-[#f6e8e1]" aria-label={`Supprimer ${product.name}`}><Trash2 size={14} /></button></div></div>{pendingDelete === product.id && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#ead7ce] pt-3 text-xs text-[#8e4c38]"><span>Supprimer définitivement cet article ?</span><div className="flex gap-2"><button type="button" className="px-3 py-2 text-[#6f6a62]" onClick={() => setPendingDelete(null)}>Annuler</button><button type="button" className="bg-[#a04b32] px-3 py-2 font-semibold text-white" onClick={() => { void deleteProduct(product.id); setPendingDelete(null); }}>Confirmer</button></div></motion.div>}</div>)}{filtered.length === 0 && <div className="border border-dashed border-[#cfcac0] py-16 text-center"><PackagePlus className="mx-auto text-[#aaa49a]" /><p className="mt-3 text-sm text-[#777269]">Aucun article ne correspond à cette recherche.</p></div>}</div>
    </>}
  </div>;
}

function ProductForm({ initialProduct, onCancel, onSaved }: { initialProduct: Product; onCancel: () => void; onSaved: () => void }) {
  const { saveProduct, showToast } = useStore();
  const [draft, setDraft] = useState({ ...initialProduct, variantsText: initialProduct.variants.join(", "), priceText: String(initialProduct.price || ""), compareText: initialProduct.compareAtPrice?.toString() || "", stockText: String(initialProduct.stock) });
  const [saving, setSaving] = useState(false);
  const patch = (value: Partial<typeof draft>) => setDraft((current) => ({ ...current, ...value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const price = Number(draft.priceText.replace(",", "."));
    if (!draft.name.trim() || !draft.image || !Number.isFinite(price) || price < 0) {
      showToast("Renseignez au minimum un titre, un prix valide et une image.", "error");
      return;
    }
    setSaving(true);
    await saveProduct({
      ...initialProduct,
      name: draft.name.trim(), category: draft.category, price, compareAtPrice: draft.compareText ? Number(draft.compareText.replace(",", ".")) : null,
      description: draft.description.trim(), image: draft.image, badge: draft.badge.trim(), stock: Math.max(0, Math.round(Number(draft.stockText) || 0)),
      variants: draft.variantsText.split(",").map((item) => item.trim()).filter(Boolean), featured: draft.featured,
    });
    setSaving(false);
    onSaved();
  };

  return <motion.form onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border border-[#dcd8cf] bg-white p-5 sm:p-6"><div className="mb-6 flex items-center justify-between"><h3 className="flex items-center gap-2 text-lg font-semibold"><Pencil size={17} />{initialProduct.name ? "Modifier l’article" : "Nouvel article"}</h3><button type="button" onClick={onCancel} className="text-xs text-[#777269] underline underline-offset-4">Retour à la liste</button></div><div className="grid gap-5 sm:grid-cols-2"><AdminField label="Titre *"><input required className="admin-input" value={draft.name} onChange={(e) => patch({ name: e.target.value })} placeholder="Nom du produit" /></AdminField><AdminField label="Catégorie *"><select className="admin-input" value={draft.category} onChange={(e) => patch({ category: e.target.value as Product["category"] })}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></AdminField><AdminField label="Prix (€) *"><input required min="0" step="0.01" type="number" className="admin-input" value={draft.priceText} onChange={(e) => patch({ priceText: e.target.value })} placeholder="49.90" /></AdminField><AdminField label="Ancien prix (€, facultatif)"><input min="0" step="0.01" type="number" className="admin-input" value={draft.compareText} onChange={(e) => patch({ compareText: e.target.value })} placeholder="59.90" /></AdminField><AdminField label="Stock"><input min="0" type="number" className="admin-input" value={draft.stockText} onChange={(e) => patch({ stockText: e.target.value })} /></AdminField><AdminField label="Badge"><input className="admin-input" value={draft.badge} onChange={(e) => patch({ badge: e.target.value })} placeholder="Nouveau, best-seller…" /></AdminField></div><div className="mt-5"><AdminField label="Description"><textarea rows={3} className="admin-input resize-none" value={draft.description} onChange={(e) => patch({ description: e.target.value })} placeholder="Matières, caractéristiques, bénéfices…" /></AdminField></div><div className="mt-5"><ImageField label="Image du produit * (URL ou fichier local)" value={draft.image} onChange={(image) => patch({ image })} maxDimension={1200} /></div><div className="mt-5"><AdminField label="Variantes / tailles (séparées par des virgules)"><input className="admin-input" value={draft.variantsText} onChange={(e) => patch({ variantsText: e.target.value })} placeholder="S, M, L, XL ou iPhone 15, iPhone 16" /></AdminField></div><label className="mt-5 flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={draft.featured} onChange={(e) => patch({ featured: e.target.checked })} className="size-4 accent-[#1b1b19]" />Mettre en avant dans la sélection</label><div className="mt-7 flex justify-end gap-3 border-t border-[#e2ded6] pt-5"><button type="button" onClick={onCancel} className="px-5 py-3 text-xs font-semibold text-[#777269]">Annuler</button><button type="submit" disabled={saving} className="flex items-center gap-2 bg-[#1b1b19] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#e75b36] disabled:opacity-50"><Check size={15} />{saving ? "Enregistrement…" : "Enregistrer et publier"}</button></div></motion.form>;
}

function ImageField({ label, value, onChange, maxDimension }: { label: string; value: string; onChange: (value: string) => void; maxDimension: number }) {
  const id = useId();
  const { showToast } = useStore();
  const [uploading, setUploading] = useState(false);
  const upload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try { onChange(await readImageFile(file, maxDimension)); showToast("Image importée et optimisée.", "success"); }
    catch (error) { showToast(error instanceof Error ? error.message : "Import impossible.", "error"); }
    finally { setUploading(false); }
  };
  return <div><label htmlFor={id} className="mb-2 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#615d56]">{label}</label><div className="flex flex-col gap-3 sm:flex-row"><input id={id} value={value.startsWith("data:") ? "" : value} onChange={(e) => onChange(e.target.value)} className="admin-input min-w-0 flex-1" placeholder="https://exemple.com/image.jpg" /><label className={`flex cursor-pointer items-center justify-center gap-2 border border-[#cfcac1] bg-white px-4 py-3 text-[10px] font-bold uppercase tracking-[0.1em] hover:bg-[#efede7] ${uploading ? "opacity-50" : ""}`}><Upload size={14} />{uploading ? "Optimisation…" : value.startsWith("data:") ? "Remplacer le fichier" : "Importer"}<input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} /></label></div>{value && <div className="mt-3 flex items-center gap-3 bg-[#ebe8e1] p-2"><div className="h-16 w-20 overflow-hidden bg-white"><ProductImage src={value} alt="Aperçu" className="h-full w-full object-contain" /></div><span className="flex-1 text-[10px] text-[#777269]">{value.startsWith("data:") ? "Image locale optimisée" : "Aperçu de l’URL"}</span><button type="button" onClick={() => onChange("")} className="mr-2 text-[#a04b32]" aria-label="Retirer l’image"><Trash2 size={14} /></button></div>}</div>;
}

function DataManager() {
  const { products, settings, importData, resetDemo, showToast, syncStatus } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const storageSize = useMemo(() => new Blob([JSON.stringify({ products, settings })]).size, [products, settings]);

  const exportJson = () => {
    const payload = { app: "NOVA_STORE", version: 1, exportedAt: new Date().toISOString(), products, settings };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `nova-catalogue-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    showToast("Sauvegarde JSON téléchargée.", "success");
  };

  const importJson = async (file?: File) => {
    if (!file) return;
    setImporting(true);
    try {
      const parsed = normalizeSnapshot(JSON.parse(await file.text()));
      if (!parsed) throw new Error("Format invalide. Utilisez un fichier exporté par cette boutique.");
      await importData(parsed);
    } catch (error) { showToast(error instanceof Error ? error.message : "Lecture du fichier impossible.", "error"); }
    finally { setImporting(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  return <div><EditorHeading eyebrow="Sauvegarde & portabilité" title="Vos données, partout avec vous" description="Le navigateur enregistre chaque changement automatiquement. Le fichier JSON ajoute une copie de sécurité transférable." /><div className="grid gap-4 sm:grid-cols-2"><button type="button" onClick={exportJson} className="group border border-[#d8d4cb] bg-white p-6 text-left transition-colors hover:border-[#1b1b19]"><ArrowDownToLine size={24} strokeWidth={1.5} /><h3 className="mt-5 font-semibold">Exporter le catalogue</h3><p className="mt-2 text-xs leading-5 text-[#777269]">Téléchargez les {products.length} articles, les prix, les images et tous les textes.</p><span className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em]">Télécharger JSON <ChevronRight size={13} className="transition-transform group-hover:translate-x-1" /></span></button><button type="button" onClick={() => fileRef.current?.click()} disabled={importing} className="group border border-[#d8d4cb] bg-white p-6 text-left transition-colors hover:border-[#1b1b19] disabled:opacity-50"><ArrowUpFromLine size={24} strokeWidth={1.5} /><h3 className="mt-5 font-semibold">Importer une sauvegarde</h3><p className="mt-2 text-xs leading-5 text-[#777269]">Restaurez un export JSON. Le contenu actuel sera remplacé après validation.</p><span className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em]">{importing ? "Lecture en cours…" : "Choisir un fichier"}<FileJson size={14} /></span></button><input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void importJson(e.target.files?.[0])} /></div><div className="mt-6 border border-[#d8d4cb] bg-white p-5"><h3 className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={17} /> État de la sauvegarde</h3><div className="mt-4 grid grid-cols-3 gap-3 text-center"><div className="bg-[#f1efe9] p-3"><strong className="block text-lg">{products.length}</strong><span className="text-[9px] uppercase tracking-[0.1em] text-[#777269]">Articles</span></div><div className="bg-[#f1efe9] p-3"><strong className="block text-lg">{(storageSize / 1024).toFixed(0)} Ko</strong><span className="text-[9px] uppercase tracking-[0.1em] text-[#777269]">Données</span></div><div className="bg-[#f1efe9] p-3"><strong className="block text-lg">{syncStatus === "offline" ? "Local" : "Auto"}</strong><span className="text-[9px] uppercase tracking-[0.1em] text-[#777269]">Synchronisation</span></div></div><p className="mt-4 text-xs leading-5 text-[#777269]">Les modifications sont propres à ce navigateur et synchronisées avec PostgreSQL lorsque le mode admin est actif. En cas de coupure, elles restent disponibles sur cet appareil.</p></div><div className="mt-8 border-t border-[#dcd8cf] pt-6"><h3 className="text-sm font-semibold">Restaurer la boutique de démonstration</h3><p className="mt-2 text-xs leading-5 text-[#777269]">Cette action remplace votre catalogue et vos textes par les 20 articles d’origine.</p>{confirmReset ? <div className="mt-4 flex flex-wrap items-center gap-3 bg-[#f3e6df] p-4 text-xs text-[#884b37]"><span>Confirmer la restauration ?</span><button type="button" className="bg-[#a04b32] px-4 py-2 font-semibold text-white" onClick={() => { void resetDemo(); setConfirmReset(false); }}>Oui, restaurer</button><button type="button" onClick={() => setConfirmReset(false)}>Annuler</button></div> : <button type="button" onClick={() => setConfirmReset(true)} className="mt-4 flex items-center gap-2 border border-[#d8d4cb] px-4 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#a04b32]"><RotateCcw size={14} /> Réinitialiser les données</button>}</div></div>;
}

function EditorHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="mb-7"><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#e75b36]">{eyebrow}</p><h3 className="mt-2 text-2xl font-medium tracking-[-0.04em]">{title}</h3><p className="mt-2 max-w-xl text-xs leading-5 text-[#777269]">{description}</p></div>;
}
function SectionLabel({ children }: { children: ReactNode }) { return <h4 className="mb-4 mt-8 border-t border-[#dcd8cf] pt-6 text-[10px] font-bold uppercase tracking-[0.14em]">{children}</h4>; }
function AdminField({ label, children }: { label: string; children: ReactNode }) { return <label className="block"><span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#615d56]">{label}</span>{children}</label>; }
