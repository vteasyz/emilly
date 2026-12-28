import { createClient } from "@supabase/supabase-js";
import type { Pedido, Produto, SiteConfig } from "@/types";
import { DEFAULT_PRODUCTS, DEFAULT_SITE_CONFIG } from "@/lib/default-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function normalizeProductRow(row: Record<string, unknown>): Produto {
  return {
    id: String(row.id),
    nome: String(row.nome ?? ""),
    descricao: String(row.descricao ?? ""),
    preco: Number(row.preco ?? 0),
    preco_original:
      row.preco_original !== null && row.preco_original !== undefined
        ? Number(row.preco_original)
        : null,
    categoria: String(row.categoria ?? "Conjuntos"),
    estoque: Number(row.estoque ?? 0),
    imagens: Array.isArray(row.imagens)
      ? row.imagens.map(String)
      : ["/images/product-conjunto-coroa.jpg"],
    tamanhos: Array.isArray(row.tamanhos)
      ? row.tamanhos.map(String)
      : ["P", "M", "G"],
    cores: Array.isArray(row.cores)
      ? row.cores.map((c) => {
          if (typeof c === "string") return { name: c, hex: "#E8A8C0" };
          const obj = c as { name?: string; hex?: string };
          return {
            name: String(obj?.name ?? "Rosa Dourado"),
            hex: String(obj?.hex ?? "#E8A8C0"),
          };
        })
      : [{ name: "Preto Absoluto", hex: "#111111" }],
    destaque: Boolean(row.destaque ?? false),
    ativo: row.ativo === undefined ? true : Boolean(row.ativo),
    criado_em: String(row.criado_em ?? new Date().toISOString()),
  };
}

export function mergeSiteConfig(partial: Partial<SiteConfig>): SiteConfig {
  return {
    home: { ...DEFAULT_SITE_CONFIG.home, ...(partial.home ?? {}) },
    theme: { ...DEFAULT_SITE_CONFIG.theme, ...(partial.theme ?? {}) },
    store: { ...DEFAULT_SITE_CONFIG.store, ...(partial.store ?? {}) },
    shipping: { ...DEFAULT_SITE_CONFIG.shipping, ...(partial.shipping ?? {}) },
    testimonials: Array.isArray(partial.testimonials)
      ? partial.testimonials
      : DEFAULT_SITE_CONFIG.testimonials,
    categories: Array.isArray(partial.categories)
      ? partial.categories
      : DEFAULT_SITE_CONFIG.categories,
    coupons: Array.isArray(partial.coupons)
      ? partial.coupons
      : DEFAULT_SITE_CONFIG.coupons,
  };
}

export interface ServerStoreBootstrap {
  supabaseEnabled: boolean;
  config: SiteConfig;
  products: Produto[];
  /** Verdadeiro quando os dados vieram do banco Supabase real. */
  loadedFromDb: boolean;
}

/**
 * Busca configurações (tema, textos, banners, frete, contato) e produtos
 * diretamente no Supabase durante a renderização no servidor (SSR).
 * Assim, toda alteração feita em /admin aparece imediatamente para qualquer
 * visitante e em qualquer dispositivo, sem flash do tema antigo.
 */
export async function getServerStoreBootstrap(): Promise<ServerStoreBootstrap> {
  const supabaseEnabled = isSupabaseConfigured();

  if (!supabaseEnabled) {
    return {
      supabaseEnabled: false,
      config: DEFAULT_SITE_CONFIG,
      products: DEFAULT_PRODUCTS,
      loadedFromDb: false,
    };
  }

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: { persistSession: false },
        global: {
          // Garante leitura sempre atualizada na Vercel (sem cache estático)
          fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
        },
      }
    );

    const [configRes, productsRes] = await Promise.all([
      supabase.from("configuracoes").select("chave, valor"),
      supabase
        .from("produtos")
        .select("*")
        .order("criado_em", { ascending: false }),
    ]);

    let config = DEFAULT_SITE_CONFIG;
    if (!configRes.error && Array.isArray(configRes.data)) {
      const partial: Partial<SiteConfig> = {};
      for (const row of configRes.data) {
        const key = row.chave as keyof SiteConfig;
        if (key in DEFAULT_SITE_CONFIG) {
          (partial as Record<string, unknown>)[key] = row.valor;
        }
      }
      config = mergeSiteConfig(partial);
    }

    let products = DEFAULT_PRODUCTS;
    if (!productsRes.error && Array.isArray(productsRes.data)) {
      products = productsRes.data.map((row) =>
        normalizeProductRow(row as Record<string, unknown>)
      );
    }

    return {
      supabaseEnabled: true,
      config,
      products,
      loadedFromDb: !configRes.error && !productsRes.error,
    };
  } catch {
    // Se as tabelas ainda não tiverem sido criadas no Supabase, evita quebrar a página
    return {
      supabaseEnabled: true,
      config: DEFAULT_SITE_CONFIG,
      products: DEFAULT_PRODUCTS,
      loadedFromDb: false,
    };
  }
}

export type OrderRowPayload = Pedido;
