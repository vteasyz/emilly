import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { StoreProvider } from "@/components/providers/store-provider";
import { getServerStoreBootstrap } from "@/lib/supabase/server-data";
import "./globals.css";

// Força renderização dinâmica na Vercel para refletir na hora qualquer troca
// de produtos, banners, textos ou cores feita pelo painel /admin.
export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { config } = await getServerStoreBootstrap();
  return {
    title: `${config.store.storeName} | Moda Fitness — ${config.home.heroSlogan}`,
    description: config.home.heroSubtitle,
    keywords: [
      config.store.storeName,
      "moda fitness",
      "roupa de academia feminina",
      "conjunto fitness rosa dourado",
      "legging alta compressão",
    ],
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { config, products, supabaseEnabled, loadedFromDb } =
    await getServerStoreBootstrap();

  // Injeta as cores salvas no Supabase direto no SSR (zero flash do tema padrão!)
  const themeVars = {
    "--brand-primary": config.theme.primary,
    "--brand-secondary": config.theme.secondary,
    "--brand-accent": config.theme.accent,
    "--brand-metallic": config.theme.metallic,
    "--brand-bg": config.theme.background,
    "--brand-surface": config.theme.surface,
    "--background": config.theme.background,
    "--card": config.theme.surface,
    "--primary": config.theme.primary,
    "--accent": config.theme.accent,
    "--ring": config.theme.accent,
  } as CSSProperties;

  return (
    <html lang="pt-BR" className={inter.variable} style={themeVars}>
      <body className="min-h-screen bg-[var(--brand-bg)] font-sans text-[#1F171A] antialiased selection:bg-[var(--brand-blush)] selection:text-[#1F171A]">
        <StoreProvider
          initialConfig={config}
          initialProducts={products}
          initialSupabaseEnabled={supabaseEnabled}
          initialLoadedFromDb={loadedFromDb}
        >
          {children}
          <Toaster
            position="bottom-left"
            theme="light"
            toastOptions={{
              style: {
                background: "#FFFFFF",
                border: "1px solid rgba(216, 117, 154, 0.35)",
                color: "#1F171A",
                boxShadow: "0 12px 30px -12px rgba(190, 96, 136, 0.35)",
              },
            }}
          />
        </StoreProvider>
      </body>
    </html>
  );
}
