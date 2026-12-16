"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEFAULT_SETTINGS, INITIAL_PRODUCTS } from "@/lib/catalog";
import { normalizeProduct, normalizeSettings, normalizeSnapshot } from "@/lib/validation";
import type { CartItem, CategoryFilter, Product, StoreSettings, StoreSnapshot } from "@/lib/types";

const STORAGE_KEY = "nova-boutique-v1";
const ADMIN_SESSION_KEY = "nova-admin-session";

type Toast = { id: number; message: string; tone: "dark" | "success" | "error" };
type SyncStatus = "saved" | "saving" | "synced" | "offline";

type StoreContextValue = {
  products: Product[];
  settings: StoreSettings;
  cart: CartItem[];
  wishlist: string[];
  hydrated: boolean;
  category: CategoryFilter;
  query: string;
  cartOpen: boolean;
  adminOpen: boolean;
  isAdmin: boolean;
  syncStatus: SyncStatus;
  toast: Toast | null;
  cartCount: number;
  setCategory: (category: CategoryFilter) => void;
  setQuery: (query: string) => void;
  setCartOpen: (open: boolean) => void;
  setAdminOpen: (open: boolean) => void;
  showToast: (message: string, tone?: Toast["tone"]) => void;
  addToCart: (productId: string, variant?: string, quantity?: number) => void;
  updateQuantity: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
  completeOrder: (items: CartItem[]) => void;
  toggleWishlist: (productId: string) => void;
  authenticate: (password: string) => Promise<boolean>;
  logoutAdmin: () => void;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  importData: (snapshot: StoreSnapshot) => Promise<void>;
  resetDemo: () => Promise<void>;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function readSessionPassword() {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(ADMIN_SESSION_KEY) || "";
}

export function StoreProvider({ initialSnapshot, children }: { initialSnapshot: StoreSnapshot; children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialSnapshot.products);
  const [settings, setSettings] = useState<StoreSettings>(initialSnapshot.settings);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [category, setCategory] = useState<CategoryFilter>("Tout");
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("saved");
  const [toast, setToast] = useState<Toast | null>(null);
  const passwordRef = useRef("");
  const settingsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartRef = useRef(cart);
  cartRef.current = cart;

  const showToast = useCallback((message: string, tone: Toast["tone"] = "dark") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = setTimeout(() => setToast(null), tone === "error" ? 7500 : 3600);
  }, []);

  // Restaure la version personnelle avant d'activer la sauvegarde automatique.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { products?: unknown; settings?: unknown; cart?: unknown; wishlist?: unknown };
        const snapshot = normalizeSnapshot({ products: saved.products ?? [], settings: saved.settings });
        if (saved.products !== undefined && snapshot) {
          setProducts(snapshot.products);
          setSettings(snapshot.settings);
        } else if (saved.settings) {
          setSettings(normalizeSettings(saved.settings));
        }
        if (Array.isArray(saved.cart)) {
          const restoredCart = saved.cart.filter(
            (item): item is CartItem =>
              Boolean(item) && typeof item.productId === "string" && typeof item.variant === "string" && Number(item.quantity) > 0,
          ).map((item) => ({ ...item, quantity: Math.min(20, Math.max(1, Math.round(item.quantity))) }));
          setCart(restoredCart);
        }
        if (Array.isArray(saved.wishlist)) {
          setWishlist(saved.wishlist.filter((item): item is string => typeof item === "string"));
        }
      }
      const savedPassword = readSessionPassword();
      if (savedPassword) {
        passwordRef.current = savedPassword;
        setIsAdmin(true);
      }
    } catch {
      // Un stockage corrompu ne doit jamais empêcher la boutique de s'ouvrir.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ products, settings, cart, wishlist }));
      setSyncStatus((current) => (current === "saving" || current === "synced" ? current : "saved"));
    } catch {
      setSyncStatus("offline");
    }
  }, [products, settings, cart, wishlist, hydrated]);

  useEffect(() => {
    return () => {
      if (settingsTimer.current) clearTimeout(settingsTimer.current);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const adminRequest = useCallback(async (url: string, init: RequestInit) => {
    setSyncStatus("saving");
    try {
      const response = await fetch(url, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": passwordRef.current,
          ...init.headers,
        },
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        if (response.status === 401) {
          passwordRef.current = "";
          window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
          setIsAdmin(false);
        }
        throw new Error(result.error || "Synchronisation impossible.");
      }
      setSyncStatus("synced");
      return result;
    } catch (error) {
      setSyncStatus("offline");
      showToast(error instanceof Error ? error.message : "Modification locale enregistrée, serveur indisponible.", "error");
      throw error;
    }
  }, [showToast]);

  const scheduleSettingsSync = useCallback((next: StoreSettings) => {
    if (settingsTimer.current) clearTimeout(settingsTimer.current);
    setSyncStatus("saving");
    settingsTimer.current = setTimeout(() => {
      void adminRequest("/api/admin/settings", { method: "PUT", body: JSON.stringify(next) }).catch(() => undefined);
    }, 650);
  }, [adminRequest]);

  const authenticate = useCallback(async (password: string) => {
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        showToast(result.error || "Mot de passe incorrect.", "error");
        return false;
      }
      passwordRef.current = password;
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, password);
      setIsAdmin(true);
      setSyncStatus("synced");
      showToast("Mode édition activé. Vos changements sont en direct.", "success");
      return true;
    } catch {
      showToast("Serveur indisponible : connexion administrateur impossible.", "error");
      return false;
    }
  }, [showToast]);

  const logoutAdmin = useCallback(() => {
    if (settingsTimer.current) clearTimeout(settingsTimer.current);
    passwordRef.current = "";
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setIsAdmin(false);
    setAdminOpen(false);
    setSyncStatus("saved");
    showToast("Mode édition désactivé.");
  }, [showToast]);

  const saveProduct = useCallback(async (product: Product) => {
    const normalized = normalizeProduct(product);
    if (!normalized) throw new Error("Titre, prix, catégorie et image sont obligatoires.");
    setProducts((current) => {
      const exists = current.some((item) => item.id === normalized.id);
      return exists ? current.map((item) => (item.id === normalized.id ? normalized : item)) : [normalized, ...current];
    });
    showToast("Article mis à jour en direct.", "success");
    try {
      await adminRequest("/api/admin/products", { method: "PUT", body: JSON.stringify(normalized) });
    } catch {
      // Le rejet est déjà expliqué ; la copie locale reste volontairement active.
    }
  }, [adminRequest, showToast]);

  const deleteProduct = useCallback(async (productId: string) => {
    setProducts((current) => current.filter((item) => item.id !== productId));
    setCart((current) => current.filter((item) => item.productId !== productId));
    setWishlist((current) => current.filter((id) => id !== productId));
    showToast("Article supprimé de la boutique.");
    try {
      await adminRequest("/api/admin/products", { method: "DELETE", body: JSON.stringify({ id: productId }) });
    } catch {
      // Suppression locale déjà appliquée.
    }
  }, [adminRequest, showToast]);

  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      scheduleSettingsSync(next);
      return next;
    });
  }, [scheduleSettingsSync]);

  const importData = useCallback(async (snapshot: StoreSnapshot) => {
    setProducts(snapshot.products);
    setSettings(snapshot.settings);
    setCart((current) => current.filter((item) => snapshot.products.some((product) => product.id === item.productId)));
    showToast(`${snapshot.products.length} articles importés.`, "success");
    try {
      await adminRequest("/api/admin/import", { method: "POST", body: JSON.stringify(snapshot) });
    } catch {
      // Import local disponible même hors ligne.
    }
  }, [adminRequest, showToast]);

  const resetDemo = useCallback(async () => {
    await importData({ products: INITIAL_PRODUCTS.map((product) => ({ ...product })), settings: { ...DEFAULT_SETTINGS } });
  }, [importData]);

  const addToCart = useCallback((productId: string, variant?: string, quantity = 1) => {
    const product = products.find((item) => item.id === productId);
    if (!product || product.stock <= 0) {
      showToast("Cet article est momentanément épuisé.", "error");
      return;
    }
    const selectedVariant = variant || product.variants[0] || "Standard";
    const current = cartRef.current;
    const inCart = current.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.quantity, 0);
    const remaining = product.stock - inCart;
    if (remaining <= 0) {
      showToast("Tout le stock disponible est déjà dans votre panier.", "error");
      setCartOpen(true);
      return;
    }
    const amount = Math.min(Math.max(1, quantity), remaining);
    const existing = current.find((item) => item.productId === productId && item.variant === selectedVariant);
    const next = existing
      ? current.map((item) => item === existing ? { ...item, quantity: item.quantity + amount } : item)
      : [...current, { productId, variant: selectedVariant, quantity: amount }];
    setCart(next);
    showToast(amount < quantity ? "Quantité ajustée au stock disponible." : `${product.name} ajouté au panier.`, "success");
  }, [products, showToast]);

  const updateQuantity = useCallback((productId: string, variant: string, quantity: number) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    if (quantity < 1) {
      setCart(cartRef.current.filter((item) => !(item.productId === productId && item.variant === variant)));
      return;
    }
    const otherVariants = cartRef.current
      .filter((item) => item.productId === productId && item.variant !== variant)
      .reduce((sum, item) => sum + item.quantity, 0);
    const maximum = Math.max(0, product.stock - otherVariants);
    const nextQuantity = Math.min(quantity, maximum);
    setCart(cartRef.current.map((item) =>
      item.productId === productId && item.variant === variant ? { ...item, quantity: Math.max(1, nextQuantity) } : item,
    ));
    if (quantity > maximum) showToast("Quantité limitée au stock disponible.", "error");
  }, [products, showToast]);

  const removeFromCart = useCallback((productId: string, variant: string) => {
    setCart(cartRef.current.filter((item) => !(item.productId === productId && item.variant === variant)));
  }, []);

  const completeOrder = useCallback((items: CartItem[]) => {
    const ordered = new Map<string, number>();
    for (const item of items) ordered.set(item.productId, (ordered.get(item.productId) || 0) + item.quantity);
    setProducts((current) => current.map((product) => ({
      ...product,
      stock: Math.max(0, product.stock - (ordered.get(product.id) || 0)),
    })));
    setCart([]);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((current) => current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]);
  }, []);

  const value = useMemo<StoreContextValue>(() => ({
    products, settings, cart, wishlist, hydrated, category, query, cartOpen, adminOpen, isAdmin, syncStatus, toast,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    setCategory, setQuery, setCartOpen, setAdminOpen, showToast, addToCart, updateQuantity, removeFromCart,
    clearCart: () => setCart([]), completeOrder, toggleWishlist, authenticate, logoutAdmin, saveProduct, deleteProduct,
    updateSettings, importData, resetDemo,
  }), [products, settings, cart, wishlist, hydrated, category, query, cartOpen, adminOpen, isAdmin, syncStatus, toast,
    showToast, addToCart, updateQuantity, removeFromCart, completeOrder, toggleWishlist, authenticate, logoutAdmin, saveProduct,
    deleteProduct, updateSettings, importData, resetDemo]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore doit être utilisé dans StoreProvider");
  return context;
}
