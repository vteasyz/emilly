/**
 * Tipos centrais do domínio Emilly Fitness | Moda Fitness.
 * Os nomes das propriedades de Produto, Pedido, ItemPedido e Configuracao
 * seguem fielmente as colunas criadas no banco Supabase.
 */

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Produto {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  preco_original?: number | null;
  categoria: string;
  estoque: number;
  imagens: string[];
  tamanhos: string[];
  cores: ProductColor[];
  destaque?: boolean;
  ativo?: boolean;
  criado_em: string;
}

export type OrderStatus =
  | "pendente"
  | "pago"
  | "enviado"
  | "entregue"
  | "cancelado";

export interface ItemPedido {
  id: string;
  pedido_id: string;
  produto_id: string | null;
  produto_nome?: string | null;
  tamanho?: string | null;
  cor?: string | null;
  quantidade: number;
  preco: number;
}

export interface Pedido {
  id: string;
  user_id?: string | null;
  cliente_nome: string;
  cliente_email: string;
  cliente_telefone?: string | null;
  endereco: string;
  subtotal?: number;
  frete?: number;
  desconto?: number;
  total: number;
  forma_pagamento?: string | null;
  status: OrderStatus;
  criado_em: string;
  itens?: ItemPedido[];
}

export interface HomeConfig {
  heroBadge: string;
  heroTitle: string;
  heroSlogan: string;
  heroSubtitle: string;
  heroImage: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutDescription: string;
  aboutStory: string;
  aboutImage: string;
  ctaTitle: string;
  ctaSubtitle: string;
  announcementText: string;
}

export interface ThemeConfig {
  primary: string;    // Rosa Dourado Claro (#F8C8DC)
  secondary: string;  // Rosa Dourado Médio (#F0B8D0)
  accent: string;     // Rosa Dourado Vibrante (#E8A8C0)
  metallic: string;   // Rosa Metálico (#E2B6C2)
  background: string; // Preto (#000000)
  surface: string;    // Superfície escura (#0B090A)
}

export interface StoreInfoConfig {
  storeName: string;
  tagline: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  hours: string;
  cnpj: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  youtube: string;
  exchangePolicy: string;
  deliveryInfo: string;
}

export interface ShippingConfig {
  freeShippingThreshold: number;
  standardRate: number;
  expressRate: number;
  standardDays: string;
  expressDays: string;
  pixDiscountPercent: number;
  maxInstallments: number;
}

export interface TestimonialItem {
  id: string;
  name: string;
  city: string;
  rating: number;
  text: string;
  product: string;
}

export interface SiteConfig {
  home: HomeConfig;
  theme: ThemeConfig;
  store: StoreInfoConfig;
  shipping: ShippingConfig;
  testimonials: TestimonialItem[];
}

export interface CartItem {
  key: string; // produto_id + tamanho + cor
  produto_id: string;
  nome: string;
  preco: number;
  imagem: string;
  categoria: string;
  tamanho: string;
  cor: ProductColor;
  quantidade: number;
  estoque: number;
}

export interface AuthUser {
  id: string;
  email: string;
  nome: string;
  role: "cliente" | "admin";
}

export interface CategoryShowcase {
  name: string;
  description: string;
  image: string;
  badge?: string;
}
