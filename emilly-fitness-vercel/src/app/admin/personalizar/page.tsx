"use client";

import React, { useState } from "react";
import {
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/components/providers/store-provider";
import { THEME_PRESETS, DEFAULT_SITE_CONFIG } from "@/lib/default-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { HomeConfig, TestimonialItem, ThemeConfig } from "@/types";

export default function AdminCustomizePage() {
  const { config, saveConfigSection, uploadProductImage } = useStore();

  const [draftHome, setDraftHome] = useState<HomeConfig | null>(null);
  const [draftTheme, setDraftTheme] = useState<ThemeConfig | null>(null);
  const [draftTestimonials, setDraftTestimonials] = useState<
    TestimonialItem[] | null
  >(null);
  const [saving, setSaving] = useState(false);

  const home = draftHome ?? config.home;
  const theme = draftTheme ?? config.theme;
  const testimonials = draftTestimonials ?? config.testimonials;

  const setHome: React.Dispatch<React.SetStateAction<HomeConfig>> = (val) =>
    setDraftHome((prev) =>
      typeof val === "function" ? val(prev ?? config.home) : val
    );
  const setTheme: React.Dispatch<React.SetStateAction<ThemeConfig>> = (val) =>
    setDraftTheme((prev) =>
      typeof val === "function" ? val(prev ?? config.theme) : val
    );
  const setTestimonials: React.Dispatch<
    React.SetStateAction<TestimonialItem[]>
  > = (val) =>
    setDraftTestimonials((prev) =>
      typeof val === "function" ? val(prev ?? config.testimonials) : val
    );

  const handleUploadBanner = async (
    field: "heroImage" | "aboutImage",
    file?: File
  ) => {
    if (!file) return;
    const url = await uploadProductImage(file);
    if (url) {
      setHome((prev) => ({ ...prev, [field]: url }));
      toast.success("Imagem carregada! Clique em Salvar para aplicar.");
    }
  };

  const handleSaveHome = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await saveConfigSection("home", home);
    setDraftHome(null);
    setSaving(false);
  };

  const handleSaveTheme = async () => {
    setSaving(true);
    await saveConfigSection("theme", theme);
    setDraftTheme(null);
    setSaving(false);
  };

  const handleResetTheme = async () => {
    setDraftTheme(null);
    await saveConfigSection("theme", DEFAULT_SITE_CONFIG.theme);
  };

  const handleSaveTestimonials = async () => {
    setSaving(true);
    await saveConfigSection("testimonials", testimonials);
    setDraftTestimonials(null);
    setSaving(false);
  };

  const addTestimonial = () => {
    setTestimonials((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        name: "Nova Cliente",
        city: "São Paulo, SP",
        rating: 5,
        text: "Amei a qualidade e o brilho das peças da Emilly Fitness!",
        product: "Conjunto Coroa Rose",
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-primary)]">
          Identidade Visual
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
          Personalizar <span className="text-rose-metallic">Site</span>
        </h1>
        <p className="mt-1 text-sm text-[#B8A6AD]">
          Troque banners, textos da página inicial, depoimentos e cores do tema
          em tempo real.
        </p>
      </div>

      <Tabs defaultValue="home" className="w-full">
        <TabsList className="w-full max-w-xl">
          <TabsTrigger value="home">Banners & Textos</TabsTrigger>
          <TabsTrigger value="theme">Cores do Tema</TabsTrigger>
          <TabsTrigger value="testimonials">Depoimentos</TabsTrigger>
        </TabsList>

        {/* ABA: BANNERS & TEXTOS */}
        <TabsContent value="home">
          <form onSubmit={handleSaveHome} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Banner Principal (Hero)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-black">
                  <img
                    src={home.heroImage}
                    alt="Preview do Banner Principal"
                    className="h-52 w-full object-cover"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="hero-img">URL da Imagem do Banner</Label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline">
                        <Upload className="h-3.5 w-3.5" />
                        Enviar arquivo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            void handleUploadBanner("heroImage", e.target.files?.[0])
                          }
                        />
                      </label>
                    </div>
                    <Input
                      id="hero-img"
                      value={home.heroImage}
                      onChange={(e) =>
                        setHome({ ...home, heroImage: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="hero-badge">Etiqueta superior</Label>
                    <Input
                      id="hero-badge"
                      value={home.heroBadge}
                      onChange={(e) =>
                        setHome({ ...home, heroBadge: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero-title">Nome / Título principal</Label>
                    <Input
                      id="hero-title"
                      value={home.heroTitle}
                      onChange={(e) =>
                        setHome({ ...home, heroTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero-slogan">Slogan</Label>
                    <Input
                      id="hero-slogan"
                      value={home.heroSlogan}
                      onChange={(e) =>
                        setHome({ ...home, heroSlogan: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero-announcement">
                      Aviso da barra superior
                    </Label>
                    <Input
                      id="hero-announcement"
                      value={home.announcementText}
                      onChange={(e) =>
                        setHome({ ...home, announcementText: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="hero-sub">Subtítulo do Banner</Label>
                    <Textarea
                      id="hero-sub"
                      rows={2}
                      value={home.heroSubtitle}
                      onChange={(e) =>
                        setHome({ ...home, heroSubtitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero-cta1">Botão principal</Label>
                    <Input
                      id="hero-cta1"
                      value={home.heroPrimaryCta}
                      onChange={(e) =>
                        setHome({ ...home, heroPrimaryCta: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero-cta2">Botão secundário</Label>
                    <Input
                      id="hero-cta2"
                      value={home.heroSecondaryCta}
                      onChange={(e) =>
                        setHome({ ...home, heroSecondaryCta: e.target.value })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Seção &ldquo;Sobre a Emilly Fitness&rdquo;</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="about-img">URL da Foto Sobre</Label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline">
                      <Upload className="h-3.5 w-3.5" />
                      Enviar arquivo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleUploadBanner("aboutImage", e.target.files?.[0])
                        }
                      />
                    </label>
                  </div>
                  <Input
                    id="about-img"
                    value={home.aboutImage}
                    onChange={(e) =>
                      setHome({ ...home, aboutImage: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="about-sub">Chamada menor</Label>
                  <Input
                    id="about-sub"
                    value={home.aboutSubtitle}
                    onChange={(e) =>
                      setHome({ ...home, aboutSubtitle: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="about-title">Título</Label>
                  <Input
                    id="about-title"
                    value={home.aboutTitle}
                    onChange={(e) =>
                      setHome({ ...home, aboutTitle: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="about-desc">Primeiro parágrafo</Label>
                  <Textarea
                    id="about-desc"
                    rows={3}
                    value={home.aboutDescription}
                    onChange={(e) =>
                      setHome({ ...home, aboutDescription: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="about-story">Segundo parágrafo</Label>
                  <Textarea
                    id="about-story"
                    rows={3}
                    value={home.aboutStory}
                    onChange={(e) =>
                      setHome({ ...home, aboutStory: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="cta-title">Título do Banner Final</Label>
                  <Input
                    id="cta-title"
                    value={home.ctaTitle}
                    onChange={(e) =>
                      setHome({ ...home, ctaTitle: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="cta-sub">Texto do Banner Final</Label>
                  <Textarea
                    id="cta-sub"
                    rows={2}
                    value={home.ctaSubtitle}
                    onChange={(e) =>
                      setHome({ ...home, ctaSubtitle: e.target.value })
                    }
                  />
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

        {/* ABA: CORES DO TEMA */}
        <TabsContent value="theme">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-[var(--brand-primary)]" />
                  Paletas Prontas
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setTheme(preset.theme)}
                    className="rounded-2xl border border-white/15 bg-black/50 p-4 text-left transition-all hover:border-[var(--brand-primary)] cursor-pointer"
                  >
                    <div className="flex gap-1.5">
                      <span
                        className="h-6 w-6 rounded-full"
                        style={{ backgroundColor: preset.theme.primary }}
                      />
                      <span
                        className="h-6 w-6 rounded-full"
                        style={{ backgroundColor: preset.theme.secondary }}
                      />
                      <span
                        className="h-6 w-6 rounded-full"
                        style={{ backgroundColor: preset.theme.accent }}
                      />
                      <span
                        className="h-6 w-6 rounded-full"
                        style={{ backgroundColor: preset.theme.metallic }}
                      />
                    </div>
                    <p className="mt-3 text-xs font-semibold text-white">
                      {preset.name}
                    </p>
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cores Personalizadas</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {(
                  [
                    ["primary", "Rosa Dourado Claro"],
                    ["secondary", "Rosa Dourado Médio"],
                    ["accent", "Rosa Destaque"],
                    ["metallic", "Rosa Metálico"],
                    ["background", "Fundo Principal"],
                    ["surface", "Superfície de Cards"],
                  ] as [keyof ThemeConfig, string][]
                ).map(([key, label]) => (
                  <div
                    key={key}
                    className="flex items-center gap-3 rounded-2xl border border-white/12 bg-black/45 p-3.5"
                  >
                    <input
                      type="color"
                      value={theme[key]}
                      onChange={(e) =>
                        setTheme({ ...theme, [key]: e.target.value })
                      }
                      aria-label={label}
                      className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-white/20 bg-transparent p-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-white">{label}</p>
                      <Input
                        value={theme[key]}
                        onChange={(e) =>
                          setTheme({ ...theme, [key]: e.target.value })
                        }
                        className="mt-1 h-8 text-xs font-mono"
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Preview visual */}
            <div
              className="rounded-3xl border p-6 flex flex-wrap items-center justify-between gap-4"
              style={{
                backgroundColor: theme.surface,
                borderColor: `${theme.metallic}55`,
              }}
            >
              <div>
                <p
                  className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: theme.primary }}
                >
                  Pré-visualização
                </p>
                <p className="mt-1 text-2xl font-extrabold text-white">
                  Emilly Fitness —{" "}
                  <span style={{ color: theme.accent }}>Vista sua força!</span>
                </p>
              </div>
              <span
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-black"
                style={{
                  background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})`,
                }}
              >
                <Sparkles className="h-4 w-4" />
                Botão da Loja
              </span>
            </div>

            <div className="flex flex-wrap justify-between gap-3">
              <Button variant="outline" onClick={() => void handleResetTheme()}>
                <RotateCcw className="h-4 w-4" />
                Restaurar Padrão Oficial
              </Button>
              <Button size="lg" onClick={() => void handleSaveTheme()} disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? "Aplicando..." : "Aplicar Cores na Loja"}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* ABA: DEPOIMENTOS */}
        <TabsContent value="testimonials">
          <div className="space-y-5">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={addTestimonial}>
                <Plus className="h-4 w-4" />
                Adicionar Depoimento
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {testimonials.map((t, index) => (
                <Card key={t.id}>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--brand-primary)]">
                        Depoimento #{index + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-300"
                        onClick={() =>
                          setTestimonials((prev) =>
                            prev.filter((item) => item.id !== t.id)
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        value={t.name}
                        placeholder="Nome"
                        onChange={(e) =>
                          setTestimonials((prev) =>
                            prev.map((item) =>
                              item.id === t.id
                                ? { ...item, name: e.target.value }
                                : item
                            )
                          )
                        }
                      />
                      <Input
                        value={t.city}
                        placeholder="Cidade, UF"
                        onChange={(e) =>
                          setTestimonials((prev) =>
                            prev.map((item) =>
                              item.id === t.id
                                ? { ...item, city: e.target.value }
                                : item
                            )
                          )
                        }
                      />
                    </div>
                    <Input
                      value={t.product}
                      placeholder="Produto comprado"
                      onChange={(e) =>
                        setTestimonials((prev) =>
                          prev.map((item) =>
                            item.id === t.id
                              ? { ...item, product: e.target.value }
                              : item
                          )
                        )
                      }
                    />
                    <Textarea
                      rows={3}
                      value={t.text}
                      placeholder="Comentário da cliente..."
                      onChange={(e) =>
                        setTestimonials((prev) =>
                          prev.map((item) =>
                            item.id === t.id
                              ? { ...item, text: e.target.value }
                              : item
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
                onClick={() => void handleSaveTestimonials()}
                disabled={saving}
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
