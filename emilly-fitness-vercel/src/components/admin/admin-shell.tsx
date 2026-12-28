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
    <div className="relative flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute h-96 w-96 rounded-full bg-[var(--brand-primary)]/16 blur-[130px]"
      />

      <div className="relative w-full max-w-md rounded-3xl card-emilly p-7 sm:p-9 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo size="lg" showText={false} href="/" />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/35 bg-[var(--brand-primary)]/12 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--brand-primary)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Área Protegida
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">
              Painel Admin{" "}
              <span className="text-rose-metallic">Emilly Fitness</span>
            </h1>
            <p className="mt-1 text-xs text-[#C2B1B8]">
              Gerencie produtos, pedidos, banners, cores e configurações da loja.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email">E-mail administrativo</Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
              <Input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@emillyfitness.com.br"
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-password">Senha</Label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
              <Input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha do painel"
                className="pl-10"
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            <ShieldCheck className="h-4 w-4" />
            {loading ? "Validando acesso..." : "Entrar no Painel"}
          </Button>
        </form>

        {!supabaseEnabled && (
          <div className="rounded-2xl border border-[rgba(226,182,194,0.22)] bg-[#141012] p-4 text-xs leading-relaxed text-[#C9B8BF]">
            <p className="font-semibold text-[var(--brand-primary)]">
              Modo Demonstração Local ativo
            </p>
            <p className="mt-1">
              O Supabase ainda não foi conectado no{" "}
              <code className="text-white">.env.local</code>. Para testar o
              painel agora, use a senha padrão{" "}
              <code className="rounded bg-black px-1.5 py-0.5 font-semibold text-[var(--brand-primary)]">
                emillyfitness2025
              </code>{" "}
              (personalizável via <code className="text-white">ADMIN_DEMO_PASSWORD</code>).
            </p>
          </div>
        )}

        <div className="text-center">
          <Link
            href="/"
            className="text-xs font-medium text-[#B8A6AD] hover:text-[var(--brand-primary)]"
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
      <div className="flex min-h-screen items-center justify-center bg-black text-sm text-[#C2B1B8]">
        Carregando painel Emilly Fitness...
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminLoginGate />;
  }

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-[rgba(226,182,194,0.16)] px-5 py-5">
        <BrandLogo size="sm" href="/admin" />
        <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--brand-primary)]">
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
                "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                active
                  ? "bg-rose-gradient text-[#090708] font-semibold shadow-rose-glow"
                  : "text-[#D9C9CF] hover:bg-white/5 hover:text-[var(--brand-primary)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[rgba(226,182,194,0.16)] p-4">
        <Button asChild variant="outline" size="sm" className="w-full justify-start">
          <Link href="/" target="_blank">
            <ExternalLink className="h-4 w-4" />
            Visualizar Loja
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-red-300 hover:bg-red-500/10 hover:text-red-200"
          onClick={() => void signOut()}
        >
          <LogOut className="h-4 w-4" />
          Sair do Admin
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#050405] text-white">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-[rgba(226,182,194,0.16)] bg-[#0A0809] lg:block sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[rgba(226,182,194,0.18)] bg-[#0A0809] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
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

            <div className="flex items-center gap-2 text-xs">
              {supabaseEnabled && dbConnected ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3 py-1 font-medium text-emerald-300">
                  <Cloud className="h-3.5 w-3.5" />
                  Supabase Tempo Real
                </span>
              ) : supabaseEnabled ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/12 px-3 py-1 font-medium text-amber-300">
                  <Cloud className="h-3.5 w-3.5" />
                  Execute schema.sql no Supabase
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/35 bg-[var(--brand-primary)]/12 px-3 py-1 font-medium text-[var(--brand-primary)]">
                  <HardDrive className="h-3.5 w-3.5" />
                  Modo Demo Local
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs text-[#C9B8BF]">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void handleSync()}
              disabled={syncing}
              title="Recarregar produtos, pedidos e tema do banco"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", syncing && "animate-spin")} />
              <span className="hidden sm:inline">Sincronizar</span>
            </Button>
            <span className="hidden md:inline truncate max-w-[200px]">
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
