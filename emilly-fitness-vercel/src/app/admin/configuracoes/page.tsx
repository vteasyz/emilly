"use client";

import React, { useState } from "react";
import { MessageCircle, Save, Store, Truck } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ShippingConfig, StoreInfoConfig } from "@/types";

export default function AdminSettingsPage() {
  const { config, saveConfigSection } = useStore();
  const [draftStore, setDraftStore] = useState<StoreInfoConfig | null>(null);
  const [draftShipping, setDraftShipping] = useState<ShippingConfig | null>(null);
  const [saving, setSaving] = useState(false);

  const store = draftStore ?? config.store;
  const shipping = draftShipping ?? config.shipping;
  const setStore = (next: StoreInfoConfig) => setDraftStore(next);
  const setShipping = (next: ShippingConfig) => setDraftShipping(next);

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await saveConfigSection("store", store);
    await saveConfigSection("shipping", shipping);
    setDraftStore(null);
    setDraftShipping(null);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSaveAll} className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
          Operação & Atendimento
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-3xl">
          Configurações da <span className="text-rose-metallic">Loja</span>
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-emerald-600" />
            WhatsApp de Atendimento (Vendas)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="st-wa">Número do WhatsApp (com DDI 55)</Label>
            <Input
              id="st-wa"
              value={store.whatsapp}
              onChange={(e) => setStore({ ...store, whatsapp: e.target.value })}
              placeholder="5511999999999"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-phone">Telefone exibido no site</Label>
            <Input
              id="st-phone"
              value={store.phone}
              onChange={(e) => setStore({ ...store, phone: e.target.value })}
              placeholder="(11) 99999-9999"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="st-wa-note">Mensagem final padrão no pedido do WhatsApp</Label>
            <Textarea
              id="st-wa-note"
              rows={2}
              value={store.whatsappOrderNote}
              onChange={(e) => setStore({ ...store, whatsappOrderNote: e.target.value })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5 text-[var(--brand-primary)]" />
            Dados da Loja e Redes Sociais
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Nome da Marca</Label>
            <Input value={store.storeName} onChange={(e) => setStore({ ...store, storeName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>CNPJ</Label>
            <Input value={store.cnpj} onChange={(e) => setStore({ ...store, cnpj: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>E-mail de contato</Label>
            <Input type="email" value={store.email} onChange={(e) => setStore({ ...store, email: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Horário de atendimento</Label>
            <Input value={store.hours} onChange={(e) => setStore({ ...store, hours: e.target.value })} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Endereço</Label>
            <Input value={store.address} onChange={(e) => setStore({ ...store, address: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Instagram</Label>
            <Input value={store.instagram} onChange={(e) => setStore({ ...store, instagram: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>TikTok</Label>
            <Input value={store.tiktok} onChange={(e) => setStore({ ...store, tiktok: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Facebook</Label>
            <Input value={store.facebook} onChange={(e) => setStore({ ...store, facebook: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>YouTube</Label>
            <Input value={store.youtube} onChange={(e) => setStore({ ...store, youtube: e.target.value })} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Informações de Entrega</Label>
            <Textarea rows={2} value={store.deliveryInfo} onChange={(e) => setStore({ ...store, deliveryInfo: e.target.value })} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Política de Troca</Label>
            <Textarea rows={2} value={store.exchangePolicy} onChange={(e) => setStore({ ...store, exchangePolicy: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-[var(--brand-primary)]" />
            Regras de Frete e Desconto Pix
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Frete grátis a partir de (R$)</Label>
            <Input
              type="number"
              min="0"
              step="1"
              value={shipping.freeShippingThreshold}
              onChange={(e) => setShipping({ ...shipping, freeShippingThreshold: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Taxa Frete Padrão (R$)</Label>
            <Input
              type="number"
              min="0"
              step="0.1"
              value={shipping.standardRate}
              onChange={(e) => setShipping({ ...shipping, standardRate: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Taxa Frete Expresso (R$)</Label>
            <Input
              type="number"
              min="0"
              step="0.1"
              value={shipping.expressRate}
              onChange={(e) => setShipping({ ...shipping, expressRate: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Prazo Padrão</Label>
            <Input value={shipping.standardDays} onChange={(e) => setShipping({ ...shipping, standardDays: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Prazo Expresso</Label>
            <Input value={shipping.expressDays} onChange={(e) => setShipping({ ...shipping, expressDays: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Desconto no Pix (%)</Label>
            <Input
              type="number"
              min="0"
              max="50"
              value={shipping.pixDiscountPercent}
              onChange={(e) => setShipping({ ...shipping, pixDiscountPercent: Number(e.target.value) })}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Salvando..." : "Salvar Configurações"}
        </Button>
      </div>
    </form>
  );
}
