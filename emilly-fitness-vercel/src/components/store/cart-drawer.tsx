"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Sparkles, Trash2, Truck } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { calculatePixPrice, formatCurrency } from "@/lib/utils";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    config,
  } = useStore();

  const freeThreshold = config.shipping.freeShippingThreshold;
  const remaining = Math.max(0, freeThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / Math.max(1, freeThreshold)) * 100);
  const pixTotal = calculatePixPrice(cartSubtotal, config.shipping.pixDiscountPercent);

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="p-0">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[var(--brand-primary)]" />
            Seu Carrinho
            <span className="rounded-full bg-[var(--brand-primary)]/15 px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
              {cart.reduce((s, i) => s + i.quantidade, 0)}
            </span>
          </SheetTitle>
        </SheetHeader>

        {/* Barra de progresso para Frete Grátis */}
        <div className="border-b border-[rgba(226,182,194,0.14)] bg-[#120E10] px-6 py-3.5">
          <div className="flex items-center gap-2 text-xs text-[#E5D7DC]">
            <Truck className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            {remaining === 0 && cart.length > 0 ? (
              <span className="font-semibold text-[var(--brand-primary)]">
                Parabéns! Você ganhou Frete Grátis 🎉
              </span>
            ) : (
              <span>
                Faltam{" "}
                <strong className="text-[var(--brand-primary)]">
                  {formatCurrency(remaining)}
                </strong>{" "}
                para Frete Grátis
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-rose-gradient transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Lista de Itens */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-[rgba(226,182,194,0.25)] bg-[#141012]">
                <ShoppingBag className="h-8 w-8 text-[var(--brand-primary)]/80" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                Seu carrinho está vazio
              </h3>
              <p className="mt-2 max-w-xs text-sm text-[#B8A6AD]">
                Descubra looks exclusivos da Emilly Fitness e vista sua força em
                cada treino.
              </p>
              <Button asChild className="mt-6" onClick={() => setCartOpen(false)}>
                <Link href="/produtos">Explorar Coleção</Link>
              </Button>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-4 rounded-2xl border border-[rgba(226,182,194,0.16)] bg-[#120E10] p-3"
                >
                  <Link
                    href={`/produtos/${item.produto_id}`}
                    onClick={() => setCartOpen(false)}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-black"
                  >
                    <img
                      src={item.imagem}
                      alt={item.nome}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/produtos/${item.produto_id}`}
                          onClick={() => setCartOpen(false)}
                          className="block truncate text-sm font-semibold text-white hover:text-[var(--brand-primary)]"
                        >
                          {item.nome}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#B8A6AD]">
                          Tam: <span className="text-white">{item.tamanho}</span> •{" "}
                          <span className="text-white">{item.cor.name}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remover ${item.nome}`}
                        className="rounded-lg p-1.5 text-[#9B8890] transition-colors hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-[rgba(226,182,194,0.24)] bg-black">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantidade - 1)}
                          aria-label="Diminuir quantidade"
                          className="flex h-7 w-7 items-center justify-center text-[#E5D7DC] hover:text-[var(--brand-primary)] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold">
                          {item.quantidade}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantidade + 1)}
                          aria-label="Aumentar quantidade"
                          disabled={item.quantidade >= item.estoque}
                          className="flex h-7 w-7 items-center justify-center text-[#E5D7DC] hover:text-[var(--brand-primary)] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[var(--brand-primary)]">
                        {formatCurrency(item.preco * item.quantidade)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Rodapé do Carrinho */}
        {cart.length > 0 && (
          <div className="space-y-4 border-t border-[rgba(226,182,194,0.18)] bg-[#0E0B0D] px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#C9B8BF]">
                <span>Subtotal</span>
                <span className="font-semibold text-white">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--brand-primary)]">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  No Pix ({config.shipping.pixDiscountPercent}% OFF)
                </span>
                <span className="font-bold">{formatCurrency(pixTotal)}</span>
              </div>
            </div>

            <div className="grid gap-2.5">
              <Button
                asChild
                size="lg"
                className="w-full"
                onClick={() => setCartOpen(false)}
              >
                <Link href="/carrinho?checkout=1">Finalizar Compra</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full"
                onClick={() => setCartOpen(false)}
              >
                <Link href="/carrinho">Ver Carrinho e Calcular Frete</Link>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
