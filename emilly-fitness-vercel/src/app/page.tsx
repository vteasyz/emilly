import { StorefrontShell } from "@/components/store/storefront-shell";
import { HomeView } from "@/components/store/home-view";

export default function HomePage() {
  return (
    <StorefrontShell>
      <HomeView />
    </StorefrontShell>
  );
}
