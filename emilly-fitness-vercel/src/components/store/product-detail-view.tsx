"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { ProductCard } from "@/components/store/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  calculatePixPrice,
  cn,
  formatCurrency,
  formatInstallment,
  maskCep,
} from "@/lib/utils";

export function ProductDetailView() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { products, config, addToCart, wishlist, toggleWishlist } = useStore();

  const product = products.find((p) => p.id === params.id);

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedSizeInput, setSelectedSizeInput] = useState<string>("");
  const [selectedColorInput, setSelectedColorInput] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [cep, setCep] = useState("");
  const [shippingQuote, setShippingQuote] = useState<null | {
    cep: string;
    standard: number;
    express: number;
    free: boolean;
  }>(null);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold text-white">Produto não encontrado</h1>
        <p className="mt-3 text-[#C2B1B8]">
          Esta peça pode ter saído de linha ou sido movida.
        </p>
        <Button asChild className="mt-6">
          <Link href="/produtos">Voltar para a Loja</Link>
        </Button>
      </div>
    );
  }

  const images =
    product.imagens.length > 0
      ? product.imagens
      : ["/images/product-conjunto-coroa.jpg"];
  const safeImgIndex = activeImgIndex < images.length ? activeImgIndex : 0;
  const selectedSize =
    selectedSizeInput && product.tamanhos.includes(selectedSizeInput)
      ? selectedSizeInput
      : (product.tamanhos[0] ?? "M");
  const selectedColorName =
    selectedColorInput &&
    product.cores.some((c) => c.name === selectedColorInput)
      ? selectedColorInput
      : (product.cores[0]?.name ?? "Preto Absoluto");
  const setSelectedSize = (sz: string) => setSelectedSizeInput(sz);
  const setSelectedColorName = (cl: string) => setSelectedColorInput(cl);
  const currentColor = product.cores.find((c) => c.name === selectedColorName) ??
    product.cores[0] ?? { name: "Preto Absoluto", hex: "#111111" };
  const isFav = wishlist.includes(product.id);
  const hasDiscount =
    product.preco_original && product.preco_original > product.preco;
  const pixPrice = calculatePixPrice(
    product.preco,
    config.shipping.pixDiscountPercent
  );

  const related = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.ativo !== false &&
        p.categoria === product.categoria
    )
    .slice(0, 4);

  const handleAddToCart = () => {
    addToCart(product, selectedSize, currentColor, qty, true);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, currentColor, qty, false);
    router.push("/carrinho?checkout=1");
  };

  const handleCepCalc = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cep.replace(/\D/g, "");
    if (digits.length < 8) return;
    const free = product.preco * qty >= config.shipping.freeShippingThreshold;
    setShippingQuote({
      cep: maskCep(digits),
      standard: free ? 0 : config.shipping.standardRate,
      express: config.shipping.expressRate,
      free,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#B8A6AD]">
        <Link href="/" className="hover:text-[var(--brand-primary)]">
          Início
        </Link>
        <span>/</span>
        <Link href="/produtos" className="hover:text-[var(--brand-primary)]">
          Produtos
        </Link>
        <span>/</span>
        <Link
          href={`/produtos?categoria=${encodeURIComponent(product.categoria)}`}
          className="hover:text-[var(--brand-primary)]"
        >
          {product.categoria}
        </Link>
        <span>/</span>
        <span className="text-white font-medium truncate">{product.nome}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Galeria de Fotos */}
        <div className="space-y-4 lg:col-span-6">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl border border-[rgba(226,182,194,0.22)] bg-[#100C0E] shadow-rose-soft">
            <img
              src={images[safeImgIndex] ?? images[0]}
              alt={`${product.nome} - foto ${safeImgIndex + 1}`}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />

            {hasDiscount && (
              <Badge variant="solid" className="absolute left-4 top-4 shadow-rose-glow">
                Oferta Especial
              </Badge>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Foto anterior"
                  onClick={() =>
                    setActiveImgIndex(
                      (i) => (i - 1 + images.length) % images.length
                    )
                  }
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white backdrop-blur-md transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Próxima foto"
                  onClick={() =>
                    setActiveImgIndex((i) => (i + 1) % images.length)
                  }
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white backdrop-blur-md transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImgIndex(idx)}
                  className={cn(
                    "aspect-[3/4] overflow-hidden rounded-xl border-2 transition-all cursor-pointer",
                    idx === safeImgIndex
                      ? "border-[var(--brand-primary)] shadow-rose-glow"
                      : "border-transparent opacity-65 hover:opacity-100"
                  )}
                >
                  <img
                    src={img}
                    alt={`${product.nome} miniatura ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações & Compra */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="default">{product.categoria}</Badge>
              <div className="flex items-center gap-1.5 text-xs text-[var(--brand-primary)]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-[var(--brand-primary)]"
                  />
                ))}
                <span className="ml-1 text-[#C2B1B8]">(4.9)</span>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {product.nome}
            </h1>

            <div className="flex items-center gap-2 text-xs">
              {product.estoque > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3 py-1 font-semibold text-emerald-300">
                  <Check className="h-3.5 w-3.5" />
                  {product.estoque <= 5
                    ? `Últimas ${product.estoque} unidades em estoque!`
                    : "Disponível em estoque"}
                </span>
              ) : (
                <Badge variant="destructive">Temporariamente esgotado</Badge>
              )}
            </div>
          </div>

          {/* Preço */}
          <div className="rounded-2xl border border-[rgba(226,182,194,0.2)] bg-[#100C0E] p-5 space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-extrabold text-rose-metallic">
                {formatCurrency(product.preco)}
              </span>
              {hasDiscount && (
                <span className="text-base text-[#8E7B83] line-through">
                  {formatCurrency(product.preco_original!)}
                </span>
              )}
            </div>
            <p className="flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)]">
              <Sparkles className="h-4 w-4" />
              {formatCurrency(pixPrice)} no Pix ({config.shipping.pixDiscountPercent}% de desconto)
            </p>
            <p className="flex items-center gap-1.5 text-xs text-[#C2B1B8]">
              <CreditCard className="h-3.5 w-3.5" />
              ou {formatInstallment(product.preco, config.shipping.maxInstallments)}
            </p>
          </div>

          {/* Descrição completa */}
          <p className="text-sm leading-relaxed text-[#DDD0D5] sm:text-base">
            {product.descricao}
          </p>

          {/* Seletor de Cor */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DECED4]">
              Cor:{" "}
              <span className="text-[var(--brand-primary)]">
                {currentColor.name}
              </span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.cores.map((color) => {
                const active = color.name === currentColor.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorName(color.name)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer",
                      active
                        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/15 text-white shadow-rose-glow"
                        : "border-[rgba(226,182,194,0.22)] bg-[#0E0B0D] text-[#C9B8BF] hover:border-[var(--brand-primary)]/60"
                    )}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-white/40"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seletor de Tamanho + Guia */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DECED4]">
                Tamanho:{" "}
                <span className="text-[var(--brand-primary)]">
                  {selectedSize}
                </span>
              </p>

              <Dialog>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-primary)] hover:underline cursor-pointer"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    Guia de Medidas
                  </button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Guia de Medidas Emilly Fitness</DialogTitle>
                    <DialogDescription>
                      Medidas corporais aproximadas em centímetros (cm).
                    </DialogDescription>
                  </DialogHeader>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[rgba(226,182,194,0.2)] text-xs uppercase text-[var(--brand-primary)]">
                        <tr>
                          <th className="py-2.5 pr-4">Tam.</th>
                          <th className="py-2.5 pr-4">Numeração</th>
                          <th className="py-2.5 pr-4">Busto</th>
                          <th className="py-2.5 pr-4">Cintura</th>
                          <th className="py-2.5">Quadril</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-[#E5D7DC]">
                        {[
                          ["PP", "34", "78-83", "60-65", "86-91"],
                          ["P", "36-38", "84-89", "66-71", "92-97"],
                          ["M", "40-42", "90-96", "72-78", "98-104"],
                          ["G", "44", "97-103", "79-85", "105-111"],
                          ["GG", "46-48", "104-112", "86-94", "112-120"],
                        ].map((row) => (
                          <tr key={row[0]}>
                            <td className="py-2.5 pr-4 font-bold text-white">{row[0]}</td>
                            <td className="py-2.5 pr-4">{row[1]}</td>
                            <td className="py-2.5 pr-4">{row[2]}</td>
                            <td className="py-2.5 pr-4">{row[3]}</td>
                            <td className="py-2.5">{row[4]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {product.tamanhos.map((size) => {
                const active = size === selectedSize;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "h-12 min-w-[54px] rounded-xl border px-4 text-sm font-bold transition-all cursor-pointer",
                      active
                        ? "border-transparent bg-rose-gradient text-[#090708] shadow-rose-glow"
                        : "border-[rgba(226,182,194,0.25)] bg-[#0E0B0D] text-white hover:border-[var(--brand-primary)]"
                    )}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantidade + Botões */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
            <div className="inline-flex h-12 items-center justify-between rounded-full border border-[rgba(226,182,194,0.28)] bg-[#0E0B0D] px-2 sm:w-32">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10 hover:text-[var(--brand-primary)] cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold">{qty}</span>
              <button
                type="button"
                aria-label="Aumentar quantidade"
                disabled={qty >= product.estoque}
                onClick={() => setQty((q) => Math.min(product.estoque, q + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10 hover:text-[var(--brand-primary)] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="xl"
              className="flex-1"
              disabled={product.estoque <= 0}
              onClick={handleAddToCart}
            >
              <ShoppingBag className="h-5 w-5" />
              Adicionar ao Carrinho
            </Button>

            <Button
              variant="outline"
              size="icon"
              className="h-12 w-12 shrink-0"
              aria-label={isFav ? "Remover dos favoritos" : "Favoritar"}
              onClick={() => toggleWishlist(product.id)}
            >
              <Heart
                className={cn(
                  "h-5 w-5",
                  isFav && "fill-[var(--brand-primary)] text-[var(--brand-primary)]"
                )}
              />
            </Button>
          </div>

          <Button
            variant="secondary"
            size="xl"
            className="w-full"
            disabled={product.estoque <= 0}
            onClick={handleBuyNow}
          >
            <Zap className="h-5 w-5 text-[var(--brand-primary)]" />
            Comprar Agora
          </Button>

          {/* Simulador de Frete */}
          <div className="rounded-2xl border border-[rgba(226,182,194,0.18)] bg-[#0E0B0D] p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Truck className="h-4 w-4 text-[var(--brand-primary)]" />
              Calcular Frete e Prazo
            </div>
            <form onSubmit={handleCepCalc} className="flex gap-2">
              <Input
                value={cep}
                onChange={(e) => setCep(maskCep(e.target.value))}
                placeholder="Digite seu CEP (00000-000)"
                className="flex-1"
              />
              <Button type="submit" variant="outline">
                Calcular
              </Button>
            </form>
            {shippingQuote && (
              <div className="space-y-2 rounded-xl bg-black/50 p-3.5 text-xs">
                <div className="flex justify-between text-[#E5D7DC]">
                  <span>
                    Envio Padrão ({config.shipping.standardDays}) • CEP{" "}
                    {shippingQuote.cep}
                  </span>
                  <strong className="text-[var(--brand-primary)]">
                    {shippingQuote.free
                      ? "GRÁTIS"
                      : formatCurrency(shippingQuote.standard)}
                  </strong>
                </div>
                <div className="flex justify-between text-[#E5D7DC]">
                  <span>Expresso ({config.shipping.expressDays})</span>
                  <strong className="text-white">
                    {formatCurrency(shippingQuote.express)}
                  </strong>
                </div>
              </div>
            )}
          </div>

          {/* Entrega e Troca */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[rgba(226,182,194,0.14)] bg-[#100C0E] p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                <ShieldCheck className="h-4 w-4" />
                Entrega Segura
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#C2B1B8]">
                {config.store.deliveryInfo}
              </p>
            </div>
            <div className="rounded-2xl border border-[rgba(226,182,194,0.14)] bg-[#100C0E] p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                <RefreshCw className="h-4 w-4" />
                Troca Fácil
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#C2B1B8]">
                {config.store.exchangePolicy}
              </p>
            </div>
          </div>

          <Link
            href="/produtos"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#B8A6AD] hover:text-[var(--brand-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continuar explorando a loja
          </Link>
        </div>
      </div>

      {/* Produtos Relacionados */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-[rgba(226,182,194,0.16)] pt-14">
          <div className="mb-8 space-y-1">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
              Combine o Look
            </span>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Você também vai <span className="text-rose-metallic">amar</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
