"use client";

import { MessageCircle } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { buildWhatsAppUrl } from "@/lib/utils";

export function WhatsAppFloat() {
  const { config } = useStore();
  const url = buildWhatsAppUrl(
    config.store.whatsapp,
    config.home.whatsappGreeting ||
      `Olá, ${config.store.storeName}! Vim pelo site e gostaria de atendimento.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label="Falar com a Emilly Fitness no WhatsApp"
      className="fixed bottom-5 right-4 z-30 flex h-14 items-center gap-2.5 rounded-full bg-[#1FBF5B] px-4 text-white transition-transform hover:scale-105 active:scale-95 animate-wa-pulse sm:bottom-6 sm:right-6 sm:px-5"
    >
      <MessageCircle className="h-6 w-6 fill-white text-[#1FBF5B]" />
      <span className="hidden text-sm font-bold sm:inline">Atendimento</span>
    </a>
  );
}
