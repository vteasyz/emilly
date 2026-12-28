import { Suspense } from "react";
import { StorefrontShell } from "@/components/store/storefront-shell";
import { CartView } from "@/components/store/cart-view";

export default function CartPage() {
  return (
    <StorefrontShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-20 text-center text-[#C2B1B8]">
            Carregando seu carrinho...
          </div>
        }
      >
        <CartView />
      </Suspense>
    </StorefrontShell>
  );
}
