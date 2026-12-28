"use client";

import React, { useState } from "react";
import {
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/components/providers/store-provider";
import { DEFAULT_SITE_CONFIG, THEME_PRESETS } from "@/lib/default-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  CategoryShowcase,
  CouponItem,
  HomeConfig,
  TestimonialItem,
  ThemeConfig,
} from "@/types";

export default function AdminCustomizePage() {
  const { config, saveConfigSection, uploadProductImage } = useStore();

  const [draftHome, setDraftHome] = useState<HomeConfig | null>(null);
  const [draftTheme, setDraftTheme] = useState<ThemeConfig | null>(null);
  const [draftTestimonials, setDraftTestimonials] = useState<TestimonialItem[] | null>(null);
  const [draftCategories, setDraftCategories] = useState<CategoryShowcase[] | null>(null);
  const [draftCoupons, setDraftCoupons] = useState<CouponItem[] | null>(null);
  const [saving, setSaving] = useState(false);

  const home = draftHome ?? config.home;
  const theme = draftTheme ?? config.theme;
  const testimonials = draftTestimonials ?? config.testimonials;
  const categories = draftCategories ?? config.categories;
  const coupons = draftCoupons ?? config.coupons;

  const setHome: React.Dispatch<React.SetStateAction<HomeConfig>> = (val) =>
    setDraftHome((prev) =>
      typeof val === "function" ? val(prev ?? config.home) : val
    );
  const setTheme: React.Dispatch<React.SetStateAction<ThemeConfig>> = (val) =>
    setDraftTheme((prev) =>
      typeof val === "function" ? val(prev ?? config.theme) : val
    );
  const setTestimonials: React.Dispatch<React.SetStateAction<TestimonialItem[]>> = (val) =>
    setDraftTestimonials((prev) =>
      typeof val === "function" ? val(prev ?? config.testimonials) : val
    );
  const setCategories: React.Dispatch<React.SetStateAction<CategoryShowcase[]>> = (val) =>
    setDraftCategories((prev) =>
      typeof val === "function" ? val(prev ?? config.categories) : val
    );
  const setCoupons: React.Dispatch<React.SetStateAction<CouponItem[]>> = (val) =>
    setDraftCoupons((prev) =>
      typeof val === "function" ? val(prev ?? config.coupons) : val
    );

  const handleUploadBanner = async (field: "heroImage" | "aboutImage", file?: File) => {
    if (!file) return;
    const url = await uploadProductImage(file);
    if (url) {
      setHome((prev) => ({ ...prev, [field]: url }));
      toast.success("Imagem carregada! Clique em Salvar para aplicar.");
    }
  };

  const handleUploadCategoryImage = async (index: number, file?: File) => {
    if (!file) return;
    const url = await uploadProductImage(file);
    if (url) {
      setCategories((prev) =>
        prev.map((c, idx) => (idx === index ? { ...c, image: url } : c))
      );
      toast.success("Imagem da categoria carregada!");
    }
  };

  const saveSection = async <K extends keyof typeof config>(
    key: K,
    value: (typeof config)[K],
    reset: () => void
  ) => {
    setSaving(true);
    await saveConfigSection(key, value);
    reset();
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
          Identidade Visual & Conversão
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-3xl">
          Personalizar <span className="text-rose-metallic">Site</span>
        </h1>
        <p className="mt-1 text-sm text-[#6E5D64]">
          Edite textos, banners, categorias, cupons de desconto, depoimentos e
          cores em tempo real.
        </p>
      </div>

      <Tabs defaultValue="home" className="w-full">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="home">Banners & Textos</TabsTrigger>
          <TabsTrigger value="categories">Categorias</TabsTrigger>
          <TabsTrigger value="coupons">Cupons</TabsTrigger>
          <TabsTrigger value="theme">Cores do Tema</TabsTrigger>
          <TabsTrigger value="testimonials">Depoimentos</TabsTrigger>
        </TabsList>

        {/* BANNERS & TEXTOS */}
        <TabsContent value="home">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void saveSection("home", home, () => setDraftHome(null));
            }}
            className="space-y-5"
          >
            <Card>
              <CardHeader>
                <CardTitle>Banner Principal e Mensagem do WhatsApp</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-[rgba(216,117,154,0.2)] bg-[#FFF0F5]">
                  <img
                    src={home.heroImage}
                    alt="Preview do Banner"
                    className="h-48 w-full object-cover object-[72%_20%]"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="hero-img">URL da Imagem do Banner</Label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[var(--brand-accent)] hover:underline">
                        <Upload className="h-3.5 w-3.5" />
                        Enviar foto
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => void handleUploadBanner("heroImage", e.target.files?.[0])}
                        />
                      </label>
                    </div>
                    <Input id="hero-img" value={home.heroImage} onChange={(e) => setHome({ ...home, heroImage: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Etiqueta superior</Label>
                    <Input value={home.heroBadge} onChange={(e) => setHome({ ...home, heroBadge: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Título principal</Label>
                    <Input value={home.heroTitle} onChange={(e) => setHome({ ...home, heroTitle: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Slogan</Label>
                    <Input value={home.heroSlogan} onChange={(e) => setHome({ ...home, heroSlogan: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Botão principal</Label>
                    <Input value={home.heroPrimaryCta} onChange={(e) => setHome({ ...home, heroPrimaryCta: e.target.value })} />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Subtítulo do Banner</Label>
                    <Textarea rows={2} value={home.heroSubtitle} onChange={(e) => setHome({ ...home, heroSubtitle: e.target.value })} />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Aviso da barra superior</Label>
                    <Input value={home.announcementText} onChange={(e) => setHome({ ...home, announcementText: e.target.value })} />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Saudação automática do botão flutuante do WhatsApp</Label>
                    <Input value={home.whatsappGreeting} onChange={(e) => setHome({ ...home, whatsappGreeting: e.target.value })} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Seção &ldquo;Sobre&rdquo; e Chamada Final</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <Label>Foto da seção Sobre</Label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[var(--brand-accent)] hover:underline">
                      <Upload className="h-3.5 w-3.5" />
                      Enviar foto
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => void handleUploadBanner("aboutImage", e.target.files?.[0])}
                      />
                    </label>
                  </div>
                  <Input value={home.aboutImage} onChange={(e) => setHome({ ...home, aboutImage: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Subtítulo</Label>
                  <Input value={home.aboutSubtitle} onChange={(e) => setHome({ ...home, aboutSubtitle: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Título</Label>
                  <Input value={home.aboutTitle} onChange={(e) => setHome({ ...home, aboutTitle: e.target.value })} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Primeiro parágrafo</Label>
                  <Textarea rows={2} value={home.aboutDescription} onChange={(e) => setHome({ ...home, aboutDescription: e.target.value })} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Segundo parágrafo</Label>
                  <Textarea rows={2} value={home.aboutStory} onChange={(e) => setHome({ ...home, aboutStory: e.target.value })} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Título do Banner Final</Label>
                  <Input value={home.ctaTitle} onChange={(e) => setHome({ ...home, ctaTitle: e.target.value })} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Texto do Banner Final</Label>
                  <Textarea rows={2} value={home.ctaSubtitle} onChange={(e) => setHome({ ...home, ctaSubtitle: e.target.value })} />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? "Salvando..." : "Salvar Textos e Banners"}
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* CATEGORIAS DA HOME */}
        <TabsContent value="categories">
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCategories((prev) => [
                    ...prev,
                    {
                      name: "Nova Categoria",
                      description: "Descrição curta",
                      image: "/images/product-conjunto-coroa.jpg",
                      badge: "",
                    },
                  ])
                }
              >
                <Plus className="h-4 w-4" />
                Adicionar Categoria
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {categories.map((cat, idx) => (
                <Card key={`${cat.name}-${idx}`}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--brand-accent)]">
                        Categoria #{idx + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-600"
                        onClick={() =>
                          setCategories((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex gap-3 items-center">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover object-top bg-[#FFF0F5]"
                      />
                      <div className="flex-1 space-y-2">
                        <Input
                          value={cat.name}
                          placeholder="Nome"
                          onChange={(e) =>
                            setCategories((prev) =>
                              prev.map((c, i) => (i === idx ? { ...c, name: e.target.value } : c))
                            )
                          }
                        />
                        <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[var(--brand-accent)] hover:underline">
                          <Upload className="h-3.5 w-3.5" />
                          Trocar foto
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => void handleUploadCategoryImage(idx, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>
                    <Input
                      value={cat.description}
                      placeholder="Descrição curta"
                      onChange={(e) =>
                        setCategories((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, description: e.target.value } : c))
                        )
                      }
                    />
                    <Input
                      value={cat.badge ?? ""}
                      placeholder="Etiqueta (opcional, ex.: Mais Vendidos)"
                      onChange={(e) =>
                        setCategories((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, badge: e.target.value } : c))
                        )
                      }
                    />
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                size="lg"
                disabled={saving}
                onClick={() => void saveSection("categories", categories, () => setDraftCategories(null))}
              >
                <Save className="h-4 w-4" />
                Salvar Categorias
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* CUPONS DE DESCONTO */}
        <TabsContent value="coupons">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-[#6E5D64]">
                Os cupons ativos funcionam direto na sacola (`/carrinho`) e já vão
                calculados na mensagem do WhatsApp!
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCoupons((prev) => [
                    ...prev,
                    {
                      id: `c-${Date.now()}`,
                      code: "PROMO10",
                      percent: 10,
                      active: true,
                      description: "Desconto especial",
                    },
                  ])
                }
              >
                <Plus className="h-4 w-4" />
                Novo Cupom
              </Button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {coupons.map((cp) => (
                <Card key={cp.id}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[var(--brand-accent)]">
                        <Tag className="h-4 w-4" />
                        {cp.code}
                      </span>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={cp.active}
                          onCheckedChange={(v) =>
                            setCoupons((prev) =>
                              prev.map((item) => (item.id === cp.id ? { ...item, active: v } : item))
                            )
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600"
                          onClick={() => setCoupons((prev) => prev.filter((item) => item.id !== cp.id))}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Input
                        value={cp.code}
                        placeholder="CÓDIGO"
                        onChange={(e) =>
                          setCoupons((prev) =>
                            prev.map((item) =>
                              item.id === cp.id ? { ...item, code: e.target.value.toUpperCase() } : item
                            )
                          )
                        }
                      />
                      <Input
                        type="number"
                        min="1"
                        max="80"
                        value={cp.percent}
                        placeholder="% desconto"
                        onChange={(e) =>
                          setCoupons((prev) =>
                            prev.map((item) =>
                              item.id === cp.id ? { ...item, percent: Number(e.target.value) } : item
                            )
                          )
                        }
                      />
                    </div>
                    <Input
                      value={cp.description ?? ""}
                      placeholder="Descrição interna"
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item) =>
                            item.id === cp.id ? { ...item, description: e.target.value } : item
                          )
                        )
                      }
                    />
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                size="lg"
                disabled={saving}
                onClick={() => void saveSection("coupons", coupons, () => setDraftCoupons(null))}
              >
                <Save className="h-4 w-4" />
                Salvar Cupons
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* CORES DO TEMA */}
        <TabsContent value="theme">
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-[var(--brand-primary)]" />
                  Paletas Claras Prontas
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setTheme(preset.theme)}
                    className="rounded-2xl border border-[rgba(216,117,154,0.22)] bg-[#FFF9FB] p-4 text-left transition-all hover:border-[var(--brand-primary)] cursor-pointer"
                  >
                    <div className="flex gap-1.5">
                      <span className="h-6 w-6 rounded-full border border-black/10" style={{ backgroundColor: preset.theme.primary }} />
                      <span className="h-6 w-6 rounded-full border border-black/10" style={{ backgroundColor: preset.theme.secondary }} />
                      <span className="h-6 w-6 rounded-full border border-black/10" style={{ backgroundColor: preset.theme.accent }} />
                      <span className="h-6 w-6 rounded-full border border-black/10" style={{ backgroundColor: preset.theme.background }} />
                    </div>
                    <p className="mt-2.5 text-xs font-bold text-[#1F171A]">{preset.name}</p>
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Cores Personalizadas</CardTitle></CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(
                  [
                    ["primary", "Cor Principal (Botões)"],
                    ["secondary", "Rosa Suave"],
                    ["accent", "Cor de Destaque"],
                    ["metallic", "Bordas Metálicas"],
                    ["background", "Fundo da Página"],
                    ["surface", "Fundo dos Cards"],
                  ] as [keyof ThemeConfig, string][]
                ).map(([key, label]) => (
                  <div
                    key={key}
                    className="flex items-center gap-3 rounded-2xl border border-[rgba(216,117,154,0.18)] bg-[#FFF9FB] p-3"
                  >
                    <input
                      type="color"
                      value={theme[key]}
                      onChange={(e) => setTheme({ ...theme, [key]: e.target.value })}
                      aria-label={label}
                      className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-black/15 bg-white p-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#1F171A]">{label}</p>
                      <Input
                        value={theme[key]}
                        onChange={(e) => setTheme({ ...theme, [key]: e.target.value })}
                        className="mt-1 h-8 text-xs font-mono"
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border p-6"
              style={{ backgroundColor: theme.background, borderColor: `${theme.metallic}` }}
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: theme.accent }}>
                  Pré-visualização
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#1F171A]">
                  Emilly Fitness —{" "}
                  <span style={{ color: theme.primary }}>Vista sua força!</span>
                </p>
              </div>
              <span
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}
              >
                <Sparkles className="h-4 w-4" />
                Botão da Loja
              </span>
            </div>

            <div className="flex flex-wrap justify-between gap-3">
              <Button
                variant="outline"
                onClick={() => void saveSection("theme", DEFAULT_SITE_CONFIG.theme, () => setDraftTheme(null))}
              >
                <RotateCcw className="h-4 w-4" />
                Restaurar Tema Claro Oficial
              </Button>
              <Button
                size="lg"
                disabled={saving}
                onClick={() => void saveSection("theme", theme, () => setDraftTheme(null))}
              >
                <Save className="h-4 w-4" />
                {saving ? "Aplicando..." : "Aplicar Cores na Loja"}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* DEPOIMENTOS */}
        <TabsContent value="testimonials">
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setTestimonials((prev) => [
                    ...prev,
                    {
                      id: `t-${Date.now()}`,
                      name: "Nova Cliente",
                      city: "São Paulo, SP",
                      rating: 5,
                      text: "Amei a qualidade e o atendimento no WhatsApp da Emilly Fitness!",
                      product: "Conjunto Coroa Rose",
                    },
                  ])
                }
              >
                <Plus className="h-4 w-4" />
                Adicionar Depoimento
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {testimonials.map((t, index) => (
                <Card key={t.id}>
                  <CardContent className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--brand-accent)]">
                        Depoimento #{index + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-600"
                        onClick={() => setTestimonials((prev) => prev.filter((item) => item.id !== t.id))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Input
                        value={t.name}
                        placeholder="Nome"
                        onChange={(e) =>
                          setTestimonials((prev) =>
                            prev.map((item) => (item.id === t.id ? { ...item, name: e.target.value } : item))
                          )
                        }
                      />
                      <Input
                        value={t.city}
                        placeholder="Cidade, UF"
                        onChange={(e) =>
                          setTestimonials((prev) =>
                            prev.map((item) => (item.id === t.id ? { ...item, city: e.target.value } : item))
                          )
                        }
                      />
                    </div>
                    <Input
                      value={t.product}
                      placeholder="Produto comprado"
                      onChange={(e) =>
                        setTestimonials((prev) =>
                          prev.map((item) => (item.id === t.id ? { ...item, product: e.target.value } : item))
                        )
                      }
                    />
                    <Textarea
                      rows={3}
                      value={t.text}
                      placeholder="Comentário da cliente..."
                      onChange={(e) =>
                        setTestimonials((prev) =>
                          prev.map((item) => (item.id === t.id ? { ...item, text: e.target.value } : item))
                        )
                      }
                    />
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                size="lg"
                disabled={saving}
                onClick={() => void saveSection("testimonials", testimonials, () => setDraftTestimonials(null))}
              >
                <Save className="h-4 w-4" />
                Salvar Depoimentos
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
