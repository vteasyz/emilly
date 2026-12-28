import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina classes Tailwind resolvendo conflitos com segurança.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formata valores numéricos em Real Brasileiro (R$).
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number.isFinite(value) ? value : 0);
}

/**
 * Calcula valor da parcela sem juros.
 */
export function formatInstallment(value: number, installments = 6): string {
  const safeCount = Math.max(1, installments);
  return `${safeCount}x de ${formatCurrency(value / safeCount)} sem juros`;
}

/**
 * Calcula preço com desconto no Pix.
 */
export function calculatePixPrice(value: number, discountPercent = 5): number {
  const factor = Math.max(0, 1 - discountPercent / 100);
  return Math.round(value * factor * 100) / 100;
}

/**
 * Formata data ISO para padrão brasileiro legível.
 */
export function formatDateBR(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Gera identificador curto legível para exibição de pedidos.
 */
export function formatOrderCode(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return `#EF-${clean.slice(0, 6)}`;
}

/**
 * Mascara CEP brasileiro (00000-000).
 */
export function maskCep(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length > 5) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return digits;
}

/**
 * Mascara telefone/WhatsApp brasileiro.
 */
export function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}
