"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Crown,
  Heart,
  LogOut,
  Menu,
  MessageCircle,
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
import { buildWhatsAppUrl, cn } from "@/lib/utils";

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
    const onScroll = () => setScrolled(window.scrollY > 12);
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

  const whatsappUrl = buildWhatsAppUrl(
    config.store.whatsapp,
    config.home.whatsappGreeting
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-40">
      {/* Barra promocional superior */}
      <div className="bg-rose-gradient text-white">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-center gap-1.5 px-3 text-center text-[11px] font-semibold tracking-wide sm:text-xs">
          <Crown className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{config.home.announcementText}</span>
          <Sparkles className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
        </div>
      </div>

      {/* Cabeçalho principal claro */}
      <div
        className={cn(
          "transition-all duration-300 border-b",
          scrolled
            ? "glass-light shadow-[0_8px_24px_-14px_rgba(31,23,26,0.14)]"
            : "bg-white/96 backdrop-blur-md border-[rgba(216,117,154,0.14)]"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-6 lg:px-8">
          {/* Esquerda: Menu Mobile + Logo */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Abrir menu"
                  className="lg:hidden h-10 w-10 text-[#1F171A]"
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
                <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5">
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
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--brand-accent)] cursor-pointer"
                    >
                      <Search className="h-5 w-5" />
                    </button>
                  </form>

                  <nav className="flex flex-col gap-1.5">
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
                            "flex items-center justify-between rounded-xl px-4 py-3.5 text-base font-semibold transition-colors",
                            active
                              ? "bg-[#FFF0F5] text-[var(--brand-accent)] border border-[var(--brand-primary)]/25"
                              : "text-[#2A1F24] hover:bg-[#FFF5F9]"
                          )}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </nav>

                  <Button asChild variant="whatsapp" className="w-full h-12">
                    <a href={whatsappUrl} target="_blank" rel="noreferrer">
                      <MessageCircle className="h-5 w-5" />
                      Falar no WhatsApp
                    </a>
                  </Button>

                  <div className="mt-auto space-y-2.5 border-t border-[rgba(216,117,154,0.16)] pt-4">
                    {user ? (
                      <>
                        <div className="px-1 text-sm text-[#6E5D64]">
                          Olá, <strong className="text-[#1F171A]">{user.nome}</strong>
                        </div>
                        <Button asChild variant="secondary" className="w-full h-11 justify-start">
                          <Link href="/conta" onClick={() => setMobileMenuOpen(false)}>
                            <User className="h-4 w-4" />
                            Minha Conta
                          </Link>
                        </Button>
                        {isAdmin && (
                          <Button asChild variant="outline" className="w-full h-11 justify-start">
                            <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                              <ShieldCheck className="h-4 w-4" />
                              Painel Admin
                            </Link>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          className="w-full h-11 justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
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
                        <Button asChild className="w-full h-11">
                          <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                            <User className="h-4 w-4" />
                            Entrar / Cadastrar
                          </Link>
                        </Button>
                        <Button asChild variant="outline" className="w-full h-11">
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
                    "relative py-1 text-sm font-semibold tracking-wide transition-colors hover:text-[var(--brand-accent)]",
                    active ? "text-[var(--brand-accent)]" : "text-[#3B2E34]"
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

          {/* Direita: Busca, Sacola, Usuário */}
          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Buscar"
              onClick={() => setSearchOpen((prev) => !prev)}
            >
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label={`Sacola com ${cartCount} itens`}
              onClick={() => setCartOpen(true)}
              className="relative"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-gradient px-1 text-[10px] font-bold text-white shadow-rose-glow">
                  {cartCount}
                </span>
              )}
            </Button>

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
                  <div className="absolute right-0 top-12 z-40 w-60 rounded-2xl border border-[rgba(216,117,154,0.24)] bg-white p-2 shadow-xl shadow-[#1F171A]/12">
                    {user ? (
                      <div className="space-y-1">
                        <div className="border-b border-[rgba(216,117,154,0.14)] px-3 py-2.5">
                          <p className="text-sm font-bold text-[#1F171A] truncate">
                            {user.nome}
                          </p>
                          <p className="text-xs text-[#6E5D64] truncate">
                            {user.email}
                          </p>
                        </div>
                        <Link
                          href="/conta"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#2A1F24] transition-colors hover:bg-[#FFF0F5] hover:text-[var(--brand-accent)]"
                        >
                          <Heart className="h-4 w-4 text-[var(--brand-primary)]" />
                          Minha Conta e Pedidos
                        </Link>
                        {isAdmin && (
                          <Link
                            href="/admin"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--brand-accent)] transition-colors hover:bg-[#FFF0F5]"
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
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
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
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#1F171A] transition-colors hover:bg-[#FFF0F5] hover:text-[var(--brand-accent)]"
                        >
                          <User className="h-4 w-4 text-[var(--brand-primary)]" />
                          Entrar
                        </Link>
                        <Link
                          href="/cadastro"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-[#4A3B41] transition-colors hover:bg-[#FFF0F5] hover:text-[var(--brand-accent)]"
                        >
                          <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" />
                          Criar Conta
                        </Link>
                        <div className="my-1 border-t border-[rgba(216,117,154,0.14)]" />
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--brand-accent)] transition-colors hover:bg-[#FFF0F5]"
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

        {/* Busca expansível */}
        {searchOpen && (
          <div className="border-t border-[rgba(216,117,154,0.16)] bg-[#FFF9FB] px-3 py-3 sm:px-4 sm:py-4">
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-2xl items-center gap-2 sm:gap-3"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
                <Input
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Ex.: Conjunto Coroa, Legging, Top..."
                  className="pl-10 h-11"
                />
              </div>
              <Button type="submit" size="default">
                Buscar
              </Button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
