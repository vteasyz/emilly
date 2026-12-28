"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type {
  AuthUser,
  CartItem,
  ItemPedido,
  OrderStatus,
  Pedido,
  ProductColor,
  Produto,
  SiteConfig,
  ThemeConfig,
} from "@/types";
import {
  DEFAULT_ORDERS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_CONFIG,
} from "@/lib/default-data";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const STORAGE_KEYS = {
  cart: "emilly-fitness:cart:v1",
  wishlist: "emilly-fitness:wishlist:v1",
  products: "emilly-fitness:products:v1",
  orders: "emilly-fitness:orders:v1",
  config: "emilly-fitness:config:v1",
  demoUser: "emilly-fitness:demo-user:v1",
  demoAdmin: "emilly-fitness:demo-admin:v1",
  demoUsersDb: "emilly-fitness:demo-users-db:v1",
};

interface DemoAccount {
  id: string;
  nome: string;
  email: string;
  password: string;
  role: "cliente" | "admin";
}

interface CreateOrderInput {
  cliente_nome: string;
  cliente_email: string;
  cliente_telefone?: string;
  endereco: string;
  forma_pagamento: string;
  tipo_frete?: "standard" | "express";
  subtotal: number;
  frete: number;
  desconto: number;
  total: number;
  items: CartItem[];
}

interface StoreProviderProps {
  children: React.ReactNode;
  initialConfig?: SiteConfig;
  initialProducts?: Produto[];
  initialSupabaseEnabled?: boolean;
  initialLoadedFromDb?: boolean;
}

interface StoreContextValue {
  ready: boolean;
  supabaseEnabled: boolean;
  dbConnected: boolean;
  config: SiteConfig;
  products: Produto[];
  orders: Pedido[];
  cart: CartItem[];
  wishlist: string[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  user: AuthUser | null;
  isAdmin: boolean;
  cartCount: number;
  cartSubtotal: number;
  // Cart actions
  addToCart: (
    product: Produto,
    tamanho: string,
    cor: ProductColor,
    quantidade?: number,
    openDrawer?: boolean
  ) => void;
  updateCartQty: (key: string, quantidade: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  // Storefront & Admin CRUD
  saveConfigSection: <K extends keyof SiteConfig>(
    key: K,
    value: SiteConfig[K]
  ) => Promise<void>;
  createProduct: (
    input: Omit<Produto, "id" | "criado_em">
  ) => Promise<Produto | null>;
  updateProduct: (
    id: string,
    input: Partial<Omit<Produto, "id" | "criado_em">>
  ) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  createOrder: (input: CreateOrderInput) => Promise<Pedido | null>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<boolean>;
  refreshData: () => Promise<void>;
  // Auth
  signIn: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; user?: AuthUser }>;
  signUp: (
    nome: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signInAdmin: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  uploadProductImage: (file: File) => Promise<string | null>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignora caso localStorage esteja cheio ou bloqueado
  }
}

function applyThemeToDocument(theme: ThemeConfig) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--brand-primary", theme.primary);
  root.style.setProperty("--brand-secondary", theme.secondary);
  root.style.setProperty("--brand-accent", theme.accent);
  root.style.setProperty("--brand-metallic", theme.metallic);
  root.style.setProperty("--brand-bg", theme.background);
  root.style.setProperty("--brand-surface", theme.surface);
  root.style.setProperty("--background", theme.background);
  root.style.setProperty("--card", theme.surface);
  root.style.setProperty("--primary", theme.primary);
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--ring", theme.accent);
}

function normalizeProductRow(row: Record<string, unknown>): Produto {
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

function mergeConfig(partial: Partial<SiteConfig>): SiteConfig {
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

export function StoreProvider({
  children,
  initialConfig = DEFAULT_SITE_CONFIG,
  initialProducts = DEFAULT_PRODUCTS,
  initialSupabaseEnabled,
  initialLoadedFromDb = false,
}: StoreProviderProps) {
  const router = useRouter();
  const supabaseEnabled =
    initialSupabaseEnabled !== undefined
      ? initialSupabaseEnabled
      : isSupabaseConfigured();

  const [ready, setReady] = useState(false);
  const [dbConnected, setDbConnected] = useState(initialLoadedFromDb);
  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [products, setProducts] = useState<Produto[]>(initialProducts);
  const [orders, setOrders] = useState<Pedido[]>(
    supabaseEnabled ? [] : DEFAULT_ORDERS
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  // Sincroniza variáveis CSS sempre que o tema mudar no admin
  useEffect(() => {
    applyThemeToDocument(config.theme);
  }, [config.theme]);

  const loadFromSupabase = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    // 1. Sessão do usuário autenticado
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    let resolvedUser: AuthUser | null = null;
    if (authUser) {
      const { data: profile } = await supabase
        .from("perfis")
        .select("nome, role")
        .eq("id", authUser.id)
        .maybeSingle();

      const roleFromMeta =
        (authUser.user_metadata?.role as string | undefined) === "admin"
          ? "admin"
          : "cliente";
      const role: "cliente" | "admin" =
        profile?.role === "admin" ? "admin" : roleFromMeta;

      resolvedUser = {
        id: authUser.id,
        email: authUser.email ?? "",
        nome:
          profile?.nome ??
          (authUser.user_metadata?.nome as string | undefined) ??
          authUser.email?.split("@")[0] ??
          "Cliente Emilly Fitness",
        role,
      };
      setUser(resolvedUser);
    } else {
      setUser(null);
    }

    // 2. Configurações (tema, banners, textos, loja, frete, depoimentos)
    const { data: configRows, error: configError } = await supabase
      .from("configuracoes")
      .select("chave, valor");

    if (!configError && configRows) {
      const map: Partial<SiteConfig> = {};
      for (const row of configRows) {
        const k = row.chave as keyof SiteConfig;
        if (k in DEFAULT_SITE_CONFIG) {
          (map as Record<string, unknown>)[k] = row.valor;
        }
      }
      setConfig(mergeConfig(map));
    }

    // 3. Produtos (respeita lista vazia caso o admin exclua tudo)
    const { data: prodRows, error: prodError } = await supabase
      .from("produtos")
      .select("*")
      .order("criado_em", { ascending: false });

    if (!prodError && prodRows) {
      setProducts(
        prodRows.map((r) => normalizeProductRow(r as Record<string, unknown>))
      );
    }

    setDbConnected(!configError && !prodError);

    // 4. Pedidos (RLS permite admin ver todos e cliente ver os próprios)
    if (resolvedUser) {
      const { data: orderRows } = await supabase
        .from("pedidos")
        .select("*, itens_pedido(*)")
        .order("criado_em", { ascending: false });

      if (orderRows) {
        setOrders(
          orderRows.map((o) => ({
            ...(o as Pedido),
            subtotal: Number(o.subtotal ?? 0),
            frete: Number(o.frete ?? 0),
            desconto: Number(o.desconto ?? 0),
            total: Number(o.total ?? 0),
            itens: Array.isArray(o.itens_pedido)
              ? (o.itens_pedido as ItemPedido[])
              : [],
          }))
        );
      }
    } else {
      setOrders([]);
    }
  }, []);

  const refreshData = useCallback(async () => {
    if (supabaseEnabled) {
      await loadFromSupabase();
      router.refresh();
    } else {
      const storedConfig = safeReadJson<Partial<SiteConfig>>(
        STORAGE_KEYS.config,
        {}
      );
      setConfig(mergeConfig(storedConfig));
      setProducts(
        safeReadJson<Produto[]>(STORAGE_KEYS.products, DEFAULT_PRODUCTS)
      );
      setOrders(safeReadJson<Pedido[]>(STORAGE_KEYS.orders, DEFAULT_ORDERS));
    }
  }, [supabaseEnabled, loadFromSupabase, router]);

  // Inicialização no cliente
  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      await Promise.resolve();
      if (!active) return;

      const savedCart = safeReadJson<CartItem[]>(STORAGE_KEYS.cart, []);
      const savedWishlist = safeReadJson<string[]>(STORAGE_KEYS.wishlist, []);
      setCart(savedCart);
      setWishlist(savedWishlist);

      if (supabaseEnabled) {
        await loadFromSupabase();
      } else {
        const storedConfig = safeReadJson<Partial<SiteConfig>>(
          STORAGE_KEYS.config,
          {}
        );
        const storedProducts = safeReadJson<Produto[]>(
          STORAGE_KEYS.products,
          DEFAULT_PRODUCTS
        );
        const storedOrders = safeReadJson<Pedido[]>(
          STORAGE_KEYS.orders,
          DEFAULT_ORDERS
        );
        const storedDemoUser = safeReadJson<AuthUser | null>(
          STORAGE_KEYS.demoUser,
          null
        );
        setConfig(mergeConfig(storedConfig));
        setProducts(storedProducts);
        setOrders(storedOrders);
        setUser(storedDemoUser);
      }
      if (active) setReady(true);
    };

    void bootstrap();
    return () => {
      active = false;
    };
  }, [supabaseEnabled, loadFromSupabase]);

  // Atualiza dados automaticamente ao voltar para a aba da loja
  useEffect(() => {
    if (!supabaseEnabled) return;
    const onFocus = () => {
      void loadFromSupabase();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [supabaseEnabled, loadFromSupabase]);

  // Ouve mudanças de autenticação no Supabase
  useEffect(() => {
    if (!supabaseEnabled) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void loadFromSupabase();
    });
    return () => subscription.unsubscribe();
  }, [supabaseEnabled, loadFromSupabase]);

  // Persiste carrinho e wishlist
  useEffect(() => {
    if (!ready) return;
    safeWriteJson(STORAGE_KEYS.cart, cart);
  }, [cart, ready]);

  useEffect(() => {
    if (!ready) return;
    safeWriteJson(STORAGE_KEYS.wishlist, wishlist);
  }, [wishlist, ready]);

  // ========================== CARRINHO ==========================
  const addToCart = useCallback(
    (
      product: Produto,
      tamanho: string,
      cor: ProductColor,
      quantidade = 1,
      openDrawer = true
    ) => {
      if (product.estoque <= 0) {
        toast.error("Produto temporariamente esgotado.");
        return;
      }
      const key = `${product.id}__${tamanho}__${cor.name}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          const nextQty = Math.min(product.estoque, existing.quantidade + quantidade);
          return prev.map((item) =>
            item.key === key ? { ...item, quantidade: nextQty } : item
          );
        }
        return [
          ...prev,
          {
            key,
            produto_id: product.id,
            nome: product.nome,
            preco: product.preco,
            imagem: product.imagens[0] ?? "/images/product-conjunto-coroa.jpg",
            categoria: product.categoria,
            tamanho,
            cor,
            quantidade: Math.min(product.estoque, Math.max(1, quantidade)),
            estoque: product.estoque,
          },
        ];
      });
      toast.success(`${product.nome} adicionado ao carrinho!`);
      if (openDrawer) setCartOpen(true);
    },
    []
  );

  const updateCartQty = useCallback((key: string, quantidade: number) => {
    setCart((prev) => {
      if (quantidade <= 0) return prev.filter((item) => item.key !== key);
      return prev.map((item) =>
        item.key === key
          ? { ...item, quantidade: Math.min(item.estoque, quantidade) }
          : item
      );
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    toast("Item removido do carrinho.");
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        toast("Removido dos favoritos.");
        return prev.filter((id) => id !== productId);
      }
      toast.success("Salvo nos seus favoritos!");
      return [...prev, productId];
    });
  }, []);

  // ========================== CONFIGURAÇÕES ==========================
  const saveConfigSection = useCallback(
    async <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) => {
      const nextConfig: SiteConfig = { ...config, [key]: value };

      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          const { error } = await supabase.from("configuracoes").upsert(
            {
              chave: key,
              valor: value,
              atualizado_em: new Date().toISOString(),
            },
            { onConflict: "chave" }
          );
          if (error) {
            toast.error(`Erro ao salvar no Supabase: ${error.message}`);
            return;
          }
          setConfig(nextConfig);
          router.refresh();
          toast.success("Alterações salvas no Supabase e publicadas ao vivo!");
          return;
        }
      }

      setConfig(nextConfig);
      safeWriteJson(STORAGE_KEYS.config, nextConfig);
      toast.success("Alterações salvas localmente neste navegador!");
    },
    [config, supabaseEnabled, router]
  );

  // ========================== PRODUTOS ==========================
  const createProduct = useCallback(
    async (
      input: Omit<Produto, "id" | "criado_em">
    ): Promise<Produto | null> => {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return null;
        const { data, error } = await supabase
          .from("produtos")
          .insert({
            nome: input.nome,
            descricao: input.descricao,
            preco: input.preco,
            preco_original: input.preco_original ?? null,
            categoria: input.categoria,
            estoque: input.estoque,
            imagens: input.imagens,
            tamanhos: input.tamanhos,
            cores: input.cores,
            destaque: Boolean(input.destaque),
            ativo: input.ativo ?? true,
          })
          .select()
          .single();

        if (error || !data) {
          toast.error(`Erro ao criar produto: ${error?.message ?? "desconhecido"}`);
          return null;
        }
        const created = normalizeProductRow(data as Record<string, unknown>);
        setProducts((prev) => [created, ...prev]);
        router.refresh();
        toast.success("Produto cadastrado no Supabase!");
        return created;
      }

      const created: Produto = {
        ...input,
        id: `ef-prod-${Date.now()}`,
        criado_em: new Date().toISOString(),
      };
      setProducts((prev) => {
        const next = [created, ...prev];
        safeWriteJson(STORAGE_KEYS.products, next);
        return next;
      });
      toast.success("Produto cadastrado com sucesso!");
      return created;
    },
    [supabaseEnabled, router]
  );

  const updateProduct = useCallback(
    async (
      id: string,
      input: Partial<Omit<Produto, "id" | "criado_em">>
    ): Promise<boolean> => {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return false;
        const { data, error } = await supabase
          .from("produtos")
          .update(input)
          .eq("id", id)
          .select()
          .single();

        if (error || !data) {
          toast.error(`Erro ao atualizar produto: ${error?.message ?? "desconhecido"}`);
          return false;
        }
        const updated = normalizeProductRow(data as Record<string, unknown>);
        setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
        router.refresh();
        toast.success("Produto atualizado no Supabase!");
        return true;
      }

      setProducts((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, ...input } : p));
        safeWriteJson(STORAGE_KEYS.products, next);
        return next;
      });
      toast.success("Produto atualizado!");
      return true;
    },
    [supabaseEnabled, router]
  );

  const deleteProduct = useCallback(
    async (id: string): Promise<boolean> => {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return false;
        const { error } = await supabase.from("produtos").delete().eq("id", id);
        if (error) {
          toast.error(`Erro ao excluir produto: ${error.message}`);
          return false;
        }
        setProducts((prev) => prev.filter((p) => p.id !== id));
        router.refresh();
        toast.success("Produto removido do banco Supabase.");
        return true;
      }

      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== id);
        safeWriteJson(STORAGE_KEYS.products, next);
        return next;
      });
      toast.success("Produto removido do catálogo.");
      return true;
    },
    [supabaseEnabled, router]
  );

  // ========================== PEDIDOS ==========================
  const createOrder = useCallback(
    async (input: CreateOrderInput): Promise<Pedido | null> => {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return null;

        // Caminho recomendado: RPC atômica (valida preço/estoque real e funciona para convidados sem erro de RLS)
        const rpcItems = input.items.map((item) => ({
          produto_id: item.produto_id,
          tamanho: item.tamanho,
          cor: item.cor.name,
          quantidade: item.quantidade,
        }));

        const { data: rpcData, error: rpcError } = await supabase.rpc(
          "criar_pedido",
          {
            p_cliente_nome: input.cliente_nome,
            p_cliente_email: input.cliente_email,
            p_cliente_telefone: input.cliente_telefone ?? "",
            p_endereco: input.endereco,
            p_forma_pagamento: input.forma_pagamento,
            p_tipo_frete: input.tipo_frete ?? "standard",
            p_itens: rpcItems,
          }
        );

        if (!rpcError && rpcData) {
          const created = rpcData as Pedido;
          setOrders((prev) => [created, ...prev]);
          await loadFromSupabase();
          router.refresh();
          clearCart();
          return created;
        }

        // Se a RPC ainda não tiver sido criada, executa insert direto sem .select() (evita bloqueio de RLS para convidados)
        if (rpcError && !rpcError.message.toLowerCase().includes("estoque")) {
          const orderId = crypto.randomUUID();
          const { error: orderError } = await supabase.from("pedidos").insert({
            id: orderId,
            user_id: user?.id ?? null,
            cliente_nome: input.cliente_nome,
            cliente_email: input.cliente_email,
            cliente_telefone: input.cliente_telefone ?? null,
            endereco: input.endereco,
            subtotal: input.subtotal,
            frete: input.frete,
            desconto: input.desconto,
            total: input.total,
            forma_pagamento: input.forma_pagamento,
            status: "pendente",
          });

          if (orderError) {
            toast.error(`Erro ao registrar pedido: ${orderError.message}`);
            return null;
          }

          const itemsPayload = input.items.map((item) => ({
            pedido_id: orderId,
            produto_id: item.produto_id,
            produto_nome: item.nome,
            tamanho: item.tamanho,
            cor: item.cor.name,
            quantidade: item.quantidade,
            preco: item.preco,
          }));
          await supabase.from("itens_pedido").insert(itemsPayload);

          const created: Pedido = {
            id: orderId,
            user_id: user?.id ?? null,
            cliente_nome: input.cliente_nome,
            cliente_email: input.cliente_email,
            cliente_telefone: input.cliente_telefone ?? null,
            endereco: input.endereco,
            subtotal: input.subtotal,
            frete: input.frete,
            desconto: input.desconto,
            total: input.total,
            forma_pagamento: input.forma_pagamento,
            status: "pendente",
            criado_em: new Date().toISOString(),
            itens: itemsPayload.map((it, idx) => ({ ...it, id: `tmp-${idx}` })),
          };
          setOrders((prev) => [created, ...prev]);
          clearCart();
          return created;
        }

        toast.error(rpcError?.message ?? "Não foi possível finalizar o pedido.");
        return null;
      }

      // Modo Demo Local
      const orderId = `ef-ord-${Math.random().toString(36).slice(2, 8)}`;
      const itemsList: ItemPedido[] = input.items.map((item, idx) => ({
        id: `item-${Date.now()}-${idx}`,
        pedido_id: orderId,
        produto_id: item.produto_id,
        produto_nome: item.nome,
        tamanho: item.tamanho,
        cor: item.cor.name,
        quantidade: item.quantidade,
        preco: item.preco,
      }));

      const newOrder: Pedido = {
        id: orderId,
        user_id: user?.id ?? null,
        cliente_nome: input.cliente_nome,
        cliente_email: input.cliente_email,
        cliente_telefone: input.cliente_telefone ?? null,
        endereco: input.endereco,
        subtotal: input.subtotal,
        frete: input.frete,
        desconto: input.desconto,
        total: input.total,
        forma_pagamento: input.forma_pagamento,
        status: "pendente",
        criado_em: new Date().toISOString(),
        itens: itemsList,
      };

      setOrders((prev) => {
        const next = [newOrder, ...prev];
        safeWriteJson(STORAGE_KEYS.orders, next);
        return next;
      });

      setProducts((prev) => {
        const next = prev.map((prod) => {
          const ordered = input.items
            .filter((i) => i.produto_id === prod.id)
            .reduce((sum, i) => sum + i.quantidade, 0);
          if (ordered <= 0) return prod;
          return { ...prod, estoque: Math.max(0, prod.estoque - ordered) };
        });
        safeWriteJson(STORAGE_KEYS.products, next);
        return next;
      });

      clearCart();
      return newOrder;
    },
    [supabaseEnabled, user, clearCart, loadFromSupabase, router]
  );

  const updateOrderStatus = useCallback(
    async (id: string, status: OrderStatus): Promise<boolean> => {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return false;
        const { error } = await supabase
          .from("pedidos")
          .update({ status })
          .eq("id", id);
        if (error) {
          toast.error(`Erro ao atualizar status: ${error.message}`);
          return false;
        }
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? { ...o, status } : o))
        );
        toast.success(`Pedido marcado como "${status}".`);
        return true;
      }

      setOrders((prev) => {
        const next = prev.map((o) => (o.id === id ? { ...o, status } : o));
        safeWriteJson(STORAGE_KEYS.orders, next);
        return next;
      });
      toast.success(`Pedido marcado como "${status}".`);
      return true;
    },
    [supabaseEnabled]
  );

  // ========================== UPLOAD IMAGEM ==========================
  const uploadProductImage = useCallback(
    async (file: File): Promise<string | null> => {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return null;
        const ext = file.name.split(".").pop() ?? "jpg";
        const fileName = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await supabase.storage
          .from("emilly-media")
          .upload(fileName, file, { upsert: true });
        if (error) {
          toast.error(`Falha no upload: ${error.message}`);
          return null;
        }
        const { data } = supabase.storage
          .from("emilly-media")
          .getPublicUrl(fileName);
        return data.publicUrl;
      }

      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    },
    [supabaseEnabled]
  );

  // ========================== AUTH ==========================
  const signIn = useCallback(
    async (email: string, password: string) => {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return { ok: false, error: "Cliente Supabase indisponível." };
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          return { ok: false, error: "E-mail ou senha inválidos." };
        }
        await loadFromSupabase();
        const { data: profile } = await supabase
          .from("perfis")
          .select("nome, role")
          .eq("id", data.user.id)
          .maybeSingle();

        const role: "cliente" | "admin" =
          profile?.role === "admin" ||
          (data.user.user_metadata?.role as string | undefined) === "admin"
            ? "admin"
            : "cliente";

        const logged: AuthUser = {
          id: data.user.id,
          email: data.user.email ?? email,
          nome:
            profile?.nome ??
            (data.user.user_metadata?.nome as string | undefined) ??
            email.split("@")[0],
          role,
        };
        return { ok: true, user: logged };
      }

      const users = safeReadJson<DemoAccount[]>(STORAGE_KEYS.demoUsersDb, []);
      const found = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );
      if (found) {
        const authUser: AuthUser = {
          id: found.id,
          email: found.email,
          nome: found.nome,
          role: found.role,
        };
        setUser(authUser);
        safeWriteJson(STORAGE_KEYS.demoUser, authUser);
        return { ok: true, user: authUser };
      }
      return {
        ok: false,
        error: "Conta não encontrada neste navegador. Crie sua conta na aba Cadastro.",
      };
    },
    [supabaseEnabled, loadFromSupabase]
  );

  const signUp = useCallback(
    async (nome: string, email: string, password: string) => {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return { ok: false, error: "Cliente Supabase indisponível." };
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { nome, role: "cliente" },
          },
        });
        if (error) return { ok: false, error: error.message };
        await loadFromSupabase();
        return { ok: true };
      }

      const users = safeReadJson<DemoAccount[]>(STORAGE_KEYS.demoUsersDb, []);
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return { ok: false, error: "Este e-mail já está cadastrado." };
      }
      const newAccount: DemoAccount = {
        id: `demo-user-${Date.now()}`,
        nome,
        email,
        password,
        role: "cliente",
      };
      safeWriteJson(STORAGE_KEYS.demoUsersDb, [...users, newAccount]);
      const authUser: AuthUser = {
        id: newAccount.id,
        email: newAccount.email,
        nome: newAccount.nome,
        role: "cliente",
      };
      setUser(authUser);
      safeWriteJson(STORAGE_KEYS.demoUser, authUser);
      return { ok: true };
    },
    [supabaseEnabled, loadFromSupabase]
  );

  const signInAdmin = useCallback(
    async (email: string, password: string) => {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return { ok: false, error: "Supabase não inicializado." };
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error || !data.user) {
          return { ok: false, error: "Credenciais inválidas." };
        }
        const { data: profile } = await supabase
          .from("perfis")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();

        const isRoleAdmin =
          profile?.role === "admin" ||
          (data.user.user_metadata?.role as string | undefined) === "admin";

        if (!isRoleAdmin) {
          await supabase.auth.signOut();
          return {
            ok: false,
            error:
              "Esta conta não possui permissão de administrador. No SQL Editor do Supabase, rode: update public.perfis set role = 'admin' where email = '" +
              email +
              "';",
          };
        }

        await loadFromSupabase();
        return { ok: true };
      }

      try {
        const res = await fetch("/api/admin/demo-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const payload = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !payload.ok) {
          return { ok: false, error: payload.error ?? "Senha administrativa incorreta." };
        }
        const adminUser: AuthUser = {
          id: "emilly-demo-admin",
          email: email || "admin@emillyfitness.com.br",
          nome: "Emilly Admin",
          role: "admin",
        };
        setUser(adminUser);
        safeWriteJson(STORAGE_KEYS.demoUser, adminUser);
        safeWriteJson(STORAGE_KEYS.demoAdmin, true);
        return { ok: true };
      } catch {
        return { ok: false, error: "Não foi possível validar o acesso." };
      }
    },
    [supabaseEnabled, loadFromSupabase]
  );

  const signOut = useCallback(async () => {
    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      await supabase?.auth.signOut();
    }
    setUser(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEYS.demoUser);
      window.localStorage.removeItem(STORAGE_KEYS.demoAdmin);
    }
    toast("Você saiu da sua conta.");
  }, [supabaseEnabled]);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantidade, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.preco * item.quantidade, 0),
    [cart]
  );

  const isAdmin = user?.role === "admin";

  const value: StoreContextValue = {
    ready,
    supabaseEnabled,
    dbConnected,
    config,
    products,
    orders,
    cart,
    wishlist,
    cartOpen,
    setCartOpen,
    user,
    isAdmin,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    saveConfigSection,
    createProduct,
    updateProduct,
    deleteProduct,
    createOrder,
    updateOrderStatus,
    refreshData,
    signIn,
    signUp,
    signInAdmin,
    signOut,
    uploadProductImage,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore deve ser usado dentro de StoreProvider");
  }
  return ctx;
}
