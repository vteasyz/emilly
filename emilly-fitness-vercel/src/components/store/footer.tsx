"use client";

import Link from "next/link";
import {
  Clock,
  CreditCard,
  Heart,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { BrandLogo } from "@/components/store/brand-logo";

export function Footer() {
  const { config } = useStore();
  const { store } = config;
  const year = new Date().getFullYear();

  return (
    <footer
      id="contato"
      className="relative mt-20 border-t border-[rgba(226,182,194,0.18)] bg-[#060405]"
    >
      {/* Linha metálica brilhante superior */}
      <div className="h-[1px] w-full bg-rose-metallic-bar" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Coluna 1: Marca */}
          <div className="space-y-5">
            <BrandLogo size="lg" href="/" />
            <p className="text-sm leading-relaxed text-[#C2B1B8]">
              Moda fitness criada para exaltar a força, a elegância e a confiança
              de cada mulher.{" "}
              <span className="text-[var(--brand-primary)] font-medium">
                {config.home.heroSlogan}
              </span>
            </p>
            <div className="flex items-center gap-3">
              <a
                href={store.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram Emilly Fitness"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(226,182,194,0.28)] text-[var(--brand-primary)] transition-all hover:scale-105 hover:bg-[var(--brand-primary)] hover:text-[#090708]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={store.tiktok}
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok Emilly Fitness"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(226,182,194,0.28)] text-[var(--brand-primary)] transition-all hover:scale-105 hover:bg-[var(--brand-primary)] hover:text-[#090708]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
              <a
                href={store.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook Emilly Fitness"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(226,182,194,0.28)] text-[var(--brand-primary)] transition-all hover:scale-105 hover:bg-[var(--brand-primary)] hover:text-[#090708]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href={store.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube Emilly Fitness"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(226,182,194,0.28)] text-[var(--brand-primary)] transition-all hover:scale-105 hover:bg-[var(--brand-primary)] hover:text-[#090708]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Coluna 2: Links Úteis */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
              Navegação
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#C9B8BF]">
              <li>
                <Link href="/" className="hover:text-[var(--brand-primary)] transition-colors">
                  Página Inicial
                </Link>
              </li>
              <li>
                <Link href="/produtos" className="hover:text-[var(--brand-primary)] transition-colors">
                  Todos os Produtos
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=Conjuntos" className="hover:text-[var(--brand-primary)] transition-colors">
                  Conjuntos Fitness
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=Leggings" className="hover:text-[var(--brand-primary)] transition-colors">
                  Leggings High-Waist
                </Link>
              </li>
              <li>
                <Link href="/carrinho" className="hover:text-[var(--brand-primary)] transition-colors">
                  Meu Carrinho
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[var(--brand-primary)] transition-colors">
                  Área do Cliente
                </Link>
              </li>
              <li>
                <Link href="/admin" className="inline-flex items-center gap-1.5 text-[var(--brand-metallic)] hover:text-[var(--brand-primary)] transition-colors">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Painel Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Coluna 3: Contato */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
              Atendimento
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-[#C9B8BF]">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                <a
                  href={`mailto:${store.email}`}
                  className="hover:text-[var(--brand-primary)] break-all"
                >
                  {store.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                <a
                  href={`https://wa.me/${store.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--brand-primary)]"
                >
                  {store.phone} (WhatsApp)
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                <span>{store.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                <span>{store.hours}</span>
              </li>
            </ul>
          </div>

          {/* Coluna 4: Pagamento & Segurança */}
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                Formas de Pagamento
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Pix (-5%)", "Visa", "Mastercard", "Elo", "Amex", "Boleto"].map(
                  (method) => (
                    <span
                      key={method}
                      className="inline-flex items-center gap-1 rounded-lg border border-[rgba(226,182,194,0.22)] bg-[#120E10] px-3 py-1.5 text-[11px] font-semibold text-[#EAE0E4]"
                    >
                      <CreditCard className="h-3 w-3 text-[var(--brand-primary)]" />
                      {method}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[rgba(226,182,194,0.18)] bg-[#110D0F] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
                <ShieldCheck className="h-4 w-4" />
                Compra 100% Segura
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#B8A6AD]">
                {store.exchangePolicy}
              </p>
            </div>
          </div>
        </div>

        {/* Rodapé inferior */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[rgba(226,182,194,0.14)] pt-8 text-xs text-[#9E8B93] sm:flex-row">
          <p>
            © {year}{" "}
            <strong className="text-white">{store.storeName}</strong> — Todos os
            direitos reservados.
          </p>
          <p className="inline-flex items-center gap-1.5">
            Feito com <Heart className="h-3.5 w-3.5 fill-[var(--brand-primary)] text-[var(--brand-primary)]" /> para mulheres que vestem sua força.
          </p>
        </div>
      </div>
    </footer>
  );
}
