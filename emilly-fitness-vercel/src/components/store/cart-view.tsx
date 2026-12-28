"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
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
  buildWhatsAppUrl,
  cn,
  formatCurrency,
  formatOrderCode,
  formatWhatsAppOrderMessage,
  maskCep,
  maskPhone,
} from "@/lib/utils";

type ShippingMethod = "standard" | "express";
type PaymentMethod = "Pix" | "Cartão de Crédito" | "Combinar no WhatsApp";

export function CartView() {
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
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<{
    order: Pedido;
    whatsappUrl: string;
  } | null>(null);

  const [nomeInput, setNomeInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [cidadeUf, setCidadeUf] = useState("");

  const nome = nomeInput ?? user?.nome ?? "";
  const email = emailInput ?? user?.email ?? "";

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
  const shippingLabel =
    shippingMethod === "express"
      ? `Expresso (${config.shipping.expressDays})`
      : `Padrão (${config.shipping.standardDays})`;

  const pixDiscount =
    paymentMethod === "Pix"
      ? Math.round(cartSubtotal * (config.shipping.pixDiscountPercent / 100) * 100) / 100
      : 0;
  const couponDiscount = appliedCoupon
    ? Math.round(cartSubtotal * (appliedCoupon.percent / 100) * 100) / 100
    : 0;
  const totalDiscount = pixDiscount + couponDiscount;
  const finalTotal = Math.max(0, cartSubtotal + shippingCost - totalDiscount);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const found = config.coupons.find(
      (c) => c.active && c.code.toUpperCase() === code
    );
    if (!found) {
      toast.error("Cupom inválido ou inativo.");
      return;
    }
    setAppliedCoupon({ code: found.code.toUpperCase(), percent: found.percent });
    toast.success(`Cupom ${found.code.toUpperCase()} aplicado (-${found.percent}%)!`);
  };

  const handleFinishOnWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const cleanName = nome.trim() || "Cliente WhatsApp";
    const cleanEmail = email.trim() || "whatsapp@emillyfitness.com.br";
    const fullAddress =
      endereco.trim() || cidadeUf.trim()
        ? `${endereco.trim()}${cidadeUf.trim() ? ` — ${cidadeUf.trim()}` : ""}`
        : "A combinar pelo WhatsApp";

    const itemsSnapshot = cart.map((i) => ({
      nome: i.nome,
      tamanho: i.tamanho,
      cor: i.cor.name,
      quantidade: i.quantidade,
      preco: i.preco,
    }));

    setSubmitting(true);

    // Registra o pedido no Supabase para acompanhamento no /admin/pedidos
    const order = await createOrder({
      cliente_nome: cleanName,
      cliente_email: cleanEmail,
      cliente_telefone: telefone.trim(),
      endereco: `${fullAddress}${cep ? ` • CEP ${cep}` : ""}`,
      forma_pagamento: paymentMethod,
      tipo_frete: shippingMethod,
      subtotal: cartSubtotal,
      frete: shippingCost,
      desconto: totalDiscount,
      total: finalTotal,
      items: cart,
    });

    setSubmitting(false);

    const waMessage = formatWhatsAppOrderMessage({
      storeName: config.store.storeName,
      orderCode: order ? formatOrderCode(order.id) : undefined,
      customerName: cleanName,
      customerPhone: telefone.trim() || undefined,
      address: fullAddress,
      cep: cep || undefined,
      paymentMethod,
      shippingLabel,
      shippingCost,
      discount: totalDiscount,
      couponCode: appliedCoupon?.code,
      subtotal: cartSubtotal,
      total: finalTotal,
      note: config.store.whatsappOrderNote,
      items: itemsSnapshot,
    });
    const whatsappUrl = buildWhatsAppUrl(config.store.whatsapp, waMessage);

    if (order) {
      setCompletedOrder({ order, whatsappUrl });
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      toast.success("Pedido enviado para o WhatsApp da Emilly Fitness!");
    } else {
      // Mesmo se houver erro no registro do banco, não perde a venda no WhatsApp!
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  if (completedOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="rounded-3xl card-emilly p-7 sm:p-10 space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <Badge variant="success" className="mx-auto">
            Pedido Registrado
          </Badge>
          <h1 className="text-2xl font-extrabold text-[#1F171A] sm:text-3xl">
            Quase pronto! Finalize no{" "}
            <span className="text-emerald-600">WhatsApp</span>
          </h1>
          <p className="text-sm text-[#5A474F]">
            Seu pedido{" "}
            <strong className="text-[var(--brand-accent)]">
              {formatOrderCode(completedOrder.order.id)}
            </strong>{" "}
            foi salvo para nossa equipe. Se o WhatsApp não abriu automaticamente,
            clique no botão abaixo:
          </p>

          <Button asChild variant="whatsapp" size="xl" className="w-full">
            <a
              href={completedOrder.whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle className="h-5 w-5" />
              Abrir Conversa no WhatsApp
            </a>
          </Button>

          <Button asChild variant="outline" className="w-full">
            <Link href="/produtos">Continuar Explorando a Loja</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl card-emilly p-10 space-y-4">
          <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-[#FFF0F5]">
            <ShoppingBag className="h-8 w-8 text-[var(--brand-primary)]" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1F171A]">
            Sua sacola está vazia
          </h1>
          <p className="text-sm text-[#6E5D64]">
            Escolha seus looks favoritos e envie o pedido prontinho pelo nosso
            WhatsApp!
          </p>
          <Button asChild size="lg">
            <Link href="/produtos">
              Ver Coleção
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-6 space-y-1.5">
        <Badge variant="default">
          <MessageCircle className="h-3.5 w-3.5" />
          Pedido Rápido via WhatsApp
        </Badge>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-4xl">
          Finalizar <span className="text-rose-metallic">Pedido</span>
        </h1>
      </div>

      <form
        onSubmit={handleFinishOnWhatsApp}
        className="grid gap-6 lg:grid-cols-12 lg:gap-8"
      >
        <div className="space-y-5 lg:col-span-7">
          {/* Lista de Produtos */}
          <div className="space-y-3">
            {cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-3.5 rounded-2xl card-emilly p-3.5 sm:p-4"
              >
                <Link
                  href={`/produtos/${item.produto_id}`}
                  className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FFF0F5] sm:h-28 sm:w-24"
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
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--brand-accent)]">
                        {item.categoria}
                      </span>
                      <Link
                        href={`/produtos/${item.produto_id}`}
                        className="block truncate text-sm font-bold text-[#1F171A] hover:text-[var(--brand-accent)] sm:text-base"
                      >
                        {item.nome}
                      </Link>
                      <p className="text-xs text-[#6E5D64]">
                        Tam: <strong className="text-[#1F171A]">{item.tamanho}</strong> •{" "}
                        <strong className="text-[#1F171A]">{item.cor.name}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remover ${item.nome}`}
                      className="rounded-lg p-1.5 text-[#9A888F] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-full border border-[rgba(216,117,154,0.28)] bg-[#FFF9FB]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantidade - 1)}
                        aria-label="Diminuir"
                        className="flex h-8 w-8 items-center justify-center text-[#1F171A] hover:text-[var(--brand-accent)] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold">
                        {item.quantidade}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantidade >= item.estoque}
                        onClick={() => updateCartQty(item.key, item.quantidade + 1)}
                        aria-label="Aumentar"
                        className="flex h-8 w-8 items-center justify-center text-[#1F171A] hover:text-[var(--brand-accent)] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-base font-extrabold text-[var(--brand-accent)]">
                      {formatCurrency(item.preco * item.quantidade)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dados para envio no WhatsApp */}
          <div className="rounded-2xl card-emilly p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#1F171A]">
                Seus Dados para Atendimento
              </h2>
              <p className="text-xs text-[#6E5D64]">
                Essas informações já vão prontas na mensagem do WhatsApp.
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="chk-nome">Seu nome *</Label>
                <Input
                  id="chk-nome"
                  required
                  value={nome}
                  onChange={(e) => setNomeInput(e.target.value)}
                  placeholder="Ex.: Mariana Silva"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="chk-tel">Seu WhatsApp *</Label>
                <Input
                  id="chk-tel"
                  required
                  value={telefone}
                  onChange={(e) => setTelefone(maskPhone(e.target.value))}
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="chk-email">E-mail (opcional)</Label>
                <Input
                  id="chk-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="voce@email.com.br"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="chk-end">Endereço (ou deixe para combinar)</Label>
                <Input
                  id="chk-end"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua, número, complemento e bairro"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="chk-cidade">Cidade / Estado</Label>
                <Input
                  id="chk-cidade"
                  value={cidadeUf}
                  onChange={(e) => setCidadeUf(e.target.value)}
                  placeholder="São Paulo - SP"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="chk-cep">CEP</Label>
                <Input
                  id="chk-cep"
                  value={cep}
                  onChange={(e) => setCep(maskCep(e.target.value))}
                  placeholder="00000-000"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <Label>Como prefere pagar?</Label>
              <div className="grid gap-2 sm:grid-cols-3">
                {(["Pix", "Cartão de Crédito", "Combinar no WhatsApp"] as PaymentMethod[]).map(
                  (method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={cn(
                        "rounded-xl border px-3 py-3 text-xs font-bold transition-all cursor-pointer",
                        paymentMethod === method
                          ? "border-[var(--brand-primary)] bg-[#FFF0F5] text-[var(--brand-accent)] shadow-sm"
                          : "border-[rgba(216,117,154,0.2)] bg-white text-[#5A474F]"
                      )}
                    >
                      {method}
                      {method === "Pix" && (
                        <span className="block text-[10px] font-semibold text-emerald-700">
                          -{config.shipping.pixDiscountPercent}% OFF
                        </span>
                      )}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Resumo */}
        <aside className="lg:col-span-5">
          <div className="sticky top-[130px] space-y-5 rounded-3xl card-emilly p-5 sm:p-6">
            <h2 className="text-lg font-bold text-[#1F171A]">Resumo do Pedido</h2>

            {/* Cupom */}
            <div className="space-y-2">
              <Label htmlFor="coupon-input" className="inline-flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                Cupom de Desconto
              </Label>
              <div className="flex gap-2">
                <Input
                  id="coupon-input"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Ex.: FORCA10"
                />
                <Button type="button" variant="outline" onClick={handleApplyCoupon}>
                  Aplicar
                </Button>
              </div>
              {appliedCoupon && (
                <p className="text-xs font-semibold text-emerald-700">
                  Cupom {appliedCoupon.code} ativo (-{appliedCoupon.percent}%)!
                </p>
              )}
            </div>

            {/* Frete */}
            <div className="space-y-2 rounded-2xl border border-[rgba(216,117,154,0.16)] bg-[#FFF9FB] p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-accent)]">
                <Truck className="h-4 w-4" />
                Opção de Entrega
              </div>
              <button
                type="button"
                onClick={() => setShippingMethod("standard")}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition-colors cursor-pointer",
                  shippingMethod === "standard"
                    ? "border-[var(--brand-primary)] bg-white text-[#1F171A] font-semibold"
                    : "border-transparent text-[#5A474F]"
                )}
              >
                <span>Padrão ({config.shipping.standardDays})</span>
                <strong className={qualifiesFreeShipping ? "text-emerald-700" : "text-[#1F171A]"}>
                  {qualifiesFreeShipping
                    ? "GRÁTIS"
                    : formatCurrency(config.shipping.standardRate)}
                </strong>
              </button>
              <button
                type="button"
                onClick={() => setShippingMethod("express")}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition-colors cursor-pointer",
                  shippingMethod === "express"
                    ? "border-[var(--brand-primary)] bg-white text-[#1F171A] font-semibold"
                    : "border-transparent text-[#5A474F]"
                )}
              >
                <span>Expresso ({config.shipping.expressDays})</span>
                <strong>{formatCurrency(config.shipping.expressRate)}</strong>
              </button>
            </div>

            {/* Totais */}
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#5A474F]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1F171A]">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#5A474F]">
                <span>Frete</span>
                <span className={shippingCost === 0 ? "font-bold text-emerald-700" : "font-semibold text-[#1F171A]"}>
                  {shippingCost === 0 ? "Grátis" : formatCurrency(shippingCost)}
                </span>
              </div>
              {pixDiscount > 0 && (
                <div className="flex justify-between text-[var(--brand-accent)]">
                  <span>Desconto Pix ({config.shipping.pixDiscountPercent}%)</span>
                  <span className="font-bold">-{formatCurrency(pixDiscount)}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Cupom {appliedCoupon?.code}</span>
                  <span className="font-bold">-{formatCurrency(couponDiscount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex items-baseline justify-between">
                <span className="text-base font-bold text-[#1F171A]">Total</span>
                <span className="text-2xl font-extrabold text-rose-metallic">
                  {formatCurrency(finalTotal)}
                </span>
              </div>
            </div>

            <Button
              type="submit"
              variant="whatsapp"
              size="xl"
              className="w-full"
              disabled={submitting}
            >
              <MessageCircle className="h-5 w-5" />
              {submitting ? "Abrindo WhatsApp..." : "Enviar Pedido no WhatsApp"}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-[#6E5D64]">
              <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" />
              Sem pagamento online aqui — você combina direto no WhatsApp
            </div>
            <p className="text-center text-[11px] text-[#8E7B83]">
              <Sparkles className="inline h-3 w-3 mr-1 text-[var(--brand-primary)]" />
              Atendimento rápido e seguro • {config.store.storeName}
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
