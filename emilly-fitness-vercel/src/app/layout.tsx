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
    <html lang="pt-BR" className={`${inter.variable} dark`} style={themeVars}>
      <body className="min-h-screen bg-[var(--brand-bg)] font-sans text-white antialiased selection:bg-[var(--brand-primary)] selection:text-black">
        <StoreProvider
          initialConfig={config}
          initialProducts={products}
          initialSupabaseEnabled={supabaseEnabled}
          initialLoadedFromDb={loadedFromDb}
        >
          {children}
          <Toaster
            position="bottom-left"
            theme="dark"
            toastOptions={{
              style: {
                background: "#120E10",
                border: "1px solid rgba(248, 200, 220, 0.35)",
                color: "#FFFFFF",
              },
            }}
          />
        </StoreProvider>
      </body>
    </html>
  );
}
