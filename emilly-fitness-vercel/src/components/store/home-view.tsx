"use client";

import Link from "next/link";
import {
  ArrowRight,
  Crown,
  Dumbbell,
  Heart,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  CreditCard,
} from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { DEFAULT_CATEGORIES } from "@/lib/default-data";
import { ProductCard } from "@/components/store/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const SPARKLES = [
  { left: "12%", top: "24%", size: "h-2 w-2", delay: "0s" },
  { left: "26%", top: "68%", size: "h-1.5 w-1.5", delay: "1.2s" },
  { left: "44%", top: "18%", size: "h-2 w-2", delay: "2.1s" },
  { left: "58%", top: "78%", size: "h-1.5 w-1.5", delay: "0.8s" },
  { left: "78%", top: "22%", size: "h-2.5 w-2.5", delay: "1.7s" },
  { left: "89%", top: "62%", size: "h-2 w-2", delay: "2.8s" },
];

export function HomeView() {
  const { config, products } = useStore();
  const { home, shipping, testimonials } = config;

  const activeProducts = products.filter((p) => p.ativo !== false);
  const featuredProducts = activeProducts
    .filter((p) => p.destaque)
    .slice(0, 8);
  const displayFeatured =
    featuredProducts.length > 0 ? featuredProducts : activeProducts.slice(0, 4);

  return (
    <div className="relative overflow-hidden">
      {/* =================================================================
          HERO BANNER PRINCIPAL
      ================================================================== */}
      <section className="relative flex min-h-[calc(100vh-112px)] max-h-[860px] items-center overflow-hidden bg-black">
        {/* Imagem de fundo */}
        <div className="absolute inset-0">
          <img
            src={home.heroImage}
            alt="Emilly Fitness — Vista sua força!"
            className="h-full w-full object-cover object-[72%_20%] sm:object-[68%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/82 to-black/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/35" />
        </div>

        {/* Halo rosa dourado + partículas suaves */}
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-[var(--brand-primary)]/18 blur-[120px] animate-pulse-halo"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-8 bottom-12 h-80 w-80 rounded-full bg-[var(--brand-accent)]/16 blur-[110px] animate-pulse-halo"
        />
        {SPARKLES.map((s, idx) => (
          <span
            key={idx}
            aria-hidden
            className={`pointer-events-none absolute rounded-full bg-[var(--brand-primary)] shadow-[0_0_16px_4px_rgba(248,200,220,0.65)] animate-float-sparkle ${s.size}`}
            style={{ left: s.left, top: s.top, animationDelay: s.delay }}
          />
        ))}

        {/* Conteúdo */}
        <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="max-w-2xl space-y-6 lg:col-span-7 animate-fade-up">
              <Badge variant="default" className="py-1.5 px-4 backdrop-blur-md">
                <Crown className="h-3.5 w-3.5" />
                {home.heroBadge}
              </Badge>

              <div className="space-y-3">
                <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                  <span className="text-rose-metallic">{home.heroTitle}</span>
                </h1>
                <p className="flex items-center gap-2.5 text-2xl font-light tracking-wide text-white sm:text-3xl">
                  <span>{home.heroSlogan}</span>
                  <Heart className="h-6 w-6 fill-[var(--brand-primary)] text-[var(--brand-primary)] drop-shadow-[0_0_10px_rgba(248,200,220,0.8)]" />
                </p>
              </div>

              <p className="max-w-xl text-base leading-relaxed text-[#E3D4DA] sm:text-lg">
                {home.heroSubtitle}
              </p>

              <div className="flex flex-col gap-3.5 pt-2 sm:flex-row sm:items-center">
                <Button asChild size="xl">
                  <Link href="/produtos">
                    {home.heroPrimaryCta}
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="xl">
                  <Link href="/#destaques">
                    <Sparkles className="h-5 w-5 text-[var(--brand-primary)]" />
                    {home.heroSecondaryCta}
                  </Link>
                </Button>
              </div>

              {/* Selos rápidos */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-xs text-[#D5C5CB] sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Dumbbell className="h-4 w-4 text-[var(--brand-primary)]" />
                  Alta compressão zero transparência
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" />
                  Brilho rosa dourado exclusivo
                </span>
              </div>
            </div>

            {/* Selo visual da logo oficial no desktop */}
            <div className="hidden justify-end lg:col-span-5 lg:flex">
              <div className="relative flex flex-col items-center">
                <div className="absolute inset-0 rounded-full bg-[var(--brand-primary)]/25 blur-3xl animate-pulse-halo" />
                <div className="relative h-64 w-64 overflow-hidden rounded-full border-2 border-[var(--brand-primary)]/55 bg-black p-2 shadow-[0_0_60px_-10px_rgba(248,200,220,0.55)]">
                  <img
                    src="/images/logo-emilly-fitness.jpg"
                    alt="Emblema oficial Emilly Fitness"
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          FAIXA DE BENEFÍCIOS
      ================================================================== */}
      <section className="relative border-y border-[rgba(226,182,194,0.16)] bg-[#0A0809]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Frete Grátis</p>
              <p className="text-xs text-[#B8A6AD]">
                Acima de R$ {shipping.freeShippingThreshold.toFixed(0)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Até {shipping.maxInstallments}x sem juros
              </p>
              <p className="text-xs text-[#B8A6AD]">
                Ou {shipping.pixDiscountPercent}% OFF no Pix
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Primeira Troca Grátis</p>
              <p className="text-xs text-[#B8A6AD]">Até 30 dias após entrega</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Compra Protegida</p>
              <p className="text-xs text-[#B8A6AD]">Envio com rastreio em 24h</p>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SEÇÃO: DESTAQUES (MAIS VENDIDOS)
      ================================================================== */}
      <section
        id="destaques"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[var(--brand-primary)]">
              <Crown className="h-3.5 w-3.5" />
              Os Mais Desejados
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Destaques <span className="text-rose-metallic">Emilly Fitness</span>
            </h2>
            <p className="max-w-xl text-sm text-[#C2B1B8] sm:text-base">
              Peças favoritas da nossa comunidade — modelagem que abraça o corpo,
              zero transparência e brilho inconfundível.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/produtos">
              Ver toda a loja
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {displayFeatured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* =================================================================
          SEÇÃO: CATEGORIAS
      ================================================================== */}
      <section
        id="categorias"
        className="relative border-y border-[rgba(226,182,194,0.14)] bg-[#070506]"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[var(--brand-primary)]">
              <Sparkles className="h-3.5 w-3.5" />
              Explore por Estilo
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Categorias <span className="text-rose-metallic">Exclusivas</span>
            </h2>
            <p className="text-sm text-[#C2B1B8] sm:text-base">
              Encontre o look ideal para musculação, corrida, funcional ou aquele
              dia de autocuidado cheio de estilo.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DEFAULT_CATEGORIES.map((category) => {
              const count = activeProducts.filter(
                (p) => p.categoria.toLowerCase() === category.name.toLowerCase()
              ).length;
              return (
                <Link
                  key={category.name}
                  href={`/produtos?categoria=${encodeURIComponent(category.name)}`}
                  className="group relative flex h-72 overflow-hidden rounded-2xl border border-[rgba(226,182,194,0.2)] bg-[#120E10] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--brand-primary)]/60 hover:shadow-rose-soft"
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
                  {category.badge && (
                    <Badge
                      variant="solid"
                      className="absolute left-4 top-4 text-[10px]"
                    >
                      {category.badge}
                    </Badge>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <h3 className="text-2xl font-bold text-white group-hover:text-[var(--brand-primary)] transition-colors">
                          {category.name}
                        </h3>
                        <p className="mt-1 text-sm text-[#D6C6CC]">
                          {category.description}
                        </p>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--brand-primary)]/40 bg-black/60 text-[var(--brand-primary)] transition-transform duration-300 group-hover:translate-x-1 group-hover:bg-[var(--brand-primary)] group-hover:text-[#090708]">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-metallic)]">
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
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Imagem editorial */}
          <div className="relative lg:col-span-5">
            <div
              aria-hidden
              className="absolute -inset-4 rounded-3xl bg-[var(--brand-primary)]/14 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-3xl border border-[var(--brand-primary)]/35 bg-[#120E10] shadow-rose-soft">
              <img
                src={home.aboutImage}
                alt="Sobre a Emilly Fitness"
                className="aspect-square w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl border border-[var(--brand-primary)]/30 bg-black/75 p-4 backdrop-blur-md">
                <Crown className="h-8 w-8 shrink-0 text-[var(--brand-primary)]" />
                <div>
                  <p className="text-sm font-bold text-white">
                    Emilly Fitness • Moda Fitness
                  </p>
                  <p className="text-xs text-[var(--brand-primary)]">
                    {home.heroSlogan}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Texto & Valores */}
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[var(--brand-primary)]">
              <Heart className="h-3.5 w-3.5 fill-[var(--brand-primary)]" />
              {home.aboutSubtitle}
            </span>
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              {home.aboutTitle}
            </h2>
            <p className="text-base leading-relaxed text-[#DDD0D5]">
              {home.aboutDescription}
            </p>
            <p className="text-sm leading-relaxed text-[#BFAEB5]">
              {home.aboutStory}
            </p>

            {/* Valores */}
            <div className="grid grid-cols-1 gap-4 pt-3 sm:grid-cols-2">
              {[
                {
                  icon: Dumbbell,
                  title: "Força & Performance",
                  desc: "Alta compressão respirável que acompanha treinos de alta intensidade.",
                },
                {
                  icon: Crown,
                  title: "Elegância Feminina",
                  desc: "Acabamento metálico em rosa dourado com brilho sutil e sofisticado.",
                },
                {
                  icon: Heart,
                  title: "Autocuidado Real",
                  desc: "Modelagem anatômica desenvolvida para abraçar e valorizar cada corpo.",
                },
                {
                  icon: Sparkles,
                  title: "Qualidade Premium",
                  desc: "Poliamida blackout UV50+ com toque gelado e zero transparência.",
                },
              ].map((val) => {
                const Icon = val.icon;
                return (
                  <div
                    key={val.title}
                    className="flex gap-3.5 rounded-2xl border border-[rgba(226,182,194,0.16)] bg-[#100C0E] p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {val.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#B8A6AD]">
                        {val.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Métricas */}
            <div className="grid grid-cols-3 gap-4 border-t border-[rgba(226,182,194,0.16)] pt-6">
              <div>
                <p className="text-2xl font-extrabold text-rose-metallic sm:text-3xl">
                  +12 mil
                </p>
                <p className="text-xs text-[#B8A6AD]">Clientes felizes</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-rose-metallic sm:text-3xl">
                  4.9 ★
                </p>
                <p className="text-xs text-[#B8A6AD]">Avaliação média</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-rose-metallic sm:text-3xl">
                  24h
                </p>
                <p className="text-xs text-[#B8A6AD]">Envio expresso</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SEÇÃO: DEPOIMENTOS DE CLIENTES
      ================================================================== */}
      <section className="relative border-y border-[rgba(226,182,194,0.14)] bg-[#080607]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[var(--brand-primary)]">
              <Star className="h-3.5 w-3.5 fill-[var(--brand-primary)]" />
              Quem Veste Ama
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Depoimentos de <span className="text-rose-metallic">Clientes</span>
            </h2>
            <p className="text-sm text-[#C2B1B8]">
              Avaliações reais de mulheres que treinam todos os dias com Emilly
              Fitness.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between rounded-2xl card-emilly p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-[var(--brand-primary)]">
                    {Array.from({ length: Math.min(5, Math.max(1, t.rating)) }).map(
                      (_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-[var(--brand-primary)]"
                        />
                      )
                    )}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#E3D5DA]">
                    &ldquo;{t.text}&rdquo;
                  </p>
                </div>

                <div className="mt-6 border-t border-[rgba(226,182,194,0.14)] pt-4">
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-[#A7939B]">{t.city}</p>
                  <p className="mt-1.5 text-[11px] font-medium text-[var(--brand-primary)]">
                    Comprou: {t.product}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          BANNER CTA FINAL
      ================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[var(--brand-primary)]/35 bg-gradient-to-br from-[#1B1216] via-[#0E0A0C] to-black px-6 py-14 text-center sm:px-12 sm:py-20 shadow-rose-soft">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-96 -translate-x-1/2 rounded-full bg-[var(--brand-primary)]/20 blur-[100px]"
          />
          <div className="relative mx-auto max-w-2xl space-y-5">
            <Crown className="mx-auto h-10 w-10 text-[var(--brand-primary)] drop-shadow-[0_0_16px_rgba(248,200,220,0.75)]" />
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {home.ctaTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#D8C7CE] sm:text-base">
              {home.ctaSubtitle}
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Button asChild size="xl">
                <Link href="/produtos">
                  Garantir Meu Look
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="xl">
                <Link href="/cadastro">Criar Minha Conta</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
