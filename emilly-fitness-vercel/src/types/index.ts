/**
 * Tipos centrais do domínio Emilly Fitness | Moda Fitness.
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
  whatsappGreeting: string;
}

export interface ThemeConfig {
  primary: string;    // Rosa Dourado vibrante p/ botões (#D8759A)
  secondary: string;  // Rosa Dourado médio (#E8A8C0)
  accent: string;     // Rosa profundo (#C95B86)
  metallic: string;   // Rosa Metálico (#E2B6C2)
  background: string; // Fundo claro (#FFF9FB)
  surface: string;    // Fundo de cards (#FFFFFF)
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
  whatsappOrderNote: string;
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

export interface CategoryShowcase {
  name: string;
  description: string;
  image: string;
  badge?: string;
}

export interface CouponItem {
  id: string;
  code: string;
  percent: number;
  active: boolean;
  description?: string;
}

export interface SiteConfig {
  home: HomeConfig;
  theme: ThemeConfig;
  store: StoreInfoConfig;
  shipping: ShippingConfig;
  testimonials: TestimonialItem[];
  categories: CategoryShowcase[];
  coupons: CouponItem[];
}

export interface CartItem {
  key: string;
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
