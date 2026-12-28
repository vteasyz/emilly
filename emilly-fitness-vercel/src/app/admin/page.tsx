"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Package,
  ShoppingBag,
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
import { formatCurrency, formatDateBR, formatOrderCode } from "@/lib/utils";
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
  const { products, orders, supabaseEnabled, dbConnected } = useStore();

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "cancelado");
    const totalSales = validOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const pendingCount = orders.filter((o) => o.status === "pendente").length;
    const lowStock = products.filter((p) => p.estoque <= 10);
    return {
      totalSales,
      orderCount: orders.length,
      pendingCount,
      productCount: products.length,
      lowStock,
      avgTicket: validOrders.length > 0 ? totalSales / validOrders.length : 0,
    };
  }, [orders, products]);

  // Dados agregados por status para o gráfico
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
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-primary)]">
            Visão Geral
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Dashboard <span className="text-rose-metallic">Emilly Fitness</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href="/admin/produtos">Gerenciar Produtos</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/personalizar">Personalizar Loja</Link>
          </Button>
        </div>
      </div>

      {(!supabaseEnabled || !dbConnected) && (
        <div className="rounded-2xl border border-[var(--brand-primary)]/35 bg-[var(--brand-primary)]/8 p-5 text-sm leading-relaxed text-[#EDE2E6]">
          {!supabaseEnabled ? (
            <>
              <p className="font-bold text-[var(--brand-primary)]">
                Modo Demonstração Local ativo
              </p>
              <p className="mt-1 text-xs text-[#C9B8BF]">
                As alterações feitas aqui ficam salvas apenas neste navegador.
                Para que produtos, tema, banners e pedidos funcionem ao vivo
                para todos os clientes na Vercel, configure{" "}
                <code className="text-white">NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
                <code className="text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
                e execute <code className="text-white">supabase/schema.sql</code>{" "}
                + <code className="text-white">supabase/seed.sql</code> no
                Supabase.
              </p>
            </>
          ) : (
            <>
              <p className="font-bold text-amber-300">
                Supabase conectado, aguardando tabelas
              </p>
              <p className="mt-1 text-xs text-[#C9B8BF]">
                Execute os arquivos{" "}
                <code className="text-white">supabase/schema.sql</code> e{" "}
                <code className="text-white">supabase/seed.sql</code> no SQL
                Editor do seu projeto Supabase e clique em{" "}
                <strong className="text-white">Sincronizar</strong>.
              </p>
            </>
          )}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#B8A6AD]">
                Total de Vendas
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-extrabold text-rose-metallic">
              {formatCurrency(stats.totalSales)}
            </p>
            <p className="mt-1 text-xs text-[#9E8B93]">
              Ticket médio: {formatCurrency(stats.avgTicket)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#B8A6AD]">
                Pedidos
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]">
                <ShoppingBag className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-extrabold text-white">
              {stats.orderCount}
            </p>
            <p className="mt-1 text-xs text-amber-300">
              {stats.pendingCount} aguardando pagamento
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#B8A6AD]">
                Produtos Cadastrados
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]">
                <Package className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-extrabold text-white">
              {stats.productCount}
            </p>
            <p className="mt-1 text-xs text-[#9E8B93]">
              {products.filter((p) => p.destaque).length} marcados em destaque
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#B8A6AD]">
                Estoque Baixo
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-extrabold text-white">
              {stats.lowStock.length}
            </p>
            <p className="mt-1 text-xs text-[#9E8B93]">
              Peças com 10 ou menos un.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico + Estoque baixo */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[var(--brand-primary)]" />
                Faturamento por Status
              </CardTitle>
              <p className="mt-1 text-xs text-[#B8A6AD]">
                Distribuição dos valores dos pedidos cadastrados
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesByStatus}>
                  <XAxis
                    dataKey="name"
                    stroke="#9E8B93"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#9E8B93"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `R$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#141012",
                      border: "1px solid rgba(248,200,220,0.3)",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                    formatter={(val) => [formatCurrency(Number(val)), "Total"]}
                  />
                  <Bar
                    dataKey="total"
                    fill="#E8A8C0"
                    radius={[10, 10, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-300" />
              Atenção no Estoque
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.lowStock.length === 0 ? (
              <p className="text-sm text-[#B8A6AD]">
                Todos os produtos estão com estoque confortável.
              </p>
            ) : (
              stats.lowStock.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 p-3"
                >
                  <img
                    src={p.imagens[0] ?? "/images/product-conjunto-coroa.jpg"}
                    alt={p.nome}
                    className="h-11 w-11 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {p.nome}
                    </p>
                    <p className="text-xs text-[#9E8B93]">{p.categoria}</p>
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
            <p className="text-sm text-[#B8A6AD]">
              Nenhum pedido registrado ainda.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-[rgba(226,182,194,0.16)] text-xs uppercase tracking-wider text-[#B8A6AD]">
                  <tr>
                    <th className="pb-3 pr-4">Código</th>
                    <th className="pb-3 pr-4">Cliente</th>
                    <th className="pb-3 pr-4">Data</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {orders.slice(0, 6).map((order) => (
                    <tr key={order.id} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 pr-4 font-semibold text-[var(--brand-primary)]">
                        {formatOrderCode(order.id)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-white">
                          {order.cliente_nome}
                        </p>
                        <p className="text-xs text-[#9E8B93]">
                          {order.cliente_email}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#C2B1B8]">
                        {formatDateBR(order.criado_em)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge variant={STATUS_BADGE[order.status]}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 text-right font-bold text-white">
                        {formatCurrency(order.total)}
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
