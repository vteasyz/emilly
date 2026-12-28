import { Navbar } from "@/components/store/navbar";
import { Footer } from "@/components/store/footer";
import { CartDrawer } from "@/components/store/cart-drawer";
import { WhatsAppFloat } from "@/components/store/whatsapp-float";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--brand-bg)] text-[#1F171A]">
      <Navbar />
      <main className="flex-1 pt-[96px] sm:pt-[112px]">{children}</main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloat />
    </div>
  );
}
