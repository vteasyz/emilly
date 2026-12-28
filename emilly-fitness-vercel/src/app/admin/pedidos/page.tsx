"use client";

import React, { useMemo, useState } from "react";
import { Eye, Mail, MapPin, Phone, Search, ShoppingCart } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import type { OrderStatus, Pedido } from "@/types";
import {
  cn,
  formatCurrency,
  formatDateBR,
  formatOrderCode,
} from "@/lib/utils";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pendente", label: "Pendente" },
  { value: "pago", label: "Pago" },
  { value: "enviado", label: "Enviado" },
  { value: "entregue", label: "Entregue" },
  { value: "cancelado", label: "Cancelado" },
];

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

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [query, setQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Pedido | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "todos" && order.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `${order.id} ${formatOrderCode(order.id)} ${order.cliente_nome} ${order.cliente_email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, query]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    await updateOrderStatus(orderId, nextStatus);
    setSelectedOrder((prev) =>
      prev && prev.id === orderId ? { ...prev, status: nextStatus } : prev
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-primary)]">
          Vendas
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
          Gerenciar <span className="text-rose-metallic">Pedidos</span>
        </h1>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {[{ value: "todos", label: "Todos" }, ...STATUS_OPTIONS].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
                statusFilter === opt.value
                  ? "border-transparent bg-rose-gradient text-[#090708] shadow-rose-glow"
                  : "border-[rgba(226,182,194,0.22)] bg-[#0E0B0D] text-[#D6C6CC] hover:border-[var(--brand-primary)]"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cliente ou código..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabela */}
      <div className="rounded-2xl card-emilly overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-14 text-center space-y-2">
            <ShoppingCart className="mx-auto h-9 w-9 text-[var(--brand-primary)]/70" />
            <p className="text-sm text-[#B8A6AD]">
              Nenhum pedido encontrado com esse filtro.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[rgba(226,182,194,0.16)] bg-black/40 text-xs uppercase tracking-wider text-[#B8A6AD]">
                <tr>
                  <th className="px-5 py-4">Pedido</th>
                  <th className="px-4 py-4">Cliente</th>
                  <th className="px-4 py-4">Data</th>
                  <th className="px-4 py-4">Pagamento</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4 text-right">Total</th>
                  <th className="px-5 py-4 text-right">Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-bold text-[var(--brand-primary)]">
                      {formatOrderCode(order.id)}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-white">
                        {order.cliente_nome}
                      </p>
                      <p className="text-xs text-[#9E8B93]">
                        {order.cliente_email}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#C9B8BF]">
                      {formatDateBR(order.criado_em)}
                    </td>
                    <td className="px-4 py-4 text-xs text-[#DED0D5]">
                      {order.forma_pagamento ?? "Pix"}
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={order.status}
                        aria-label={`Status do pedido ${formatOrderCode(order.id)}`}
                        onChange={(e) =>
                          void handleStatusChange(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="h-9 rounded-full border border-[rgba(226,182,194,0.28)] bg-[#0E0B0D] px-3 text-xs font-semibold text-white focus:border-[var(--brand-primary)] focus:outline-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 text-right font-bold text-white">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye className="h-4 w-4" />
                        Ver
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Detalhes do Pedido */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-w-xl">
          {selectedOrder && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2.5">
                  <DialogTitle>
                    Pedido {formatOrderCode(selectedOrder.id)}
                  </DialogTitle>
                  <Badge variant={STATUS_BADGE[selectedOrder.status]}>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <DialogDescription>
                  Realizado em {formatDateBR(selectedOrder.criado_em)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5 pt-2">
                {/* Dados do Cliente */}
                <div className="rounded-2xl border border-white/10 bg-black/45 p-4 space-y-2.5 text-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                    Dados do Cliente
                  </p>
                  <p className="font-semibold text-white">
                    {selectedOrder.cliente_nome}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-[#D6C6CC]">
                    <Mail className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                    {selectedOrder.cliente_email}
                  </p>
                  {selectedOrder.cliente_telefone && (
                    <p className="flex items-center gap-2 text-xs text-[#D6C6CC]">
                      <Phone className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                      {selectedOrder.cliente_telefone}
                    </p>
                  )}
                  <p className="flex items-start gap-2 text-xs text-[#D6C6CC]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
                    {selectedOrder.endereco}
                  </p>
                </div>

                {/* Itens do Pedido */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                    Itens do Pedido
                  </p>
                  {(selectedOrder.itens ?? []).length === 0 ? (
                    <p className="text-xs text-[#9E8B93]">
                      Sem detalhamento de itens registrado.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/35 px-4">
                      {selectedOrder.itens!.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 py-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-white truncate">
                              {item.produto_nome ?? "Produto Emilly Fitness"}
                            </p>
                            <p className="text-xs text-[#9E8B93]">
                              {item.quantidade}x {formatCurrency(item.preco)}
                              {item.tamanho ? ` • Tam: ${item.tamanho}` : ""}
                              {item.cor ? ` • ${item.cor}` : ""}
                            </p>
                          </div>
                          <span className="font-semibold text-[var(--brand-primary)]">
                            {formatCurrency(item.preco * item.quantidade)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-1.5 text-sm">
                  {selectedOrder.frete !== undefined && (
                    <div className="flex justify-between text-[#C9B8BF]">
                      <span>Frete</span>
                      <span>
                        {selectedOrder.frete === 0
                          ? "Grátis"
                          : formatCurrency(selectedOrder.frete)}
                      </span>
                    </div>
                  )}
                  {selectedOrder.desconto ? (
                    <div className="flex justify-between text-[var(--brand-primary)]">
                      <span>Desconto</span>
                      <span>-{formatCurrency(selectedOrder.desconto)}</span>
                    </div>
                  ) : null}
                  <Separator className="my-2" />
                  <div className="flex justify-between text-base font-bold">
                    <span>Total do Pedido</span>
                    <span className="text-rose-metallic">
                      {formatCurrency(selectedOrder.total)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-[#B8A6AD]">
                    Alterar status:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {STATUS_OPTIONS.map((opt) => (
                      <Button
                        key={opt.value}
                        size="sm"
                        variant={
                          selectedOrder.status === opt.value
                            ? "default"
                            : "outline"
                        }
                        onClick={() =>
                          void handleStatusChange(selectedOrder.id, opt.value)
                        }
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
