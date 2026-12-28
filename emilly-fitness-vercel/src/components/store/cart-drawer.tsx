"use client";

import Link from "next/link";
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  buildWhatsAppUrl,
  calculatePixPrice,
  formatCurrency,
  formatWhatsAppOrderMessage,
} from "@/lib/utils";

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

  const quickWhatsAppUrl = buildWhatsAppUrl(
    config.store.whatsapp,
    formatWhatsAppOrderMessage({
      storeName: config.store.storeName,
      subtotal: cartSubtotal,
      total: cartSubtotal,
      note: config.store.whatsappOrderNote,
      items: cart.map((i) => ({
        nome: i.nome,
        tamanho: i.tamanho,
        cor: i.cor.name,
        quantidade: i.quantidade,
        preco: i.preco,
      })),
    })
  );

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="p-0">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[var(--brand-primary)]" />
            Minha Sacola
            <span className="rounded-full bg-[#FFF0F5] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-accent)]">
              {cart.reduce((s, i) => s + i.quantidade, 0)}
            </span>
          </SheetTitle>
        </SheetHeader>

        {/* Barra de progresso para Frete Grátis */}
        <div className="border-b border-[rgba(216,117,154,0.14)] bg-[#FFF5F9] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2 text-xs text-[#4A3B41]">
            <Truck className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            {remaining === 0 && cart.length > 0 ? (
              <span className="font-bold text-emerald-700">
                Parabéns! Você ganhou Frete Grátis 🎉
              </span>
            ) : (
              <span>
                Faltam{" "}
                <strong className="text-[var(--brand-accent)]">
                  {formatCurrency(remaining)}
                </strong>{" "}
                para Frete Grátis
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F2D9E4]">
            <div
              className="h-full rounded-full bg-rose-gradient transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Lista de Itens */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-[rgba(216,117,154,0.28)] bg-[#FFF0F5]">
                <ShoppingBag className="h-8 w-8 text-[var(--brand-primary)]" />
              </div>
              <h3 className="text-lg font-bold text-[#1F171A]">
                Sua sacola está vazia
              </h3>
              <p className="mt-2 max-w-xs text-sm text-[#6E5D64]">
                Escolha seus looks favoritos e finalize rapidinho pelo nosso
                WhatsApp!
              </p>
              <Button asChild className="mt-6" onClick={() => setCartOpen(false)}>
                <Link href="/produtos">Ver Coleção</Link>
              </Button>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {cart.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-3.5 rounded-2xl border border-[rgba(216,117,154,0.2)] bg-[#FFF9FB] p-3"
                >
                  <Link
                    href={`/produtos/${item.produto_id}`}
                    onClick={() => setCartOpen(false)}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-white"
                  >
                    <img
                      src={item.imagem}
                      alt={item.nome}
                      className="h-full w-full object-cover object-top"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/produtos/${item.produto_id}`}
                          onClick={() => setCartOpen(false)}
                          className="block truncate text-sm font-bold text-[#1F171A] hover:text-[var(--brand-accent)]"
                        >
                          {item.nome}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#6E5D64]">
                          Tam: <strong className="text-[#1F171A]">{item.tamanho}</strong> •{" "}
                          <strong className="text-[#1F171A]">{item.cor.name}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remover ${item.nome}`}
                        className="rounded-lg p-1.5 text-[#9A888F] transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-[rgba(216,117,154,0.28)] bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantidade - 1)}
                          aria-label="Diminuir quantidade"
                          className="flex h-7 w-7 items-center justify-center text-[#3B2E34] hover:text-[var(--brand-accent)] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold">
                          {item.quantidade}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantidade + 1)}
                          aria-label="Aumentar quantidade"
                          disabled={item.quantidade >= item.estoque}
                          className="flex h-7 w-7 items-center justify-center text-[#3B2E34] hover:text-[var(--brand-accent)] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-[var(--brand-accent)]">
                        {formatCurrency(item.preco * item.quantidade)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Rodapé da Sacola */}
        {cart.length > 0 && (
          <div className="space-y-3.5 border-t border-[rgba(216,117,154,0.18)] bg-[#FFF9FB] px-5 py-4 sm:px-6 sm:py-5">
            <div className="space-y-1 text-sm">
              <div className="flex items-center justify-between text-[#5A474F]">
                <span>Subtotal</span>
                <span className="font-bold text-[#1F171A]">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--brand-accent)]">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Sparkles className="h-3.5 w-3.5" />
                  No Pix ({config.shipping.pixDiscountPercent}% OFF)
                </span>
                <span className="font-bold">{formatCurrency(pixTotal)}</span>
              </div>
            </div>

            <div className="grid gap-2">
              <Button
                asChild
                variant="whatsapp"
                size="lg"
                className="w-full"
                onClick={() => setCartOpen(false)}
              >
                <a href={quickWhatsAppUrl} target="_blank" rel="noreferrer">
                  <MessageCircle className="h-5 w-5" />
                  Pedir Direto no WhatsApp
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full"
                onClick={() => setCartOpen(false)}
              >
                <Link href="/carrinho">Aplicar Cupom / Enviar Dados</Link>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
