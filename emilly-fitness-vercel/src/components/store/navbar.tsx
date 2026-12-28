"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Crown,
  Heart,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { BrandLogo } from "@/components/store/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Início", href: "/" },
  { label: "Produtos", href: "/produtos" },
  { label: "Categorias", href: "/#categorias" },
  { label: "Sobre", href: "/#sobre" },
  { label: "Contato", href: "/#contato" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { config, cartCount, setCartOpen, user, isAdmin, signOut } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      router.push(`/produtos?busca=${encodeURIComponent(q)}`);
    } else {
      router.push("/produtos");
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40">
      {/* Barra superior promocional */}
      <div className="bg-rose-gradient text-[#090708]">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-center gap-2 px-4 text-center text-[11px] font-semibold tracking-wide sm:text-xs">
          <Crown className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{config.home.announcementText}</span>
          <Sparkles className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
        </div>
      </div>

      {/* Barra principal fixa */}
      <div
        className={cn(
          "transition-all duration-300 border-b",
          scrolled
            ? "glass-obsidian shadow-[0_12px_32px_-16px_rgba(0,0,0,0.95)]"
            : "bg-black/70 backdrop-blur-md border-[rgba(226,182,194,0.12)]"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
          {/* Esquerda: Menu Mobile + Logo */}
          <div className="flex items-center gap-2">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Abrir menu"
                  className="lg:hidden h-11 w-11"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0">
                <SheetHeader>
                  <SheetTitle>
                    <BrandLogo size="sm" href="/" />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
                  <form onSubmit={handleSearch} className="relative">
                    <Input
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar conjuntos, leggings..."
                      className="pr-11 h-12"
                    />
                    <button
                      type="submit"
                      aria-label="Buscar produtos"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--brand-primary)] cursor-pointer"
                    >
                      <Search className="h-5 w-5" />
                    </button>
                  </form>

                  <nav className="flex flex-col gap-2">
                    {NAV_LINKS.map((link) => {
                      const active =
                        link.href === "/"
                          ? pathname === "/"
                          : pathname.startsWith(link.href);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "flex items-center justify-between rounded-xl px-4 py-3.5 text-base font-medium transition-colors",
                            active
                              ? "bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] border border-[var(--brand-primary)]/30"
                              : "text-white/90 hover:bg-white/5 hover:text-[var(--brand-primary)]"
                          )}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="mt-auto space-y-3 border-t border-[rgba(226,182,194,0.16)] pt-5">
                    {user ? (
                      <>
                        <div className="px-2 text-sm text-[#DECED4]">
                          Olá, <strong className="text-white">{user.nome}</strong>
                        </div>
                        <Button asChild variant="secondary" className="w-full h-12 justify-start">
                          <Link href="/conta" onClick={() => setMobileMenuOpen(false)}>
                            <User className="h-4 w-4" />
                            Minha Conta
                          </Link>
                        </Button>
                        {isAdmin && (
                          <Button asChild variant="outline" className="w-full h-12 justify-start">
                            <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                              <ShieldCheck className="h-4 w-4" />
                              Painel Admin
                            </Link>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          className="w-full h-12 justify-start text-red-300 hover:text-red-200"
                          onClick={() => {
                            void signOut();
                            setMobileMenuOpen(false);
                          }}
                        >
                          <LogOut className="h-4 w-4" />
                          Sair
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button asChild className="w-full h-12">
                          <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                            <User className="h-4 w-4" />
                            Entrar / Cadastrar
                          </Link>
                        </Button>
                        <Button asChild variant="outline" className="w-full h-12">
                          <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                            <ShieldCheck className="h-4 w-4" />
                            Área Admin
                          </Link>
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <BrandLogo size="md" href="/" />
          </div>

          {/* Centro: Menu Desktop */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-1 text-sm font-medium tracking-wide transition-colors hover:text-[var(--brand-primary)]",
                    active ? "text-[var(--brand-primary)]" : "text-[#EAE0E4]"
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute -bottom-1 left-0 right-0 h-[2px] rounded-full bg-rose-gradient" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Direita: Busca, Carrinho, Usuário */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Busca */}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Buscar"
              onClick={() => setSearchOpen((prev) => !prev)}
            >
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </Button>

            {/* Carrinho */}
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Carrinho com ${cartCount} itens`}
              onClick={() => setCartOpen(true)}
              className="relative"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-gradient px-1 text-[10px] font-bold text-[#090708] shadow-rose-glow">
                  {cartCount}
                </span>
              )}
            </Button>

            {/* Menu Usuário */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Conta do usuário"
                onClick={() => setUserMenuOpen((prev) => !prev)}
              >
                <User className="h-5 w-5" />
              </Button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-12 z-40 w-60 rounded-2xl border border-[rgba(226,182,194,0.28)] bg-[#110E10] p-2 shadow-2xl shadow-black/90">
                    {user ? (
                      <div className="space-y-1">
                        <div className="border-b border-[rgba(226,182,194,0.16)] px-3 py-2.5">
                          <p className="text-sm font-semibold text-white truncate">
                            {user.nome}
                          </p>
                          <p className="text-xs text-[#B8A6AD] truncate">
                            {user.email}
                          </p>
                        </div>
                        <Link
                          href="/conta"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-[#EDE2E6] transition-colors hover:bg-white/5 hover:text-[var(--brand-primary)]"
                        >
                          <Heart className="h-4 w-4 text-[var(--brand-primary)]" />
                          Minha Conta e Pedidos
                        </Link>
                        {isAdmin && (
                          <Link
                            href="/admin"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-primary)]/10"
                          >
                            <ShieldCheck className="h-4 w-4" />
                            Painel Admin
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            void signOut();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-red-300 transition-colors hover:bg-red-500/10 cursor-pointer"
                        >
                          <LogOut className="h-4 w-4" />
                          Sair da Conta
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Link
                          href="/login"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 hover:text-[var(--brand-primary)]"
                        >
                          <User className="h-4 w-4 text-[var(--brand-primary)]" />
                          Entrar
                        </Link>
                        <Link
                          href="/cadastro"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-[#E5D7DC] transition-colors hover:bg-white/5 hover:text-[var(--brand-primary)]"
                        >
                          <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" />
                          Criar Conta
                        </Link>
                        <div className="my-1 border-t border-[rgba(226,182,194,0.14)]" />
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium uppercase tracking-wider text-[var(--brand-metallic)] transition-colors hover:bg-[var(--brand-primary)]/10 hover:text-[var(--brand-primary)]"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Painel Admin
                        </Link>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Campo de busca expansível */}
        {searchOpen && (
          <div className="border-t border-[rgba(226,182,194,0.16)] bg-[#0A0809]/95 px-4 py-4">
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-2xl items-center gap-3"
            >
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
                <Input
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="O que você procura? Ex.: Conjunto Coroa, Legging, Top..."
                  className="pl-11 h-12"
                />
              </div>
              <Button type="submit" size="lg">
                Buscar
              </Button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
