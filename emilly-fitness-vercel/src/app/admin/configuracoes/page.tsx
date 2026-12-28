"use client";

import React, { useState } from "react";
import { Save, Store, Truck } from "lucide-react";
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
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-primary)]">
          Operação
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
          Configurações da <span className="text-rose-metallic">Loja</span>
        </h1>
        <p className="mt-1 text-sm text-[#B8A6AD]">
          Atualize dados de contato, redes sociais e regras de frete da Emilly
          Fitness.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5 text-[var(--brand-primary)]" />
            Dados da Loja e Contato
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="st-name">Nome da Marca</Label>
            <Input
              id="st-name"
              value={store.storeName}
              onChange={(e) => setStore({ ...store, storeName: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-cnpj">CNPJ</Label>
            <Input
              id="st-cnpj"
              value={store.cnpj}
              onChange={(e) => setStore({ ...store, cnpj: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-email">E-mail de contato</Label>
            <Input
              id="st-email"
              type="email"
              value={store.email}
              onChange={(e) => setStore({ ...store, email: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-phone">Telefone exibido</Label>
            <Input
              id="st-phone"
              value={store.phone}
              onChange={(e) => setStore({ ...store, phone: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-wa">WhatsApp (somente números com DDI)</Label>
            <Input
              id="st-wa"
              value={store.whatsapp}
              onChange={(e) => setStore({ ...store, whatsapp: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-hours">Horário de atendimento</Label>
            <Input
              id="st-hours"
              value={store.hours}
              onChange={(e) => setStore({ ...store, hours: e.target.value })}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="st-addr">Endereço</Label>
            <Input
              id="st-addr"
              value={store.address}
              onChange={(e) => setStore({ ...store, address: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-ig">Instagram</Label>
            <Input
              id="st-ig"
              value={store.instagram}
              onChange={(e) => setStore({ ...store, instagram: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-tt">TikTok</Label>
            <Input
              id="st-tt"
              value={store.tiktok}
              onChange={(e) => setStore({ ...store, tiktok: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-fb">Facebook</Label>
            <Input
              id="st-fb"
              value={store.facebook}
              onChange={(e) => setStore({ ...store, facebook: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-yt">YouTube</Label>
            <Input
              id="st-yt"
              value={store.youtube}
              onChange={(e) => setStore({ ...store, youtube: e.target.value })}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="st-delivery">Informações de Entrega</Label>
            <Textarea
              id="st-delivery"
              rows={2}
              value={store.deliveryInfo}
              onChange={(e) =>
                setStore({ ...store, deliveryInfo: e.target.value })
              }
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="st-exchange">Política de Troca</Label>
            <Textarea
              id="st-exchange"
              rows={2}
              value={store.exchangePolicy}
              onChange={(e) =>
                setStore({ ...store, exchangePolicy: e.target.value })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-[var(--brand-primary)]" />
            Regras de Frete e Pagamento
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="sh-free">Frete grátis a partir de (R$)</Label>
            <Input
              id="sh-free"
              type="number"
              min="0"
              step="1"
              value={shipping.freeShippingThreshold}
              onChange={(e) =>
                setShipping({
                  ...shipping,
                  freeShippingThreshold: Number(e.target.value),
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sh-std">Taxa Frete Padrão (R$)</Label>
            <Input
              id="sh-std"
              type="number"
              min="0"
              step="0.1"
              value={shipping.standardRate}
              onChange={(e) =>
                setShipping({
                  ...shipping,
                  standardRate: Number(e.target.value),
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sh-exp">Taxa Frete Expresso (R$)</Label>
            <Input
              id="sh-exp"
              type="number"
              min="0"
              step="0.1"
              value={shipping.expressRate}
              onChange={(e) =>
                setShipping({
                  ...shipping,
                  expressRate: Number(e.target.value),
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sh-std-days">Prazo Padrão</Label>
            <Input
              id="sh-std-days"
              value={shipping.standardDays}
              onChange={(e) =>
                setShipping({ ...shipping, standardDays: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sh-exp-days">Prazo Expresso</Label>
            <Input
              id="sh-exp-days"
              value={shipping.expressDays}
              onChange={(e) =>
                setShipping({ ...shipping, expressDays: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sh-pix">Desconto no Pix (%)</Label>
            <Input
              id="sh-pix"
              type="number"
              min="0"
              max="50"
              value={shipping.pixDiscountPercent}
              onChange={(e) =>
                setShipping({
                  ...shipping,
                  pixDiscountPercent: Number(e.target.value),
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sh-inst">Máximo de parcelas sem juros</Label>
            <Input
              id="sh-inst"
              type="number"
              min="1"
              max="12"
              value={shipping.maxInstallments}
              onChange={(e) =>
                setShipping({
                  ...shipping,
                  maxInstallments: Math.max(1, Number(e.target.value)),
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Salvando..." : "Salvar Todas as Configurações"}
        </Button>
      </div>
    </form>
  );
}
