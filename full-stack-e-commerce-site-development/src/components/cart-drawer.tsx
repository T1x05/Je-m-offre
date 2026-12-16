"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Minus, PackageCheck, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, formatPrice, SHIPPING_FEE, type CustomerDetails, type OrderRecord } from "@/lib/types";
import { useStore } from "./store-provider";
import { ProductImage } from "./product-image";

const EMPTY_CUSTOMER: CustomerDetails = { fullName: "", email: "", phone: "", address: "", city: "", postalCode: "" };
type Step = "cart" | "checkout" | "success";

export function CartDrawer() {
  const {
    cart, products, cartOpen, setCartOpen, updateQuantity, removeFromCart, completeOrder, showToast,
  } = useStore();
  const [step, setStep] = useState<Step>("cart");
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [customer, setCustomer] = useState<CustomerDetails>(EMPTY_CUSTOMER);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<OrderRecord | null>(null);

  const lines = useMemo(() => cart.flatMap((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return product ? [{ ...item, product, key: `${item.productId}::${item.variant}` }] : [];
  }), [cart, products]);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const discount = promoApplied ? subtotal * 0.1 : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  useEffect(() => {
    if (!cartOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", escape);
    };
  }, [cartOpen, setCartOpen]);

  const close = () => {
    setCartOpen(false);
    if (step === "success") window.setTimeout(() => { setStep("cart"); setOrder(null); }, 350);
  };

  const applyPromo = () => {
    if (promoInput.trim().toUpperCase() === "NOVA10") {
      setPromoApplied(true);
      showToast("Code NOVA10 appliqué : −10 %.", "success");
    } else {
      setPromoApplied(false);
      showToast("Ce code promotionnel n’est pas valide.", "error");
    }
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lines.length) return;
    setSubmitting(true);
    const orderItems = lines.map((line) => ({
      productId: line.productId,
      variant: line.variant,
      quantity: line.quantity,
      name: line.product.name,
      image: line.product.image,
      price: line.product.price,
    }));
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: orderItems, customer, promoCode: promoApplied ? "NOVA10" : "" }),
      });
      const result = (await response.json()) as { error?: string; orderNumber?: string; createdAt?: string; subtotal?: number; discount?: number; shipping?: number; total?: number };
      if (!response.ok) {
        showToast(result.error || "Commande impossible. Vérifiez votre panier.", "error");
        setSubmitting(false);
        return;
      }
      finalizeOrder({
        orderNumber: result.orderNumber || `NOVA-${Date.now()}`,
        createdAt: result.createdAt || new Date().toISOString(),
        customer,
        items: orderItems.map((item) => ({ ...item, unitPrice: item.price })),
        subtotal: result.subtotal ?? subtotal,
        discount: result.discount ?? discount,
        shipping: result.shipping ?? shipping,
        total: result.total ?? total,
        storage: "server",
      });
    } catch {
      // Repli honnête hors ligne : la commande est marquée locale, jamais présentée comme serveur.
      finalizeOrder({
        orderNumber: `LOCAL-${Date.now().toString().slice(-8)}`,
        createdAt: new Date().toISOString(),
        customer,
        items: orderItems.map((item) => ({ ...item, unitPrice: item.price })),
        subtotal,
        discount,
        shipping,
        total,
        storage: "local",
      });
    }
  };

  const finalizeOrder = (record: OrderRecord) => {
    setOrder(record);
    try { window.localStorage.setItem("nova-derniere-commande", JSON.stringify(record)); } catch { /* stockage privé éventuellement bloqué */ }
    completeOrder(cart);
    setStep("success");
    setSubmitting(false);
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div className="fixed inset-0 z-[90]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" className="absolute inset-0 bg-[#121210]/55 backdrop-blur-[2px]" onClick={close} aria-label="Fermer le panier" />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Votre panier"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-[520px] flex-col bg-[#faf9f6] shadow-2xl"
          >
            <header className="flex h-20 shrink-0 items-center justify-between border-b border-[#dfdcd4] px-5 sm:px-7">
              <div className="flex items-center gap-3">
                {step === "checkout" && <button type="button" onClick={() => setStep("cart")} className="grid size-8 place-items-center rounded-full hover:bg-[#ebe8e0]" aria-label="Retour au panier"><ArrowLeft size={17} /></button>}
                <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a857c]">{step === "success" ? "Commande confirmée" : step === "checkout" ? "Livraison" : "Votre sélection"}</p><h2 className="text-xl font-semibold tracking-[-0.03em]">{step === "success" ? "Merci !" : step === "checkout" ? "Vos coordonnées" : `Panier · ${lines.reduce((sum, line) => sum + line.quantity, 0)}`}</h2></div>
              </div>
              <button type="button" onClick={close} className="grid size-10 place-items-center rounded-full transition-colors hover:bg-[#ebe8e0]" aria-label="Fermer"><X size={19} /></button>
            </header>

            {step === "cart" && (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
                  {lines.length === 0 ? (
                    <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
                      <div className="grid size-20 place-items-center rounded-full bg-[#edeae3]"><ShoppingBag size={28} strokeWidth={1.4} /></div>
                      <h3 className="mt-6 text-2xl font-medium tracking-[-0.04em]">Votre panier est léger.</h3>
                      <p className="mt-3 max-w-xs text-sm leading-6 text-[#777269]">Explorez nos quatre univers et trouvez la pièce qui vous ressemble.</p>
                      <button type="button" onClick={() => { close(); document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" }); }} className="mt-7 bg-[#1b1b19] px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white">Découvrir le catalogue</button>
                    </div>
                  ) : (
                    <>
                      <div className="mb-6 bg-[#efede7] p-4">
                        <div className="flex items-center gap-2 text-xs text-[#5f5b54]"><Truck size={15} />{remainingForFreeShipping > 0 ? <span>Encore <strong>{formatPrice(remainingForFreeShipping)}</strong> pour la livraison offerte</span> : <span><strong>La livraison est offerte</strong> pour cette commande</span>}</div>
                        <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#d9d5cb]"><motion.div className="h-full bg-[#e75b36]" animate={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }} /></div>
                      </div>
                      <div className="divide-y divide-[#e2ded6]">
                        {lines.map((line) => (
                          <motion.div layout key={line.key} className="flex gap-4 py-5 first:pt-0">
                            <div className="h-28 w-22 shrink-0 overflow-hidden bg-[#e9e6df]"><ProductImage src={line.product.image} alt={line.product.name} className="h-full w-full object-cover" /></div>
                            <div className="flex min-w-0 flex-1 flex-col">
                              <div className="flex items-start justify-between gap-2"><div><p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#8c877e]">{line.product.category}</p><h3 className="mt-1 text-sm font-semibold leading-tight">{line.product.name}</h3></div><button type="button" onClick={() => removeFromCart(line.productId, line.variant)} className="p-1 text-[#8c877e] transition-colors hover:text-[#b4442d]" aria-label={`Supprimer ${line.product.name}`}><Trash2 size={15} /></button></div>
                              <p className="mt-1.5 text-[11px] text-[#7c776e]">{line.variant}</p>
                              <div className="mt-auto flex items-end justify-between pt-3">
                                <div className="flex h-8 items-center border border-[#d7d3ca]"><button type="button" onClick={() => updateQuantity(line.productId, line.variant, line.quantity - 1)} className="grid h-full w-8 place-items-center hover:bg-[#ebe8e0]" aria-label="Diminuer"><Minus size={12} /></button><span className="w-7 text-center text-xs font-semibold">{line.quantity}</span><button type="button" onClick={() => updateQuantity(line.productId, line.variant, line.quantity + 1)} className="grid h-full w-8 place-items-center hover:bg-[#ebe8e0]" aria-label="Augmenter"><Plus size={12} /></button></div>
                                <span className="text-sm font-semibold">{formatPrice(line.product.price * line.quantity)}</span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                      <div className="mt-6 border-t border-[#dfdcd4] pt-5">
                        <label htmlFor="promo" className="text-[10px] font-bold uppercase tracking-[0.14em]">Un code promo ?</label>
                        <div className="mt-2 flex"><input id="promo" value={promoInput} onChange={(event) => setPromoInput(event.target.value)} placeholder="Essayez NOVA10" className="min-w-0 flex-1 border border-[#d8d4cb] bg-transparent px-3 py-3 text-sm outline-none focus:border-[#1b1b19]" /><button type="button" onClick={applyPromo} className="border border-l-0 border-[#1b1b19] px-4 text-[10px] font-bold uppercase tracking-[0.1em] hover:bg-[#1b1b19] hover:text-white">Appliquer</button></div>
                        {promoApplied && <p className="mt-2 flex items-center gap-1 text-xs text-[#4d7155]"><Check size={13} /> Remise de 10 % active</p>}
                      </div>
                    </>
                  )}
                </div>
                {lines.length > 0 && <OrderSummary subtotal={subtotal} discount={discount} shipping={shipping} total={total}><button type="button" onClick={() => setStep("checkout")} className="flex w-full items-center justify-center gap-3 bg-[#1b1b19] py-4 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#e75b36]">Passer la commande <ArrowRight size={16} /></button><p className="mt-3 text-center text-[10px] text-[#88837a]">Commande de démonstration · aucun paiement débité</p></OrderSummary>}
              </>
            )}

            {step === "checkout" && (
              <form onSubmit={submitOrder} className="flex min-h-0 flex-1 flex-col">
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-7">
                  <p className="text-sm leading-6 text-[#716d65]">Indiquez où envoyer votre sélection. Les champs sont nécessaires pour préparer la commande.</p>
                  <Field label="Nom complet"><input required autoComplete="name" value={customer.fullName} onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })} className="form-input" placeholder="Camille Martin" /></Field>
                  <div className="grid gap-5 sm:grid-cols-2"><Field label="E-mail"><input required type="email" autoComplete="email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} className="form-input" placeholder="camille@exemple.fr" /></Field><Field label="Téléphone"><input required type="tel" autoComplete="tel" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} className="form-input" placeholder="06 12 34 56 78" /></Field></div>
                  <Field label="Adresse"><input required autoComplete="street-address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} className="form-input" placeholder="12 rue des Fleurs" /></Field>
                  <div className="grid grid-cols-[0.65fr_1fr] gap-4"><Field label="Code postal"><input required autoComplete="postal-code" value={customer.postalCode} onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })} className="form-input" placeholder="75002" /></Field><Field label="Ville"><input required autoComplete="address-level2" value={customer.city} onChange={(e) => setCustomer({ ...customer, city: e.target.value })} className="form-input" placeholder="Paris" /></Field></div>
                  <div className="flex gap-3 bg-[#efede7] p-4 text-xs leading-5 text-[#69655d]"><PackageCheck size={20} className="shrink-0" /><p>Ceci est une validation de commande simulée : aucune carte bancaire n’est demandée et aucun montant n’est débité.</p></div>
                </div>
                <OrderSummary subtotal={subtotal} discount={discount} shipping={shipping} total={total}><button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 bg-[#1b1b19] py-4 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#e75b36] disabled:cursor-wait disabled:opacity-60">{submitting ? <><span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Enregistrement…</> : <>Confirmer · {formatPrice(total)} <ArrowRight size={16} /></>}</button></OrderSummary>
              </form>
            )}

            {step === "success" && order && (
              <div className="flex flex-1 items-center justify-center overflow-y-auto px-7 py-10 text-center">
                <div className="w-full max-w-sm"><motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", delay: 0.15 }} className="mx-auto grid size-20 place-items-center rounded-full bg-[#dfe9dd] text-[#42614a]"><CheckCircle2 size={38} strokeWidth={1.5} /></motion.div><h3 className="mt-7 text-3xl font-medium tracking-[-0.05em]">Votre commande est partie.</h3><p className="mt-4 text-sm leading-6 text-[#716d65]">Merci {order.customer.fullName.split(" ")[0]}. Un récapitulatif a été préparé pour <strong>{order.customer.email}</strong>.</p><div className="mt-7 border border-[#dcd8cf] bg-white p-5 text-left"><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#88837a]">Numéro de commande</p><p className="mt-1 font-mono text-sm font-semibold">{order.orderNumber}</p><div className="my-4 h-px bg-[#e5e1d9]" /><div className="flex justify-between text-sm"><span>Total {order.storage === "local" ? "local" : "enregistré"}</span><strong>{formatPrice(order.total)}</strong></div></div>{order.storage === "local" && <p className="mt-4 bg-[#f4e7db] p-3 text-xs leading-5 text-[#85563e]">Serveur injoignable : commande conservée uniquement sur cet appareil.</p>}<button type="button" onClick={close} className="mt-7 w-full bg-[#1b1b19] py-4 text-[11px] font-bold uppercase tracking-[0.14em] text-white">Continuer mes achats</button></div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function OrderSummary({ subtotal, discount, shipping, total, children }: { subtotal: number; discount: number; shipping: number; total: number; children: React.ReactNode }) {
  return <footer className="shrink-0 border-t border-[#dfdcd4] bg-[#faf9f6] px-5 pb-5 pt-4 sm:px-7"><div className="mb-4 space-y-2 text-xs text-[#716d65]"><div className="flex justify-between"><span>Sous-total</span><span>{formatPrice(subtotal)}</span></div>{discount > 0 && <div className="flex justify-between text-[#4d7155]"><span>Remise NOVA10</span><span>−{formatPrice(discount)}</span></div>}<div className="flex justify-between"><span>Livraison</span><span>{shipping === 0 ? "Offerte" : formatPrice(shipping)}</span></div><div className="flex justify-between border-t border-[#e2ded6] pt-3 text-base font-semibold text-[#1b1b19]"><span>Total</span><span>{formatPrice(total)}</span></div></div>{children}</footer>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.13em] text-[#5f5b54]">{label}</span>{children}</label>;
}
