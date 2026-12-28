/**
 * Detecta se as variáveis públicas do Supabase estão configuradas.
 * Quando não estiverem definidas, a loja opera em Modo Demonstração Local
 * com persistência em localStorage para rodar imediatamente sem erros.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  if (url.includes("seu-projeto") || key.includes("sua-chave")) return false;
  return url.startsWith("http://") || url.startsWith("https://");
}

/**
 * Retorna a lista de e-mails com permissão administrativa extra definida em env.
 */
export function getConfiguredAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Categorias oficiais da loja Emilly Fitness.
 */
export const STORE_CATEGORIES = [
  "Conjuntos",
  "Leggings",
  "Tops",
  "Shorts",
  "Macacões",
  "Acessórios",
] as const;

export const AVAILABLE_SIZES = ["PP", "P", "M", "G", "GG", "Único"] as const;

export const PRESET_COLORS = [
  { name: "Preto Absoluto", hex: "#0F0E0F" },
  { name: "Rosa Dourado", hex: "#E8A8C0" },
  { name: "Rosa Glow", hex: "#F8C8DC" },
  { name: "Rosa Médio", hex: "#F0B8D0" },
  { name: "Rosa Metálico", hex: "#E2B6C2" },
  { name: "Branco Pérola", hex: "#FFFFFF" },
  { name: "Nude Champagne", hex: "#D6B7B1" },
  { name: "Grafite", hex: "#3A3638" },
] as const;
