"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Crown,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/components/providers/store-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { Pedido } from "@/types";
import {
  cn,
  formatCurrency,
  formatOrderCode,
  maskCep,
  maskPhone,
} from "@/lib/utils";

type ShippingMethod = "standard" | "express";
type PaymentMethod = "Pix" | "Cartão de Crédito";

export function CartView() {
  const searchParams = useSearchParams();
  const {
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    config,
    user,
    createOrder,
  } = useStore();

  const [cep, setCep] = useState("");
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Pix");
  const [showCheckout, setShowCheckout] = useState(
    searchParams.get("checkout") === "1"
  );
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Pedido | null>(null);

  // Dados do cliente (usa o usuário logado como padrão sem precisar de useEffect)
  const [nomeInput, setNomeInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [cidadeUf, setCidadeUf] = useState("");

  const nome = nomeInput ?? user?.nome ?? "";
  const email = emailInput ?? user?.email ?? "";
  const setNome = (val: string) => setNomeInput(val);
  const setEmail = (val: string) => setEmailInput(val);

  const qualifiesFreeShipping =
    cartSubtotal >= config.shipping.freeShippingThreshold && cartSubtotal > 0;
  const shippingCost =
    cart.length === 0
      ? 0
      : shippingMethod === "express"
      ? config.shipping.expressRate
      : qualifiesFreeShipping
      ? 0
      : config.shipping.standardRate;
  const pixDiscount =
    paymentMethod === "Pix"
      ? Math.round(cartSubtotal * (config.shipping.pixDiscountPercent / 100) * 100) /
        100
      : 0;
  const finalTotal = Math.max(0, cartSubtotal + shippingCost - pixDiscount);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!nome.trim() || !email.trim() || !endereco.trim() || !cidadeUf.trim()) {
      toast.error("Preencha todos os campos obrigatórios para finalizar.");
      return;
    }

    setSubmitting(true);
    const fullAddress = `${endereco.trim()} — ${cidadeUf.trim()}${
      cep ? ` • CEP ${cep}` : ""
    }`;

    const order = await createOrder({
      cliente_nome: nome.trim(),
      cliente_email: email.trim(),
      cliente_telefone: telefone.trim(),
      endereco: fullAddress,
      forma_pagamento: paymentMethod,
      tipo_frete: shippingMethod,
      subtotal: cartSubtotal,
      frete: shippingCost,
      desconto: pixDiscount,
      total: finalTotal,
      items: cart,
    });

    setSubmitting(false);

    if (order) {
      setCompletedOrder(order);
      toast.success("Pedido realizado com sucesso!");
    }
  };

  if (completedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl card-emilly p-8 sm:p-12 space-y-6">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] shadow-rose-glow">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <Badge variant="solid" className="mx-auto">
            <Crown className="h-3.5 w-3.5" />
            Pedido Confirmado
          </Badge>
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold text-white">
              Obrigada por comprar na{" "}
              <span className="text-rose-metallic">Emilly Fitness</span>!
            </h1>
            <p className="text-sm text-[#C9B8BF]">
              Seu pedido{" "}
              <strong className="text-[var(--brand-primary)]">
                {formatOrderCode(completedOrder.id)}
              </strong>{" "}
              foi registrado com sucesso.
            </p>
          </div>

          <div className="rounded-2xl border border-[rgba(226,182,194,0.18)] bg-black/50 p-5 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-[#B8A6AD]">Cliente</span>
              <span className="font-medium text-white">
                {completedOrder.cliente_nome}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B8A6AD]">E-mail</span>
              <span className="font-medium text-white">
                {completedOrder.cliente_email}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B8A6AD]">Pagamento</span>
              <span className="font-medium text-white">
                {completedOrder.forma_pagamento}
              </span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between text-base font-bold">
              <span className="text-white">Total</span>
              <span className="text-[var(--brand-primary)]">
                {formatCurrency(completedOrder.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/produtos">Continuar Comprando</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/conta">Acompanhar Meus Pedidos</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-3xl card-emilly p-10 sm:p-14 space-y-5">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[rgba(226,182,194,0.28)] bg-[#141012]">
            <ShoppingBag className="h-9 w-9 text-[var(--brand-primary)]" />
          </div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Seu carrinho está vazio
          </h1>
          <p className="text-sm text-[#C2B1B8]">
            Que tal escolher seu próximo conjunto Emilly Fitness e treinar ainda
            mais confiante?
          </p>
          <Button asChild size="lg">
            <Link href="/produtos">
              Explorar Produtos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 space-y-2">
        <Badge variant="default">
          <ShoppingBag className="h-3.5 w-3.5" />
          Sacola de Compras
        </Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Seu <span className="text-rose-metallic">Carrinho</span>
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Lista de Itens + Form Checkout */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-4">
            {cart.map((item) => (
              <div
                key={item.key}
                className="flex flex-col gap-4 rounded-2xl card-emilly p-4 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/produtos/${item.produto_id}`}
                  className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-black"
                >
                  <img
                    src={item.imagem}
                    alt={item.nome}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col gap-2 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--brand-metallic)]">
                        {item.categoria}
                      </span>
                      <Link
                        href={`/produtos/${item.produto_id}`}
                        className="block truncate text-base font-semibold text-white hover:text-[var(--brand-primary)]"
                      >
                        {item.nome}
                      </Link>
                      <p className="text-xs text-[#B8A6AD]">
                        Tamanho: <strong className="text-white">{item.tamanho}</strong>{" "}
                        • Cor:{" "}
                        <strong className="text-white">{item.cor.name}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remover ${item.nome}`}
                      className="rounded-xl p-2 text-[#9B8890] hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-full border border-[rgba(226,182,194,0.28)] bg-black">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantidade - 1)}
                        aria-label="Diminuir"
                        className="flex h-9 w-9 items-center justify-center text-white hover:text-[var(--brand-primary)] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold">
                        {item.quantidade}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantidade >= item.estoque}
                        onClick={() => updateCartQty(item.key, item.quantidade + 1)}
                        aria-label="Aumentar"
                        className="flex h-9 w-9 items-center justify-center text-white hover:text-[var(--brand-primary)] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-[#9E8B93]">
                        {formatCurrency(item.preco)} un.
                      </p>
                      <p className="text-lg font-bold text-[var(--brand-primary)]">
                        {formatCurrency(item.preco * item.quantidade)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Formulário de Finalização */}
          {showCheckout && (
            <form
              id="checkout-form"
              onSubmit={handleCheckoutSubmit}
              className="rounded-3xl card-emilly p-6 sm:p-8 space-y-6"
            >
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white">
                  Dados para Entrega e Pagamento
                </h2>
                <p className="text-xs text-[#B8A6AD]">
                  Seu pedido será salvo diretamente no sistema Emilly Fitness.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="chk-nome">Nome completo *</Label>
                  <Input
                    id="chk-nome"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex.: Mariana Silva"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="chk-email">E-mail *</Label>
                  <Input
                    id="chk-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@email.com.br"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="chk-tel">WhatsApp</Label>
                  <Input
                    id="chk-tel"
                    value={telefone}
                    onChange={(e) => setTelefone(maskPhone(e.target.value))}
                    placeholder="(11) 99999-9999"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="chk-end">Endereço completo *</Label>
                  <Input
                    id="chk-end"
                    required
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    placeholder="Rua, número, complemento e bairro"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="chk-cidade">Cidade / Estado *</Label>
                  <Input
                    id="chk-cidade"
                    required
                    value={cidadeUf}
                    onChange={(e) => setCidadeUf(e.target.value)}
                    placeholder="São Paulo - SP"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="chk-cep">CEP</Label>
                  <Input
                    id="chk-cep"
                    value={cep}
                    onChange={(e) => setCep(maskCep(e.target.value))}
                    placeholder="00000-000"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>Forma de Pagamento</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(["Pix", "Cartão de Crédito"] as PaymentMethod[]).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={cn(
                          "flex items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                          paymentMethod === method
                            ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/12 text-white shadow-rose-glow"
                            : "border-[rgba(226,182,194,0.2)] bg-[#0E0B0D] text-[#C9B8BF]"
                        )}
                      >
                        <span className="flex items-center gap-2.5 text-sm font-semibold">
                          {method === "Pix" ? (
                            <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" />
                          ) : (
                            <CreditCard className="h-4 w-4 text-[var(--brand-primary)]" />
                          )}
                          {method}
                        </span>
                        {method === "Pix" && (
                          <Badge variant="default" className="text-[10px]">
                            -{config.shipping.pixDiscountPercent}%
                          </Badge>
                        )}
                      </button>
                    )
                  )}
                </div>
              </div>

              <Button
                type="submit"
                size="xl"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? "Confirmando pedido..." : `Confirmar Pedido • ${formatCurrency(finalTotal)}`}
              </Button>
            </form>
          )}
        </div>

        {/* Resumo do Pedido */}
        <aside className="lg:col-span-5">
          <div className="sticky top-[132px] space-y-6 rounded-3xl card-emilly p-6">
            <h2 className="text-lg font-bold text-white">Resumo do Pedido</h2>

            {/* Cálculo de Frete */}
            <div className="space-y-3 rounded-2xl border border-[rgba(226,182,194,0.16)] bg-[#0E0B0D] p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                <Truck className="h-4 w-4" />
                Opções de Frete
              </div>
              <Input
                value={cep}
                onChange={(e) => setCep(maskCep(e.target.value))}
                placeholder="Informe seu CEP (00000-000)"
                className="h-10"
              />
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShippingMethod("standard")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition-colors cursor-pointer",
                    shippingMethod === "standard"
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/12 text-white"
                      : "border-white/10 text-[#C2B1B8]"
                  )}
                >
                  <span>Padrão ({config.shipping.standardDays})</span>
                  <strong className="text-[var(--brand-primary)]">
                    {qualifiesFreeShipping
                      ? "GRÁTIS"
                      : formatCurrency(config.shipping.standardRate)}
                  </strong>
                </button>
                <button
                  type="button"
                  onClick={() => setShippingMethod("express")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition-colors cursor-pointer",
                    shippingMethod === "express"
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/12 text-white"
                      : "border-white/10 text-[#C2B1B8]"
                  )}
                >
                  <span>Expresso ({config.shipping.expressDays})</span>
                  <strong className="text-white">
                    {formatCurrency(config.shipping.expressRate)}
                  </strong>
                </button>
              </div>
            </div>

            {/* Totais */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-[#C9B8BF]">
                <span>Subtotal</span>
                <span className="font-medium text-white">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#C9B8BF]">
                <span>Frete</span>
                <span
                  className={cn(
                    "font-medium",
                    shippingCost === 0
                      ? "text-[var(--brand-primary)]"
                      : "text-white"
                  )}
                >
                  {shippingCost === 0
                    ? "Grátis"
                    : formatCurrency(shippingCost)}
                </span>
              </div>
              {pixDiscount > 0 && (
                <div className="flex justify-between text-[var(--brand-primary)]">
                  <span>
                    Desconto Pix ({config.shipping.pixDiscountPercent}%)
                  </span>
                  <span className="font-semibold">
                    -{formatCurrency(pixDiscount)}
                  </span>
                </div>
              )}
              <Separator />
              <div className="flex items-baseline justify-between">
                <span className="text-base font-bold text-white">Total</span>
                <span className="text-2xl font-extrabold text-rose-metallic">
                  {formatCurrency(finalTotal)}
                </span>
              </div>
            </div>

            {!showCheckout && (
              <Button
                size="xl"
                className="w-full"
                onClick={() => setShowCheckout(true)}
              >
                Finalizar Compra
                <ArrowRight className="h-5 w-5" />
              </Button>
            )}

            <div className="flex items-center justify-center gap-2 text-xs text-[#9E8B93]">
              <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" />
              Ambiente seguro • Emilly Fitness
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
