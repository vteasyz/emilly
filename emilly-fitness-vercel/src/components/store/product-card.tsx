"use client";

import Link from "next/link";
import { Heart, MessageCircle, ShoppingBag, Sparkles } from "lucide-react";
import type { Produto } from "@/types";
import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  calculatePixPrice,
  cn,
  formatCurrency,
  formatInstallment,
} from "@/lib/utils";

interface ProductCardProps {
  product: Produto;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { wishlist, toggleWishlist, addToCart, config } = useStore();
  const isFav = wishlist.includes(product.id);
  const hasDiscount =
    product.preco_original && product.preco_original > product.preco;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.preco_original! - product.preco) / product.preco_original!) *
          100
      )
    : 0;
  const pixPrice = calculatePixPrice(
    product.preco,
    config.shipping.pixDiscountPercent
  );

  const handleQuickAdd = () => {
    const defaultSize = product.tamanhos[0] ?? "M";
    const defaultColor = product.cores[0] ?? {
      name: "Preto Absoluto",
      hex: "#111111",
    };
    addToCart(product, defaultSize, defaultColor, 1, true);
  };

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl card-emilly",
        className
      )}
    >
      {/* Imagem */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FFF1F6]">
        <Link href={`/produtos/${product.id}`} className="block h-full w-full">
          <img
            src={product.imagens[0] ?? "/images/product-conjunto-coroa.jpg"}
            alt={product.nome}
            className={cn(
              "h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105",
              (product.imagens[0] ?? "").includes("hero-banner")
                ? "object-[72%_18%]"
                : "object-top"
            )}
          />
        </Link>

        {/* Badges superiores */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {product.destaque && (
            <Badge
              variant="solid"
              className="px-2 py-0.5 text-[9px] shadow-rose-glow sm:px-3 sm:py-1 sm:text-[10px]"
            >
              <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              Destaque
            </Badge>
          )}
          {hasDiscount && (
            <Badge
              variant="default"
              className="bg-white/95 px-2 py-0.5 text-[9px] backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-[10px]"
            >
              -{discountPct}%
            </Badge>
          )}
          {product.estoque <= 0 && (
            <Badge variant="destructive" className="px-2 py-0.5 text-[9px] sm:text-[10px]">
              Esgotado
            </Badge>
          )}
        </div>

        {/* Favorito */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isFav ? "Remover dos favoritos" : "Favoritar produto"}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#3B2E34] shadow-sm backdrop-blur-sm transition-all hover:scale-110 hover:text-[var(--brand-accent)] sm:right-3 sm:top-3 sm:h-9 sm:w-9 cursor-pointer"
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-colors",
              isFav && "fill-[var(--brand-primary)] text-[var(--brand-primary)]"
            )}
          />
        </button>

        {/* Ação rápida no desktop */}
        {product.estoque > 0 && (
          <div className="hidden sm:block absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <Button size="sm" className="w-full h-10" onClick={handleQuickAdd}>
              <ShoppingBag className="h-4 w-4" />
              Adicionar à Sacola
            </Button>
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
            {product.categoria}
          </span>
          <div className="flex shrink-0 items-center gap-1">
            {product.cores.slice(0, 3).map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="h-2.5 w-2.5 rounded-full border border-black/20 sm:h-3 sm:w-3"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        </div>

        <Link
          href={`/produtos/${product.id}`}
          className="mt-1.5 line-clamp-2 min-h-[2.4rem] text-sm font-bold leading-snug text-[#1F171A] transition-colors hover:text-[var(--brand-accent)] sm:min-h-0 sm:line-clamp-1 sm:text-base"
        >
          {product.nome}
        </Link>

        <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
          <span className="text-base font-extrabold text-[#1F171A] sm:text-xl">
            {formatCurrency(product.preco)}
          </span>
          {hasDiscount && (
            <span className="text-[11px] text-[#9A888F] line-through sm:text-xs">
              {formatCurrency(product.preco_original!)}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-[10px] text-[#6E5D64] sm:text-[11px]">
          <strong className="text-[var(--brand-accent)]">
            {formatCurrency(pixPrice)}
          </strong>{" "}
          no Pix
          <span className="hidden sm:inline">
            {" "}• {formatInstallment(product.preco, config.shipping.maxInstallments)}
          </span>
        </p>

        <div className="mt-3 pt-2.5 border-t border-[rgba(216,117,154,0.14)] flex gap-1.5 sm:mt-4 sm:pt-3">
          <Button
            asChild
            variant="secondary"
            size="sm"
            className="flex-1 h-9 px-2 text-xs sm:h-10"
          >
            <Link href={`/produtos/${product.id}`}>Ver Detalhes</Link>
          </Button>
          {product.estoque > 0 && (
            <Button
              size="icon"
              variant="whatsapp"
              aria-label={`Pedir ${product.nome} na sacola`}
              onClick={handleQuickAdd}
              className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
            >
              <MessageCircle className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
