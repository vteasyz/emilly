"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Cloud,
  ExternalLink,
  HardDrive,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Package,
  Palette,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/components/providers/store-provider";
import { BrandLogo } from "@/components/store/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/produtos", label: "Produtos", icon: Package },
  { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingCart },
  { href: "/admin/personalizar", label: "Personalizar Site", icon: Palette },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

function AdminLoginGate() {
  const { signInAdmin, supabaseEnabled } = useStore();
  const [email, setEmail] = useState(
    supabaseEnabled ? "" : "admin@emillyfitness.com.br"
  );
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await signInAdmin(email.trim(), password);
    setLoading(false);
    if (!res.ok) {
      toast.error(res.error ?? "Acesso negado.");
      return;
    }
    toast.success("Bem-vinda ao Painel Admin Emilly Fitness!");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-blush-gradient px-4 py-12">
      <div className="w-full max-w-md rounded-3xl card-emilly p-7 sm:p-9 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo size="lg" showText={false} href="/" />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/30 bg-[#FFF0F5] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--brand-accent)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Área Protegida
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#1F171A]">
              Painel Admin{" "}
              <span className="text-rose-metallic">Emilly Fitness</span>
            </h1>
            <p className="mt-1 text-xs text-[#6E5D64]">
              Gerencie produtos, pedidos do WhatsApp, cupons, banners e cores.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-email">E-mail administrativo</Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
              <Input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="emillyfitness@gmail.com"
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-password">Senha</Label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
              <Input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                className="pl-10"
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            <ShieldCheck className="h-4 w-4" />
            {loading ? "Validando acesso..." : "Entrar no Painel"}
          </Button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-[#6E5D64] hover:text-[var(--brand-accent)]"
          >
            ← Voltar para a Loja Virtual
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { ready, isAdmin, user, supabaseEnabled, dbConnected, refreshData, signOut } =
    useStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    await refreshData();
    setSyncing(false);
    toast.success("Dados sincronizados!");
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9FB] text-sm font-medium text-[#6E5D64]">
        Carregando painel Emilly Fitness...
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminLoginGate />;
  }

  const navContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-[rgba(216,117,154,0.16)] px-5 py-5">
        <BrandLogo size="sm" href="/admin" />
        <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
          Painel Administrativo
        </p>
      </div>

      <nav className="flex-1 space-y-1.5 p-4">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileNavOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all",
                active
                  ? "bg-rose-gradient text-white shadow-rose-glow"
                  : "text-[#4A3B41] hover:bg-[#FFF0F5] hover:text-[var(--brand-accent)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[rgba(216,117,154,0.16)] p-4">
        <Button asChild variant="outline" size="sm" className="w-full justify-start">
          <Link href="/" target="_blank">
            <ExternalLink className="h-4 w-4" />
            Visualizar Loja
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => void signOut()}
        >
          <LogOut className="h-4 w-4" />
          Sair do Admin
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FFF7FA] text-[#1F171A]">
      <aside className="hidden w-64 shrink-0 border-r border-[rgba(216,117,154,0.18)] bg-white lg:block sticky top-0 h-screen">
        {navContent}
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[rgba(216,117,154,0.18)] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu Admin">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-72">
                <SheetHeader className="sr-only">
                  <SheetTitle>Menu Administrativo</SheetTitle>
                </SheetHeader>
                {navContent}
              </SheetContent>
            </Sheet>

            {supabaseEnabled && dbConnected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                <Cloud className="h-3.5 w-3.5" />
                Supabase Tempo Real
              </span>
            ) : supabaseEnabled ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800">
                <Cloud className="h-3.5 w-3.5" />
                Aguardando schema.sql
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/30 bg-[#FFF0F5] px-3 py-1 text-[11px] font-semibold text-[var(--brand-accent)]">
                <HardDrive className="h-3.5 w-3.5" />
                Modo Demo Local
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-[#6E5D64]">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void handleSync()}
              disabled={syncing}
            >
              <RefreshCw className={cn("h-3.5 w-3.5", syncing && "animate-spin")} />
              <span className="hidden sm:inline">Sincronizar</span>
            </Button>
            <span className="hidden md:inline truncate max-w-[200px] font-medium">
              {user?.email}
            </span>
            <Button asChild variant="secondary" size="sm">
              <Link href="/">Abrir Loja</Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
