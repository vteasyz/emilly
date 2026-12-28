"use client";

import Link from "next/link";
import {
  ArrowRight,
  Crown,
  Dumbbell,
  Heart,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { ProductCard } from "@/components/store/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/utils";

export function HomeView() {
  const { config, products } = useStore();
  const { home, shipping, testimonials, categories, store } = config;

  const activeProducts = products.filter((p) => p.ativo !== false);
  const featuredProducts = activeProducts
    .filter((p) => p.destaque)
    .slice(0, 8);
  const displayFeatured =
    featuredProducts.length > 0 ? featuredProducts : activeProducts.slice(0, 4);

  const waUrl = buildWhatsAppUrl(store.whatsapp, home.whatsappGreeting);

  return (
    <div className="relative overflow-hidden">
      {/* =================================================================
          HERO BANNER PRINCIPAL — Tema Claro Editorial (Ótimo no Celular!)
      ================================================================== */}
      <section className="relative bg-blush-gradient border-b border-[rgba(216,117,154,0.16)]">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-20 h-72 w-72 rounded-full bg-[var(--brand-blush)]/65 blur-[90px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-[var(--brand-secondary)]/35 blur-[90px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Imagem primeiro no celular (compacta e bonita), direita no desktop */}
            <div className="relative order-1 lg:order-2 lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border-2 border-white bg-[#FFF0F5] shadow-rose-soft">
                <img
                  src={home.heroImage}
                  alt="Emilly Fitness — Vista sua força!"
                  className="aspect-[4/3] w-full object-cover object-[72%_20%] sm:aspect-[16/11] lg:aspect-[5/4]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                {/* Selo flutuante da marca */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-2xl bg-white/92 px-3.5 py-2.5 backdrop-blur-md shadow-md sm:bottom-4 sm:left-4 sm:right-4 sm:px-4 sm:py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src="/images/logo-emilly-fitness.jpg"
                      alt="Logo Emilly Fitness"
                      className="h-9 w-9 shrink-0 rounded-full object-cover border border-[var(--brand-secondary)]"
                    />
                    <div className="min-w-0 leading-tight">
                      <p className="truncate text-xs font-extrabold text-[#1F171A] sm:text-sm">
                        {home.heroTitle}
                      </p>
                      <p className="truncate text-[11px] font-semibold text-[var(--brand-accent)]">
                        {home.heroSlogan}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#FFF0F5] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--brand-accent)]">
                    4.9 ★
                  </span>
                </div>
              </div>
            </div>

            {/* Texto & CTAs */}
            <div className="order-2 max-w-2xl space-y-5 text-center lg:order-1 lg:col-span-6 lg:text-left animate-fade-up">
              <Badge variant="default" className="mx-auto bg-white py-1.5 px-4 shadow-sm lg:mx-0">
                <Crown className="h-3.5 w-3.5" />
                {home.heroBadge}
              </Badge>

              <div className="space-y-2">
                <h1 className="text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                  <span className="text-rose-metallic">{home.heroTitle}</span>
                </h1>
                <p className="flex items-center justify-center gap-2 text-xl font-bold text-[#1F171A] sm:text-2xl lg:justify-start">
                  <span>{home.heroSlogan}</span>
                  <Heart className="h-5 w-5 fill-[var(--brand-primary)] text-[var(--brand-primary)]" />
                </p>
              </div>

              <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#5A474F] sm:text-base lg:mx-0 lg:text-lg">
                {home.heroSubtitle}
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:justify-center lg:justify-start">
                <Button asChild size="xl" className="w-full sm:w-auto">
                  <Link href="/produtos">
                    {home.heroPrimaryCta}
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild variant="whatsapp" size="xl" className="w-full sm:w-auto">
                  <a href={waUrl} target="_blank" rel="noreferrer">
                    <MessageCircle className="h-5 w-5" />
                    Comprar pelo WhatsApp
                  </a>
                </Button>
              </div>

              {/* Selos rápidos */}
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-[#5A474F] lg:justify-start sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Dumbbell className="h-4 w-4 text-[var(--brand-primary)]" />
                  Zero transparência
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" />
                  Troca grátis em 30 dias
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-[var(--brand-primary)]" />
                  Envio em 24h úteis
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          FAIXA DE BENEFÍCIOS
      ================================================================== */}
      <section className="border-b border-[rgba(216,117,154,0.14)] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:grid-cols-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)] sm:h-11 sm:w-11">
              <Truck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#1F171A] sm:text-sm">Frete Grátis</p>
              <p className="truncate text-[11px] text-[#6E5D64]">
                Acima de R$ {shipping.freeShippingThreshold.toFixed(0)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 sm:h-11 sm:w-11">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#1F171A] sm:text-sm">Pedido no WhatsApp</p>
              <p className="truncate text-[11px] text-[#6E5D64]">Atendimento humano</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)] sm:h-11 sm:w-11">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#1F171A] sm:text-sm">1ª Troca Grátis</p>
              <p className="truncate text-[11px] text-[#6E5D64]">Até 30 dias</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)] sm:h-11 sm:w-11">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#1F171A] sm:text-sm">Compra Segura</p>
              <p className="truncate text-[11px] text-[#6E5D64]">
                {shipping.pixDiscountPercent}% OFF no Pix
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          ATALHOS RÁPIDOS DE CATEGORIA NO CELULAR (Scroll horizontal suave)
      ================================================================== */}
      <section className="sm:hidden border-b border-[rgba(216,117,154,0.12)] bg-[#FFF9FB] py-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar px-4">
          <Link
            href="/produtos"
            className="shrink-0 rounded-full bg-rose-gradient px-4 py-2 text-xs font-bold text-white shadow-sm"
          >
            Todos
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/produtos?categoria=${encodeURIComponent(cat.name)}`}
              className="shrink-0 rounded-full border border-[rgba(216,117,154,0.28)] bg-white px-4 py-2 text-xs font-semibold text-[#3B2E34]"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* =================================================================
          SEÇÃO: DESTAQUES (2 colunas no celular!)
      ================================================================== */}
      <section
        id="destaques"
        className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-3 px-1 sm:flex-row sm:items-end sm:px-0">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
              <Crown className="h-3.5 w-3.5" />
              Os Mais Desejados
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-4xl">
              Destaques <span className="text-rose-metallic">Emilly Fitness</span>
            </h2>
          </div>
          <Button asChild variant="outline" size="sm" className="w-fit">
            <Link href="/produtos">
              Ver todos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {displayFeatured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* =================================================================
          SEÇÃO: CATEGORIAS (Editáveis pelo /admin!)
      ================================================================== */}
      <section
        id="categorias"
        className="border-y border-[rgba(216,117,154,0.14)] bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-2xl text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Explore por Estilo
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-4xl">
              Categorias <span className="text-rose-metallic">Exclusivas</span>
            </h2>
            <p className="text-sm text-[#6E5D64] sm:text-base">
              Encontre a peça ideal para musculação, corrida, funcional ou o seu
              dia a dia cheio de estilo.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-3">
            {categories.map((category) => {
              const count = activeProducts.filter(
                (p) => p.categoria.toLowerCase() === category.name.toLowerCase()
              ).length;
              return (
                <Link
                  key={category.name}
                  href={`/produtos?categoria=${encodeURIComponent(category.name)}`}
                  className="group relative flex h-44 overflow-hidden rounded-2xl border border-[rgba(216,117,154,0.18)] bg-[#FFF0F5] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-rose-soft sm:h-64"
                >
                  <img
                    src={category.image}
                    alt={`Categoria ${category.name} Emilly Fitness`}
                    className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                      category.image.includes("hero-banner")
                        ? "object-[72%_18%]"
                        : "object-top"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F171A]/80 via-[#1F171A]/20 to-transparent" />
                  {category.badge && (
                    <Badge
                      variant="solid"
                      className="absolute left-2.5 top-2.5 px-2.5 py-0.5 text-[9px] sm:left-4 sm:top-4 sm:text-[10px]"
                    >
                      {category.badge}
                    </Badge>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
                    <h3 className="text-base font-extrabold text-white sm:text-2xl">
                      {category.name}
                    </h3>
                    <p className="mt-0.5 hidden text-xs text-white/85 sm:block sm:text-sm">
                      {category.description}
                    </p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAD1E1]">
                      {count} {count === 1 ? "peça" : "peças"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          SEÇÃO: SOBRE A EMILLY FITNESS
      ================================================================== */}
      <section
        id="sobre"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border-2 border-white bg-[#FFF0F5] shadow-rose-soft">
              <img
                src={home.aboutImage}
                alt="Sobre a Emilly Fitness"
                className="aspect-square w-full object-cover object-top"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white/94 p-3.5 backdrop-blur-md shadow-md">
                <Crown className="h-7 w-7 shrink-0 text-[var(--brand-primary)]" />
                <div>
                  <p className="text-xs font-extrabold text-[#1F171A] sm:text-sm">
                    {store.storeName} • Moda Fitness
                  </p>
                  <p className="text-[11px] font-semibold text-[var(--brand-accent)]">
                    {home.heroSlogan}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
              <Heart className="h-3.5 w-3.5 fill-[var(--brand-primary)]" />
              {home.aboutSubtitle}
            </span>
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-[#1F171A] sm:text-4xl">
              {home.aboutTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#4A3B41] sm:text-base">
              {home.aboutDescription}
            </p>
            <p className="text-sm leading-relaxed text-[#6E5D64]">
              {home.aboutStory}
            </p>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              {[
                {
                  icon: Dumbbell,
                  title: "Força & Performance",
                  desc: "Alta compressão respirável para treinos intensos.",
                },
                {
                  icon: Crown,
                  title: "Elegância Feminina",
                  desc: "Acabamento sofisticado em rosa dourado.",
                },
                {
                  icon: MessageCircle,
                  title: "Atendimento Humano",
                  desc: "Ajudamos você no tamanho certo pelo WhatsApp.",
                },
                {
                  icon: Sparkles,
                  title: "Qualidade Premium",
                  desc: "Poliamida UV50+ de toque gelado e zero transparência.",
                },
              ].map((val) => {
                const Icon = val.icon;
                return (
                  <div
                    key={val.title}
                    className="flex gap-3 rounded-2xl border border-[rgba(216,117,154,0.18)] bg-white p-4 shadow-sm"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#1F171A]">
                        {val.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#6E5D64]">
                        {val.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[rgba(216,117,154,0.16)] pt-5">
              <div>
                <p className="text-xl font-extrabold text-rose-metallic sm:text-3xl">
                  +12 mil
                </p>
                <p className="text-[11px] text-[#6E5D64] sm:text-xs">Clientes felizes</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-rose-metallic sm:text-3xl">
                  4.9 ★
                </p>
                <p className="text-[11px] text-[#6E5D64] sm:text-xs">Avaliação média</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-rose-metallic sm:text-3xl">
                  24h
                </p>
                <p className="text-[11px] text-[#6E5D64] sm:text-xs">Envio rápido</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SEÇÃO: DEPOIMENTOS
      ================================================================== */}
      <section className="border-y border-[rgba(216,117,154,0.14)] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-2xl text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
              <Star className="h-3.5 w-3.5 fill-[var(--brand-primary)] text-[var(--brand-primary)]" />
              Quem Veste Ama
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-4xl">
              Depoimentos de <span className="text-rose-metallic">Clientes</span>
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-[rgba(216,117,154,0.18)] bg-[#FFF9FB] p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, Math.max(1, t.rating)) }).map(
                      (_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-[var(--brand-primary)] text-[var(--brand-primary)]"
                        />
                      )
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#4A3B41]">
                    &ldquo;{t.text}&rdquo;
                  </p>
                </div>

                <div className="mt-5 border-t border-[rgba(216,117,154,0.14)] pt-3.5">
                  <p className="text-sm font-bold text-[#1F171A]">{t.name}</p>
                  <p className="text-xs text-[#6E5D64]">{t.city}</p>
                  <p className="mt-1 text-[11px] font-semibold text-[var(--brand-accent)]">
                    Comprou: {t.product}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          BANNER FINAL DE CONVERSÃO (WhatsApp)
      ================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[rgba(216,117,154,0.28)] bg-blush-gradient px-5 py-12 text-center shadow-rose-soft sm:px-12 sm:py-16">
          <div className="relative mx-auto max-w-2xl space-y-4">
            <Crown className="mx-auto h-9 w-9 text-[var(--brand-primary)]" />
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-4xl">
              {home.ctaTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#5A474F] sm:text-base">
              {home.ctaSubtitle}
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Button asChild variant="whatsapp" size="xl">
                <a href={waUrl} target="_blank" rel="noreferrer">
                  <MessageCircle className="h-5 w-5" />
                  Chamar no WhatsApp
                </a>
              </Button>
              <Button asChild variant="outline" size="xl">
                <Link href="/produtos">
                  Ver Produtos
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
