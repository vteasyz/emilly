"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  MessageCircle,
  Package,
  Palette,
  Plus,
  ShoppingBag,
  Tag,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  buildWhatsAppUrl,
  formatCurrency,
  formatDateBR,
  formatOrderCode,
} from "@/lib/utils";
import type { OrderStatus } from "@/types";

const STATUS_BADGE: Record<
  OrderStatus,
  "warning" | "info" | "default" | "success" | "destructive"
> = {
  pendente: "warning",
  pago: "info",
  enviado: "default",
  entregue: "success",
  cancelado: "destructive",
};

export default function AdminDashboardPage() {
  const { products, orders, config } = useStore();

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "cancelado");
    const totalSales = validOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const pendingCount = orders.filter((o) => o.status === "pendente").length;
    const lowStock = products.filter((p) => p.estoque <= 10);
    const activeCoupons = config.coupons.filter((c) => c.active).length;
    return {
      totalSales,
      orderCount: orders.length,
      pendingCount,
      productCount: products.length,
      lowStock,
      activeCoupons,
      avgTicket: validOrders.length > 0 ? totalSales / validOrders.length : 0,
    };
  }, [orders, products, config.coupons]);

  const salesByStatus = useMemo(() => {
    const labels: { key: OrderStatus; label: string }[] = [
      { key: "pendente", label: "Pendente" },
      { key: "pago", label: "Pago" },
      { key: "enviado", label: "Enviado" },
      { key: "entregue", label: "Entregue" },
    ];
    return labels.map((st) => ({
      name: st.label,
      total: Number(
        orders
          .filter((o) => o.status === st.key)
          .reduce((sum, o) => sum + Number(o.total || 0), 0)
          .toFixed(2)
      ),
    }));
  }, [orders]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
            Visão Geral
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-3xl">
            Dashboard <span className="text-rose-metallic">Emilly Fitness</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href="/admin/produtos">
              <Plus className="h-4 w-4" />
              Novo Produto
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/personalizar">
              <Palette className="h-4 w-4" />
              Personalizar Site
            </Link>
          </Button>
        </div>
      </div>

      {/* Atalhos rápidos */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link href="/admin/produtos" className="rounded-2xl card-emilly p-4 flex items-center gap-3 hover:-translate-y-0.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)]">
            <Package className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#1F171A]">Produtos</p>
            <p className="truncate text-xs text-[#6E5D64]">Editar catálogo</p>
          </div>
        </Link>
        <Link href="/admin/pedidos" className="rounded-2xl card-emilly p-4 flex items-center gap-3 hover:-translate-y-0.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#1F171A]">WhatsApp</p>
            <p className="truncate text-xs text-[#6E5D64]">{stats.pendingCount} pendentes</p>
          </div>
        </Link>
        <Link href="/admin/personalizar" className="rounded-2xl card-emilly p-4 flex items-center gap-3 hover:-translate-y-0.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)]">
            <Palette className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#1F171A]">Aparência</p>
            <p className="truncate text-xs text-[#6E5D64]">Cores e banners</p>
          </div>
        </Link>
        <Link href="/admin/personalizar" className="rounded-2xl card-emilly p-4 flex items-center gap-3 hover:-translate-y-0.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)]">
            <Tag className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#1F171A]">Cupons</p>
            <p className="truncate text-xs text-[#6E5D64]">{stats.activeCoupons} ativos</p>
          </div>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5D64]">
                Total em Pedidos
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)]">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-xl font-extrabold text-rose-metallic sm:text-2xl">
              {formatCurrency(stats.totalSales)}
            </p>
            <p className="mt-1 text-xs text-[#6E5D64]">
              Ticket médio: {formatCurrency(stats.avgTicket)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5D64]">
                Pedidos
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)]">
                <ShoppingBag className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-xl font-extrabold text-[#1F171A] sm:text-2xl">
              {stats.orderCount}
            </p>
            <p className="mt-1 text-xs text-amber-700 font-medium">
              {stats.pendingCount} aguardando atendimento
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5D64]">
                Produtos
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0F5] text-[var(--brand-accent)]">
                <Package className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-xl font-extrabold text-[#1F171A] sm:text-2xl">
              {stats.productCount}
            </p>
            <p className="mt-1 text-xs text-[#6E5D64]">
              {products.filter((p) => p.destaque).length} em destaque
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5D64]">
                Estoque Baixo
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <AlertTriangle className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-xl font-extrabold text-[#1F171A] sm:text-2xl">
              {stats.lowStock.length}
            </p>
            <p className="mt-1 text-xs text-[#6E5D64]">
              Até 10 unidades
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico + Estoque */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[var(--brand-primary)]" />
              Valores por Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesByStatus}>
                  <XAxis dataKey="name" stroke="#6E5D64" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6E5D64" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid rgba(216,117,154,0.3)",
                      borderRadius: "12px",
                      color: "#1F171A",
                    }}
                    formatter={(val) => [formatCurrency(Number(val)), "Total"]}
                  />
                  <Bar dataKey="total" fill="#D8759A" radius={[10, 10, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Atenção no Estoque
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {stats.lowStock.length === 0 ? (
              <p className="text-sm text-[#6E5D64]">
                Todos os produtos estão com estoque confortável.
              </p>
            ) : (
              stats.lowStock.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-xl border border-[rgba(216,117,154,0.14)] bg-[#FFF9FB] p-2.5"
                >
                  <img
                    src={p.imagens[0] ?? "/images/product-conjunto-coroa.jpg"}
                    alt={p.nome}
                    className="h-11 w-10 rounded-lg object-cover object-top"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#1F171A]">{p.nome}</p>
                    <p className="text-xs text-[#6E5D64]">{p.categoria}</p>
                  </div>
                  <Badge variant={p.estoque === 0 ? "destructive" : "warning"}>
                    {p.estoque} un.
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pedidos Recentes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Pedidos Recentes</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/pedidos">
              Ver todos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-sm text-[#6E5D64]">
              Assim que uma cliente clicar em &ldquo;Enviar Pedido no WhatsApp&rdquo;,
              o pedido aparecerá aqui automaticamente.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-[rgba(216,117,154,0.16)] text-xs uppercase tracking-wider text-[#6E5D64]">
                  <tr>
                    <th className="pb-3 pr-4">Código</th>
                    <th className="pb-3 pr-4">Cliente</th>
                    <th className="pb-3 pr-4">Data</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4 text-right">Total</th>
                    <th className="pb-3 text-right">WhatsApp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(216,117,154,0.12)]">
                  {orders.slice(0, 6).map((order) => (
                    <tr key={order.id} className="hover:bg-[#FFF9FB]">
                      <td className="py-3 pr-4 font-bold text-[var(--brand-accent)]">
                        {formatOrderCode(order.id)}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#1F171A]">{order.cliente_nome}</p>
                        <p className="text-xs text-[#6E5D64]">{order.cliente_telefone || order.cliente_email}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-[#5A474F]">
                        {formatDateBR(order.criado_em)}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={STATUS_BADGE[order.status]}>{order.status}</Badge>
                      </td>
                      <td className="py-3 pr-4 text-right font-bold text-[#1F171A]">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3 text-right">
                        {order.cliente_telefone && (
                          <a
                            href={buildWhatsAppUrl(
                              order.cliente_telefone,
                              `Olá, ${order.cliente_nome}! 💕 Sobre o seu pedido ${formatOrderCode(
                                order.id
                              )} na Emilly Fitness (${formatCurrency(order.total)}):`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-full bg-emerald-50 px-3 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Chamar
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
