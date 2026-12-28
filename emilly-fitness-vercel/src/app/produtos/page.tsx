import { Suspense } from "react";
import { StorefrontShell } from "@/components/store/storefront-shell";
import { ProductsView } from "@/components/store/products-view";

export default function ProductsPage() {
  return (
    <StorefrontShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-20 text-center text-[#C2B1B8]">
            Carregando coleção Emilly Fitness...
          </div>
        }
      >
        <ProductsView />
      </Suspense>
    </StorefrontShell>
  );
}
