"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { AVAILABLE_SIZES, STORE_CATEGORIES } from "@/lib/supabase/config";
import { cn, formatCurrency } from "@/lib/utils";

const ITEMS_PER_PAGE = 6;

type SortOption = "relevantes" | "menor-preco" | "maior-preco" | "recentes";

export function ProductsView() {
  const searchParams = useSearchParams();
  const { products } = useStore();

  const initialCategory = searchParams.get("categoria") ?? "";
  const initialQuery = searchParams.get("busca") ?? "";
  const urlSignature = `${initialCategory}__${initialQuery}`;

  const [trackedUrl, setTrackedUrl] = useState(urlSignature);
  const [search, setSearch] = useState(initialQuery);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [maxPriceOverride, setMaxPriceOverride] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("relevantes");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sincroniza busca/categoria quando os parâmetros da URL mudam
  if (trackedUrl !== urlSignature) {
    setTrackedUrl(urlSignature);
    setSelectedCategories(initialCategory ? [initialCategory] : []);
    setSearch(initialQuery);
    setPage(1);
  }

  const activeProducts = useMemo(
    () => products.filter((p) => p.ativo !== false),
    [products]
  );

  // Lista dinâmica de cores existentes no catálogo
  const catalogColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of activeProducts) {
      for (const c of p.cores) {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      }
    }
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [activeProducts]);

  const highestPrice = useMemo(() => {
    const max = activeProducts.reduce((acc, p) => Math.max(acc, p.preco), 350);
    return Math.ceil(max / 50) * 50;
  }, [activeProducts]);

  const maxPrice = maxPriceOverride ?? highestPrice;
  const setMaxPrice = (val: number) => setMaxPriceOverride(val);

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter(
      list.includes(value)
        ? list.filter((i) => i !== value)
        : [...list, value]
    );
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCategories([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setMaxPrice(highestPrice);
    setSortBy("relevantes");
    setPage(1);
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = activeProducts.filter((product) => {
      if (q) {
        const hay = `${product.nome} ${product.descricao} ${product.categoria}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.some(
          (c) => c.toLowerCase() === product.categoria.toLowerCase()
        )
      ) {
        return false;
      }
      if (product.preco > maxPrice) return false;
      if (
        selectedSizes.length > 0 &&
        !selectedSizes.some((sz) => product.tamanhos.includes(sz))
      ) {
        return false;
      }
      if (
        selectedColors.length > 0 &&
        !selectedColors.some((cl) =>
          product.cores.some((pc) => pc.name === cl)
        )
      ) {
        return false;
      }
      return true;
    });

    switch (sortBy) {
      case "menor-preco":
        return [...list].sort((a, b) => a.preco - b.preco);
      case "maior-preco":
        return [...list].sort((a, b) => b.preco - a.preco);
      case "recentes":
        return [...list].sort(
          (a, b) =>
            new Date(b.criado_em).getTime() - new Date(a.criado_em).getTime()
        );
      default:
        return [...list].sort(
          (a, b) => Number(Boolean(b.destaque)) - Number(Boolean(a.destaque))
        );
    }
  }, [
    activeProducts,
    search,
    selectedCategories,
    selectedSizes,
    selectedColors,
    maxPrice,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    selectedCategories.length > 0 ||
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    maxPrice < highestPrice;

  const filterPanel = (
    <div className="space-y-7">
      {/* Categorias */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
          Categoria
        </h3>
        <div className="mt-4 space-y-2.5">
          {STORE_CATEGORIES.map((category) => {
            const checked = selectedCategories.includes(category);
            const count = activeProducts.filter(
              (p) => p.categoria === category
            ).length;
            return (
              <label
                key={category}
                className="flex cursor-pointer items-center justify-between gap-2 text-sm text-[#DED0D5] hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() =>
                      toggleItem(
                        selectedCategories,
                        setSelectedCategories,
                        category
                      )
                    }
                  />
                  <span>{category}</span>
                </span>
                <span className="text-xs text-[#8E7B83]">({count})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Preço Máximo */}
      <div className="border-t border-[rgba(226,182,194,0.14)] pt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
            Preço Máximo
          </h3>
          <span className="text-sm font-semibold text-white">
            {formatCurrency(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={50}
          max={highestPrice}
          step={10}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          className="mt-4 w-full accent-[var(--brand-primary)] cursor-pointer"
          aria-label="Filtrar por preço máximo"
        />
        <div className="mt-2 flex justify-between text-[11px] text-[#9E8B93]">
          <span>R$ 50</span>
          <span>{formatCurrency(highestPrice)}</span>
        </div>
      </div>

      {/* Tamanhos */}
      <div className="border-t border-[rgba(226,182,194,0.14)] pt-6">
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
          Tamanho
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {AVAILABLE_SIZES.map((size) => {
            const active = selectedSizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => toggleItem(selectedSizes, setSelectedSizes, size)}
                className={cn(
                  "h-9 min-w-[44px] rounded-xl border px-3 text-xs font-semibold transition-all cursor-pointer",
                  active
                    ? "border-transparent bg-rose-gradient text-[#090708] shadow-rose-glow"
                    : "border-[rgba(226,182,194,0.25)] bg-[#0E0B0D] text-[#E5D7DC] hover:border-[var(--brand-primary)]"
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cores */}
      <div className="border-t border-[rgba(226,182,194,0.14)] pt-6">
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
          Cor
        </h3>
        <div className="mt-4 space-y-2.5">
          {catalogColors.map((color) => {
            const active = selectedColors.includes(color.name);
            return (
              <button
                key={color.name}
                type="button"
                onClick={() =>
                  toggleItem(selectedColors, setSelectedColors, color.name)
                }
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all cursor-pointer",
                  active
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/12 text-white"
                    : "border-transparent text-[#CFC0C6] hover:bg-white/5 hover:text-white"
                )}
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-full border border-white/40"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="truncate">{color.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={clearFilters}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Limpar Filtros
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Cabeçalho da página */}
      <div className="flex flex-col gap-4 border-b border-[rgba(226,182,194,0.16)] pb-8">
        <Badge variant="default" className="w-fit">
          <Sparkles className="h-3.5 w-3.5" />
          Catálogo Oficial
        </Badge>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Coleção <span className="text-rose-metallic">Emilly Fitness</span>
            </h1>
            <p className="mt-2 text-sm text-[#C2B1B8]">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1
                ? "produto encontrado"
                : "produtos encontrados"}
            </p>
          </div>

          {/* Busca + Ordenação + Filtro Mobile */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar por nome ou categoria..."
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Ordenar produtos"
                className="h-11 flex-1 rounded-xl border border-[rgba(226,182,194,0.24)] bg-[#0E0B0D] px-3.5 py-0 leading-10 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none sm:flex-none cursor-pointer"
              >
                <option value="relevantes">Relevantes</option>
                <option value="menor-preco">Menor Preço</option>
                <option value="maior-preco">Maior Preço</option>
                <option value="recentes">Mais Recentes</option>
              </select>

              <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="secondary" className="lg:hidden h-11">
                    <SlidersHorizontal className="h-4 w-4" />
                    Filtros
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                      <SlidersHorizontal className="h-4 w-4 text-[var(--brand-primary)]" />
                      Filtrar Produtos
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex-1 overflow-y-auto p-6">{filterPanel}</div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>

        {/* Chips de filtros ativos */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {selectedCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  toggleItem(selectedCategories, setSelectedCategories, cat)
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/40 bg-[var(--brand-primary)]/12 px-3 py-1 text-xs font-medium text-[var(--brand-primary)] cursor-pointer"
              >
                {cat}
                <X className="h-3 w-3" />
              </button>
            ))}
            {selectedSizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => toggleItem(selectedSizes, setSelectedSizes, sz)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/40 bg-[var(--brand-primary)]/12 px-3 py-1 text-xs font-medium text-[var(--brand-primary)] cursor-pointer"
              >
                Tam: {sz}
                <X className="h-3 w-3" />
              </button>
            ))}
            {selectedColors.map((cl) => (
              <button
                key={cl}
                type="button"
                onClick={() => toggleItem(selectedColors, setSelectedColors, cl)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/40 bg-[var(--brand-primary)]/12 px-3 py-1 text-xs font-medium text-[var(--brand-primary)] cursor-pointer"
              >
                {cl}
                <X className="h-3 w-3" />
              </button>
            ))}
            {search.trim() && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/40 bg-[var(--brand-primary)]/12 px-3 py-1 text-xs font-medium text-[var(--brand-primary)] cursor-pointer"
              >
                Busca: &ldquo;{search}&rdquo;
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Layout Principal: Sidebar + Grade */}
      <div className="mt-10 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-[132px] rounded-2xl card-emilly p-6">
            {filterPanel}
          </div>
        </aside>

        <div>
          {paginatedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl card-emilly px-6 py-20 text-center">
              <Search className="h-10 w-10 text-[var(--brand-primary)]/70" />
              <h2 className="mt-4 text-xl font-bold text-white">
                Nenhum produto encontrado
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#B8A6AD]">
                Tente ajustar os filtros de categoria, preço, tamanho ou buscar
                por outro termo.
              </p>
              <Button className="mt-6" onClick={clearFilters}>
                Ver todos os produtos
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Paginação */}
              {totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Página anterior"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <Button
                        key={num}
                        variant={num === safePage ? "default" : "outline"}
                        size="icon"
                        onClick={() => setPage(num)}
                        aria-current={num === safePage ? "page" : undefined}
                      >
                        {num}
                      </Button>
                    )
                  )}

                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Próxima página"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
