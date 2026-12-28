"use client";

import Link from "next/link";
import { Eye, Heart, ShoppingBag, Sparkles } from "lucide-react";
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
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#120E10]">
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15 opacity-80 transition-opacity group-hover:opacity-95" />
        </Link>

        {/* Badges superiores */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {product.destaque && (
            <Badge variant="solid" className="shadow-rose-glow text-[10px]">
              <Sparkles className="h-3 w-3" />
              Destaque
            </Badge>
          )}
          {hasDiscount && (
            <Badge variant="default" className="backdrop-blur-md text-[10px]">
              -{discountPct}%
            </Badge>
          )}
          {product.estoque <= 0 && (
            <Badge variant="destructive" className="text-[10px]">
              Esgotado
            </Badge>
          )}
        </div>

        {/* Favorito */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isFav ? "Remover dos favoritos" : "Favoritar produto"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition-all hover:scale-110 hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] cursor-pointer"
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-colors",
              isFav && "fill-[var(--brand-primary)] text-[var(--brand-primary)]"
            )}
          />
        </button>

        {/* Ação rápida flutuante no hover */}
        {product.estoque > 0 && (
          <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <Button
              size="sm"
              className="w-full h-10"
              onClick={handleQuickAdd}
            >
              <ShoppingBag className="h-4 w-4" />
              Adicionar Rápido
            </Button>
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--brand-metallic)]">
            {product.categoria}
          </span>
          {/* Swatches de cores */}
          <div className="flex items-center gap-1.5">
            {product.cores.slice(0, 3).map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="h-3 w-3 rounded-full border border-white/30"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        </div>

        <Link
          href={`/produtos/${product.id}`}
          className="mt-2 line-clamp-1 text-base font-semibold text-white transition-colors hover:text-[var(--brand-primary)]"
        >
          {product.nome}
        </Link>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-[var(--brand-primary)]">
            {formatCurrency(product.preco)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-[#8E7B83] line-through">
              {formatCurrency(product.preco_original!)}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-[11px] text-[#B8A6AD]">
          {formatCurrency(pixPrice)} no Pix •{" "}
          {formatInstallment(product.preco, config.shipping.maxInstallments)}
        </p>

        <div className="mt-4 pt-3 border-t border-[rgba(226,182,194,0.12)]">
          <Button asChild variant="outline" size="sm" className="w-full h-10">
            <Link href={`/produtos/${product.id}`}>
              <Eye className="h-4 w-4" />
              Ver Detalhes
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
