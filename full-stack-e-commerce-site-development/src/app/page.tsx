import { getStoreSnapshot } from "@/db/store";
import { DEFAULT_SETTINGS, INITIAL_PRODUCTS } from "@/lib/catalog";
import { StoreProvider } from "@/components/store-provider";
import { Storefront } from "@/components/storefront";
import type { StoreSnapshot } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let snapshot: StoreSnapshot = { products: INITIAL_PRODUCTS, settings: DEFAULT_SETTINGS };
  try {
    snapshot = await getStoreSnapshot();
  } catch (error) {
    // Le catalogue de secours permet de consulter la vitrine pendant une coupure DB.
    console.error("Catalogue de secours utilisé", error);
  }

  return (
    <StoreProvider initialSnapshot={snapshot}>
      <Storefront />
    </StoreProvider>
  );
}
