"use client";

import Link from "next/link";
import { Heart, LogOut, Package, ShieldCheck, User } from "lucide-react";
import { StorefrontShell } from "@/components/store/storefront-shell";
import { useStore } from "@/components/providers/store-provider";
import { ProductCard } from "@/components/store/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateBR, formatOrderCode } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const STATUS_STYLE: Record<OrderStatus, "warning" | "info" | "default" | "success" | "destructive"> = {
  pendente: "warning",
  pago: "info",
  enviado: "default",
  entregue: "success",
  cancelado: "destructive",
};

export default function AccountPage() {
  const { user, isAdmin, orders, products, wishlist, signOut } = useStore();

  const myOrders = user
    ? orders.filter(
        (o) =>
          o.user_id === user.id ||
          o.cliente_email.toLowerCase() === user.email.toLowerCase()
      )
    : [];
  const favoriteProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {!user ? (
          <div className="mx-auto max-w-lg rounded-3xl card-emilly p-10 text-center space-y-4">
            <User className="mx-auto h-10 w-10 text-[var(--brand-primary)]" />
            <h1 className="text-2xl font-extrabold text-[#1F171A]">
              Entre na sua conta
            </h1>
            <p className="text-sm text-[#6E5D64]">
              Faça login ou cadastre-se para acompanhar seus pedidos e favoritos.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Button asChild><Link href="/login">Entrar</Link></Button>
              <Button asChild variant="outline"><Link href="/cadastro">Criar Conta</Link></Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 rounded-3xl card-emilly p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-gradient text-xl font-extrabold text-white shadow-rose-glow">
                  {user.nome.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1F171A]">
                    Olá, {user.nome}
                  </h1>
                  <p className="text-sm text-[#6E5D64]">{user.email}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {isAdmin && (
                  <Button asChild variant="outline">
                    <Link href="/admin">
                      <ShieldCheck className="h-4 w-4" />
                      Painel Admin
                    </Link>
                  </Button>
                )}
                <Button variant="secondary" onClick={() => void signOut()}>
                  <LogOut className="h-4 w-4" />
                  Sair
                </Button>
              </div>
            </div>

            <section className="space-y-4">
              <h2 className="flex items-center gap-2 text-xl font-bold text-[#1F171A]">
                <Package className="h-5 w-5 text-[var(--brand-primary)]" />
                Meus Pedidos
              </h2>
              {myOrders.length === 0 ? (
                <div className="rounded-2xl card-emilly p-8 text-center text-sm text-[#6E5D64]">
                  Você ainda não realizou nenhum pedido com este e-mail.
                </div>
              ) : (
                <div className="space-y-3">
                  {myOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl card-emilly p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#1F171A]">
                            {formatOrderCode(order.id)}
                          </span>
                          <Badge variant={STATUS_STYLE[order.status]}>
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#6E5D64]">
                          {formatDateBR(order.criado_em)} • {order.endereco}
                        </p>
                      </div>
                      <span className="text-lg font-extrabold text-[var(--brand-accent)]">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="flex items-center gap-2 text-xl font-bold text-[#1F171A]">
                <Heart className="h-5 w-5 text-[var(--brand-primary)]" />
                Meus Favoritos ({favoriteProducts.length})
              </h2>
              {favoriteProducts.length === 0 ? (
                <div className="rounded-2xl card-emilly p-8 text-center text-sm text-[#6E5D64]">
                  Toque no coração de qualquer peça para salvar aqui.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                  {favoriteProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </StorefrontShell>
  );
}
