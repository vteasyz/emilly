"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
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
  buildWhatsAppUrl,
  calculatePixPrice,
  cn,
  formatCurrency,
  formatInstallment,
  formatWhatsAppOrderMessage,
  maskCep,
} from "@/lib/utils";

export function ProductDetailView() {
  const params = useParams<{ id: string }>();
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
        <h1 className="text-3xl font-bold text-[#1F171A]">Produto não encontrado</h1>
        <p className="mt-3 text-[#6E5D64]">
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
  const currentColor = product.cores.find((c) => c.name === selectedColorName) ??
    product.cores[0] ?? { name: "Preto Absoluto", hex: "#111111" };
  const isFav = wishlist.includes(product.id);
  const hasDiscount =
    product.preco_original && product.preco_original > product.preco;
  const pixPrice = calculatePixPrice(
    product.preco,
    config.shipping.pixDiscountPercent
  );

  const directWaUrl = buildWhatsAppUrl(
    config.store.whatsapp,
    formatWhatsAppOrderMessage({
      storeName: config.store.storeName,
      subtotal: product.preco * qty,
      total: product.preco * qty,
      note: config.store.whatsappOrderNote,
      items: [
        {
          nome: product.nome,
          tamanho: selectedSize,
          cor: currentColor.name,
          quantidade: qty,
          preco: product.preco,
        },
      ],
    })
  );

  const related = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.ativo !== false &&
        p.categoria === product.categoria
    )
    .slice(0, 4);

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
    <div className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 sm:py-10 lg:px-8 lg:pb-12">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#6E5D64]">
        <Link href="/" className="hover:text-[var(--brand-accent)]">Início</Link>
        <span>/</span>
        <Link href="/produtos" className="hover:text-[var(--brand-accent)]">Produtos</Link>
        <span>/</span>
        <span className="truncate font-semibold text-[#1F171A]">{product.nome}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Galeria */}
        <div className="space-y-3 lg:col-span-6">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl border border-[rgba(216,117,154,0.2)] bg-[#FFF0F5] shadow-rose-soft">
            <img
              src={images[safeImgIndex] ?? images[0]}
              alt={`${product.nome} - foto ${safeImgIndex + 1}`}
              className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-105"
            />
            {hasDiscount && (
              <Badge variant="solid" className="absolute left-3.5 top-3.5 shadow-rose-glow">
                Oferta Especial
              </Badge>
            )}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Foto anterior"
                  onClick={() =>
                    setActiveImgIndex((i) => (i - 1 + images.length) % images.length)
                  }
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1F171A] shadow-md hover:text-[var(--brand-accent)] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Próxima foto"
                  onClick={() => setActiveImgIndex((i) => (i + 1) % images.length)}
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1F171A] shadow-md hover:text-[var(--brand-accent)] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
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
                    className="h-full w-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações & Compra */}
        <div className="space-y-5 lg:col-span-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="default">{product.categoria}</Badge>
              <div className="flex items-center gap-1 text-xs">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-[var(--brand-primary)] text-[var(--brand-primary)]"
                  />
                ))}
                <span className="ml-1 font-medium text-[#6E5D64]">(4.9)</span>
              </div>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-4xl">
              {product.nome}
            </h1>

            {product.estoque > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                {product.estoque <= 5
                  ? `Últimas ${product.estoque} unidades!`
                  : "Pronta entrega"}
              </span>
            ) : (
              <Badge variant="destructive">Temporariamente esgotado</Badge>
            )}
          </div>

          {/* Preço */}
          <div className="rounded-2xl border border-[rgba(216,117,154,0.22)] bg-white p-4 sm:p-5 space-y-1.5 shadow-sm">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-extrabold text-[#1F171A] sm:text-4xl">
                {formatCurrency(product.preco)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-[#9A888F] line-through sm:text-base">
                  {formatCurrency(product.preco_original!)}
                </span>
              )}
            </div>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-accent)]">
              <Sparkles className="h-4 w-4" />
              {formatCurrency(pixPrice)} no Pix ({config.shipping.pixDiscountPercent}% OFF)
            </p>
            <p className="flex items-center gap-1.5 text-xs text-[#6E5D64]">
              <CreditCard className="h-3.5 w-3.5" />
              ou {formatInstallment(product.preco, config.shipping.maxInstallments)}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[#4A3B41] sm:text-base">
            {product.descricao}
          </p>

          {/* Cor */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5A474F]">
              Cor: <span className="text-[var(--brand-accent)]">{currentColor.name}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.cores.map((color) => {
                const active = color.name === currentColor.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorInput(color.name)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                      active
                        ? "border-[var(--brand-primary)] bg-[#FFF0F5] text-[#1F171A] shadow-sm"
                        : "border-[rgba(216,117,154,0.22)] bg-white text-[#5A474F] hover:border-[var(--brand-primary)]"
                    )}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/20"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tamanho */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5A474F]">
                Tamanho: <span className="text-[var(--brand-accent)]">{selectedSize}</span>
              </p>

              <Dialog>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-accent)] hover:underline cursor-pointer"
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
                      <thead className="border-b border-[rgba(216,117,154,0.2)] text-xs uppercase text-[var(--brand-accent)]">
                        <tr>
                          <th className="py-2.5 pr-4">Tam.</th>
                          <th className="py-2.5 pr-4">Numeração</th>
                          <th className="py-2.5 pr-4">Busto</th>
                          <th className="py-2.5 pr-4">Cintura</th>
                          <th className="py-2.5">Quadril</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(216,117,154,0.12)] text-[#3B2E34]">
                        {[
                          ["PP", "34", "78-83", "60-65", "86-91"],
                          ["P", "36-38", "84-89", "66-71", "92-97"],
                          ["M", "40-42", "90-96", "72-78", "98-104"],
                          ["G", "44", "97-103", "79-85", "105-111"],
                          ["GG", "46-48", "104-112", "86-94", "112-120"],
                        ].map((row) => (
                          <tr key={row[0]}>
                            <td className="py-2.5 pr-4 font-bold text-[#1F171A]">{row[0]}</td>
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

            <div className="flex flex-wrap gap-2">
              {product.tamanhos.map((size) => {
                const active = size === selectedSize;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSizeInput(size)}
                    className={cn(
                      "h-11 min-w-[52px] rounded-xl border px-4 text-sm font-bold transition-all cursor-pointer",
                      active
                        ? "border-transparent bg-rose-gradient text-white shadow-rose-glow"
                        : "border-[rgba(216,117,154,0.28)] bg-white text-[#1F171A] hover:border-[var(--brand-primary)]"
                    )}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Botões principais */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex h-12 items-center justify-between rounded-full border border-[rgba(216,117,154,0.28)] bg-white px-2 sm:w-32">
                <button
                  type="button"
                  aria-label="Diminuir quantidade"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#1F171A] hover:bg-[#FFF0F5] cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  aria-label="Aumentar quantidade"
                  disabled={qty >= product.estoque}
                  onClick={() => setQty((q) => Math.min(product.estoque, q + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#1F171A] hover:bg-[#FFF0F5] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                asChild
                variant="whatsapp"
                size="xl"
                className="flex-1"
                disabled={product.estoque <= 0}
              >
                <a href={directWaUrl} target="_blank" rel="noreferrer">
                  <MessageCircle className="h-5 w-5" />
                  Comprar no WhatsApp
                </a>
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
              size="lg"
              variant="secondary"
              className="w-full"
              disabled={product.estoque <= 0}
              onClick={() => addToCart(product, selectedSize, currentColor, qty, true)}
            >
              <ShoppingBag className="h-5 w-5" />
              Adicionar à Sacola (para pedir várias peças)
            </Button>
          </div>

          {/* Simulador de Frete */}
          <div className="rounded-2xl border border-[rgba(216,117,154,0.18)] bg-white p-4 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1F171A]">
              <Truck className="h-4 w-4 text-[var(--brand-primary)]" />
              Estimar Frete e Prazo
            </div>
            <form onSubmit={handleCepCalc} className="flex gap-2">
              <Input
                value={cep}
                onChange={(e) => setCep(maskCep(e.target.value))}
                placeholder="Digite seu CEP (00000-000)"
                className="flex-1"
              />
              <Button type="submit" variant="outline">Calcular</Button>
            </form>
            {shippingQuote && (
              <div className="space-y-1.5 rounded-xl bg-[#FFF5F9] p-3 text-xs">
                <div className="flex justify-between text-[#3B2E34]">
                  <span>Padrão ({config.shipping.standardDays}) • CEP {shippingQuote.cep}</span>
                  <strong className={shippingQuote.free ? "text-emerald-700" : "text-[#1F171A]"}>
                    {shippingQuote.free ? "GRÁTIS" : formatCurrency(shippingQuote.standard)}
                  </strong>
                </div>
                <div className="flex justify-between text-[#3B2E34]">
                  <span>Expresso ({config.shipping.expressDays})</span>
                  <strong>{formatCurrency(shippingQuote.express)}</strong>
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[rgba(216,117,154,0.16)] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-accent)]">
                <ShieldCheck className="h-4 w-4" />
                Entrega Segura
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A474F]">
                {config.store.deliveryInfo}
              </p>
            </div>
            <div className="rounded-2xl border border-[rgba(216,117,154,0.16)] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-accent)]">
                <RefreshCw className="h-4 w-4" />
                Troca Fácil
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A474F]">
                {config.store.exchangePolicy}
              </p>
            </div>
          </div>

          <Link
            href="/produtos"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#6E5D64] hover:text-[var(--brand-accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao catálogo
          </Link>
        </div>
      </div>

      {/* Barra fixa inferior de compra no celular */}
      {product.estoque > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center gap-3 border-t border-[rgba(216,117,154,0.22)] bg-white/96 px-4 py-3 backdrop-blur-md shadow-[0_-8px_24px_-12px_rgba(31,23,26,0.15)] lg:hidden">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold text-[#6E5D64]">
              Tam {selectedSize} • {currentColor.name}
            </p>
            <p className="text-base font-extrabold text-[#1F171A]">
              {formatCurrency(product.preco * qty)}
            </p>
          </div>
          <Button asChild variant="whatsapp" size="lg" className="flex-1">
            <a href={directWaUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="h-5 w-5" />
              Pedir no WhatsApp
            </a>
          </Button>
        </div>
      )}

      {related.length > 0 && (
        <section className="mt-16 border-t border-[rgba(216,117,154,0.16)] pt-12">
          <h2 className="mb-6 text-2xl font-extrabold text-[#1F171A] sm:text-3xl">
            Combine o <span className="text-rose-metallic">Look</span>
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
