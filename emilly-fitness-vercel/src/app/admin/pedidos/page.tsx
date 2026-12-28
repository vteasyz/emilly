"use client";

import React, { useMemo, useState } from "react";
import {
  Download,
  Eye,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShoppingCart,
} from "lucide-react";
import { toast } from "sonner";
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
  buildWhatsAppUrl,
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
      if (statusFilter !== "todos" && order.status !== statusFilter) return false;
      if (q) {
        const hay = `${order.id} ${formatOrderCode(order.id)} ${order.cliente_nome} ${order.cliente_email} ${order.cliente_telefone ?? ""}`.toLowerCase();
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

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      toast.error("Não há pedidos para exportar.");
      return;
    }
    const headers = [
      "Codigo",
      "Cliente",
      "WhatsApp",
      "Email",
      "Endereco",
      "Pagamento",
      "Status",
      "Total",
      "Data",
    ];
    const rows = filtered.map((o) => [
      formatOrderCode(o.id),
      o.cliente_nome,
      o.cliente_telefone ?? "",
      o.cliente_email,
      o.endereco.replace(/[\r\n,;]+/g, " "),
      o.forma_pagamento ?? "WhatsApp",
      o.status,
      Number(o.total).toFixed(2),
      formatDateBR(o.criado_em),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pedidos-emilly-fitness.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Planilha CSV exportada!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
            Atendimento & Vendas
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-3xl">
            Gerenciar <span className="text-rose-metallic">Pedidos</span>
          </h1>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportCsv}>
          <Download className="h-4 w-4" />
          Exportar CSV
        </Button>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {[{ value: "todos", label: "Todos" }, ...STATUS_OPTIONS].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-bold transition-all cursor-pointer",
                statusFilter === opt.value
                  ? "border-transparent bg-rose-gradient text-white shadow-rose-glow"
                  : "border-[rgba(216,117,154,0.25)] bg-white text-[#4A3B41] hover:border-[var(--brand-primary)]"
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
            placeholder="Buscar cliente, telefone ou código..."
            className="pl-10"
          />
        </div>
      </div>

      <div className="rounded-2xl card-emilly overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-14 text-center space-y-2">
            <ShoppingCart className="mx-auto h-9 w-9 text-[var(--brand-primary)]" />
            <p className="text-sm text-[#6E5D64]">
              Nenhum pedido encontrado com esse filtro.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[rgba(216,117,154,0.16)] bg-[#FFF5F9] text-xs uppercase tracking-wider text-[#6E5D64]">
                <tr>
                  <th className="px-5 py-3.5">Pedido</th>
                  <th className="px-4 py-3.5">Cliente</th>
                  <th className="px-4 py-3.5">Data</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Total</th>
                  <th className="px-5 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(216,117,154,0.12)]">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FFF9FB]">
                    <td className="px-5 py-3.5 font-bold text-[var(--brand-accent)]">
                      {formatOrderCode(order.id)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#1F171A]">{order.cliente_nome}</p>
                      <p className="text-xs text-[#6E5D64]">
                        {order.cliente_telefone || order.cliente_email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5A474F]">
                      {formatDateBR(order.criado_em)}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={order.status}
                        aria-label={`Status do pedido ${formatOrderCode(order.id)}`}
                        onChange={(e) =>
                          void handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className="h-9 rounded-full border border-[rgba(216,117,154,0.28)] bg-white px-3 text-xs font-semibold text-[#1F171A] focus:border-[var(--brand-primary)] focus:outline-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-[#1F171A]">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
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
                            WhatsApp
                          </a>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(order)}>
                          <Eye className="h-4 w-4" />
                          Ver
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-w-xl">
          {selectedOrder && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2.5">
                  <DialogTitle>Pedido {formatOrderCode(selectedOrder.id)}</DialogTitle>
                  <Badge variant={STATUS_BADGE[selectedOrder.status]}>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <DialogDescription>
                  Realizado em {formatDateBR(selectedOrder.criado_em)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                <div className="rounded-2xl border border-[rgba(216,117,154,0.16)] bg-[#FFF9FB] p-4 space-y-2 text-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-accent)]">
                    Dados da Cliente
                  </p>
                  <p className="font-bold text-[#1F171A]">{selectedOrder.cliente_nome}</p>
                  <p className="flex items-center gap-2 text-xs text-[#4A3B41]">
                    <Mail className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                    {selectedOrder.cliente_email}
                  </p>
                  {selectedOrder.cliente_telefone && (
                    <p className="flex items-center gap-2 text-xs text-[#4A3B41]">
                      <Phone className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                      {selectedOrder.cliente_telefone}
                    </p>
                  )}
                  <p className="flex items-start gap-2 text-xs text-[#4A3B41]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
                    {selectedOrder.endereco}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-accent)]">
                    Itens
                  </p>
                  <ul className="divide-y divide-[rgba(216,117,154,0.12)] rounded-2xl border border-[rgba(216,117,154,0.16)] bg-white px-4">
                    {(selectedOrder.itens ?? []).map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1F171A] truncate">
                            {item.produto_nome ?? "Produto Emilly Fitness"}
                          </p>
                          <p className="text-xs text-[#6E5D64]">
                            {item.quantidade}x {formatCurrency(item.preco)}
                            {item.tamanho ? ` • Tam: ${item.tamanho}` : ""}
                            {item.cor ? ` • ${item.cor}` : ""}
                          </p>
                        </div>
                        <span className="font-bold text-[var(--brand-accent)]">
                          {formatCurrency(item.preco * item.quantidade)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 text-sm">
                  <Separator />
                  <div className="flex justify-between pt-2 text-base font-extrabold">
                    <span>Total do Pedido</span>
                    <span className="text-rose-metallic">{formatCurrency(selectedOrder.total)}</span>
                  </div>
                </div>

                {selectedOrder.cliente_telefone && (
                  <Button asChild variant="whatsapp" className="w-full">
                    <a
                      href={buildWhatsAppUrl(
                        selectedOrder.cliente_telefone,
                        `Olá, ${selectedOrder.cliente_nome}! 💕 Recebemos seu pedido ${formatOrderCode(
                          selectedOrder.id
                        )} (${formatCurrency(selectedOrder.total)}) na Emilly Fitness!`
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Chamar Cliente no WhatsApp
                    </a>
                  </Button>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {STATUS_OPTIONS.map((opt) => (
                    <Button
                      key={opt.value}
                      size="sm"
                      variant={selectedOrder.status === opt.value ? "default" : "outline"}
                      onClick={() => void handleStatusChange(selectedOrder.id, opt.value)}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
