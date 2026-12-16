export const CATEGORIES = ["Housses iPhone", "Téléphones", "Vêtements", "Chaussures"] as const;

export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = "Tout" | Category;

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  compareAtPrice: number | null;
  description: string;
  image: string;
  badge: string;
  rating: number;
  reviews: number;
  stock: number;
  variants: string[];
  featured: boolean;
  createdAt: string;
};

export type StoreSettings = {
  shopName: string;
  logoUrl: string;
  tagline: string;
  announcement: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  promoTitle: string;
  promoText: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  shippingText: string;
  returnsText: string;
  footerNote: string;
};

export type CartItem = {
  productId: string;
  variant: string;
  quantity: number;
};

export type CartLine = CartItem & {
  product: Product;
  key: string;
};

export type CustomerDetails = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
};

export type StoreSnapshot = {
  products: Product[];
  settings: StoreSettings;
};

export type OrderRecord = {
  orderNumber: string;
  createdAt: string;
  customer: CustomerDetails;
  items: Array<{
    productId: string;
    name: string;
    image: string;
    variant: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  storage: "server" | "local";
};

export const FREE_SHIPPING_THRESHOLD = 80;
export const SHIPPING_FEE = 4.9;

export function formatPrice(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}
