import { StorefrontShell } from "@/components/store/storefront-shell";
import { ProductDetailView } from "@/components/store/product-detail-view";

export default function ProductDetailPage() {
  return (
    <StorefrontShell>
      <ProductDetailView />
    </StorefrontShell>
  );
}
