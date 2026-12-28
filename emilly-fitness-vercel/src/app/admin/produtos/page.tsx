"use client";

import React, { useMemo, useState } from "react";
import {
  Copy,
  Minus,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AVAILABLE_SIZES,
  PRESET_COLORS,
  STORE_CATEGORIES,
} from "@/lib/supabase/config";
import type { ProductColor, Produto } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";

interface ProductFormState {
  nome: string;
  descricao: string;
  preco: string;
  preco_original: string;
  categoria: string;
  estoque: string;
  imagensText: string;
  tamanhos: string[];
  cores: ProductColor[];
  destaque: boolean;
  ativo: boolean;
}

const EMPTY_FORM: ProductFormState = {
  nome: "",
  descricao: "",
  preco: "",
  preco_original: "",
  categoria: "Conjuntos",
  estoque: "10",
  imagensText: "/images/product-conjunto-coroa.jpg",
  tamanhos: ["P", "M", "G"],
  cores: [{ name: "Preto Absoluto", hex: "#0F0E0F" }],
  destaque: false,
  ativo: true,
};

export default function AdminProductsPage() {
  const {
    products,
    config,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
  } = useStore();

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("todas");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [customColorName, setCustomColorName] = useState("");
  const [customColorHex, setCustomColorHex] = useState("#D8759A");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>([
      ...STORE_CATEGORIES,
      ...config.categories.map((c) => c.name),
      ...products.map((p) => p.categoria),
    ]);
    return Array.from(set).filter(Boolean);
  }, [config.categories, products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "todas" && p.categoria !== catFilter) return false;
      if (q && !`${p.nome} ${p.categoria}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, query, catFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: Produto) => {
    setEditingId(p.id);
    setForm({
      nome: p.nome,
      descricao: p.descricao,
      preco: String(p.preco),
      preco_original: p.preco_original ? String(p.preco_original) : "",
      categoria: p.categoria,
      estoque: String(p.estoque),
      imagensText: p.imagens.join("\n"),
      tamanhos: [...p.tamanhos],
      cores: [...p.cores],
      destaque: Boolean(p.destaque),
      ativo: p.ativo !== false,
    });
    setModalOpen(true);
  };

  const handleDuplicate = async (p: Produto) => {
    await createProduct({
      nome: `${p.nome} (Cópia)`,
      descricao: p.descricao,
      preco: p.preco,
      preco_original: p.preco_original ?? null,
      categoria: p.categoria,
      estoque: p.estoque,
      imagens: [...p.imagens],
      tamanhos: [...p.tamanhos],
      cores: [...p.cores],
      destaque: false,
      ativo: true,
    });
  };

  const handleQuickStock = async (p: Produto, delta: number) => {
    const next = Math.max(0, p.estoque + delta);
    await updateProduct(p.id, { estoque: next });
  };

  const toggleSize = (sz: string) => {
    setForm((prev) => ({
      ...prev,
      tamanhos: prev.tamanhos.includes(sz)
        ? prev.tamanhos.filter((s) => s !== sz)
        : [...prev.tamanhos, sz],
    }));
  };

  const togglePresetColor = (color: ProductColor) => {
    setForm((prev) => {
      const exists = prev.cores.some((c) => c.name === color.name);
      return {
        ...prev,
        cores: exists
          ? prev.cores.filter((c) => c.name !== color.name)
          : [...prev.cores, color],
      };
    });
  };

  const addCustomColor = () => {
    const name = customColorName.trim();
    if (!name) return;
    if (form.cores.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      toast.error("Essa cor já está na lista.");
      return;
    }
    setForm((prev) => ({
      ...prev,
      cores: [...prev.cores, { name, hex: customColorHex }],
    }));
    setCustomColorName("");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await uploadProductImage(file);
    setUploading(false);
    if (url) {
      setForm((prev) => ({
        ...prev,
        imagensText: [prev.imagensText.trim(), url].filter(Boolean).join("\n"),
      }));
      toast.success("Imagem enviada!");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const preco = Number(form.preco.replace(",", "."));
    const precoOriginal = form.preco_original
      ? Number(form.preco_original.replace(",", "."))
      : null;
    const estoque = Math.max(0, Math.floor(Number(form.estoque || 0)));
    const imagens = form.imagensText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (!form.nome.trim() || !Number.isFinite(preco) || preco < 0) {
      toast.error("Informe um nome válido e preço numérico.");
      return;
    }
    if (form.tamanhos.length === 0) {
      toast.error("Selecione pelo menos um tamanho disponível.");
      return;
    }

    const payload = {
      nome: form.nome.trim(),
      descricao: form.descricao.trim(),
      preco,
      preco_original:
        precoOriginal && precoOriginal > preco ? precoOriginal : null,
      categoria: form.categoria,
      estoque,
      imagens: imagens.length > 0 ? imagens : ["/images/product-conjunto-coroa.jpg"],
      tamanhos: form.tamanhos,
      cores:
        form.cores.length > 0
          ? form.cores
          : [{ name: "Preto Absoluto", hex: "#0F0E0F" }],
      destaque: form.destaque,
      ativo: form.ativo,
    };

    setSaving(true);
    if (editingId) {
      await updateProduct(editingId, payload);
    } else {
      await createProduct(payload);
    }
    setSaving(false);
    setModalOpen(false);
  };

  const handleDelete = async (p: Produto) => {
    if (!window.confirm(`Deseja realmente excluir "${p.nome}"?`)) return;
    await deleteProduct(p.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-accent)]">
            Catálogo
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1F171A] sm:text-3xl">
            Gestão de <span className="text-rose-metallic">Produtos</span>
          </h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Novo Produto
        </Button>
      </div>

      {/* Busca + Filtro por categoria */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome ou categoria..."
            className="pl-10"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-11 rounded-xl border border-[rgba(216,117,154,0.28)] bg-white px-4 text-sm font-medium text-[#1F171A] focus:border-[var(--brand-primary)] focus:outline-none cursor-pointer"
        >
          <option value="todas">Todas as categorias</option>
          {categoryOptions.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Tabela */}
      <div className="rounded-2xl card-emilly overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-[rgba(216,117,154,0.16)] bg-[#FFF5F9] text-xs uppercase tracking-wider text-[#6E5D64]">
              <tr>
                <th className="px-5 py-3.5">Produto</th>
                <th className="px-4 py-3.5">Categoria</th>
                <th className="px-4 py-3.5">Preço</th>
                <th className="px-4 py-3.5">Estoque Rápido</th>
                <th className="px-4 py-3.5">Tamanhos</th>
                <th className="px-5 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(216,117,154,0.12)]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FFF9FB]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.imagens[0] ?? "/images/product-conjunto-coroa.jpg"}
                        alt={p.nome}
                        className="h-14 w-12 shrink-0 rounded-lg object-cover object-top bg-[#FFF0F5]"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#1F171A]">{p.nome}</p>
                        <div className="mt-1 flex items-center gap-1.5">
                          {p.destaque && (
                            <Badge variant="solid" className="text-[9px] px-2 py-0.5">
                              <Sparkles className="h-2.5 w-2.5" />
                              Destaque
                            </Badge>
                          )}
                          {p.ativo === false && (
                            <Badge variant="destructive" className="text-[9px] px-2 py-0.5">
                              Oculto
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#4A3B41]">{p.categoria}</td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-[var(--brand-accent)]">
                      {formatCurrency(p.preco)}
                    </span>
                    {p.preco_original && (
                      <span className="block text-[11px] text-[#9A888F] line-through">
                        {formatCurrency(p.preco_original)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center gap-1 rounded-full border border-[rgba(216,117,154,0.25)] bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => void handleQuickStock(p, -1)}
                        aria-label="Diminuir estoque"
                        className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#FFF0F5] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[36px] text-center text-xs font-bold">
                        {p.estoque}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleQuickStock(p, 1)}
                        aria-label="Aumentar estoque"
                        className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#FFF0F5] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#5A474F]">
                    {p.tamanhos.join(", ")}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Duplicar produto"
                        aria-label={`Duplicar ${p.nome}`}
                        onClick={() => void handleDuplicate(p)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Editar produto"
                        aria-label={`Editar ${p.nome}`}
                        onClick={() => openEdit(p)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Excluir produto"
                        aria-label={`Excluir ${p.nome}`}
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => void handleDelete(p)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Criar / Editar */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Editar Produto" : "Adicionar Novo Produto"}
            </DialogTitle>
            <DialogDescription>
              As alterações aparecem imediatamente na loja Emilly Fitness.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prod-nome">Nome do produto *</Label>
                <Input
                  id="prod-nome"
                  required
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  placeholder="Ex.: Conjunto Coroa Rose"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prod-desc">Descrição completa</Label>
                <Textarea
                  id="prod-desc"
                  rows={3}
                  value={form.descricao}
                  onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                  placeholder="Tecido, compressão, diferenciais e modelagem..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-preco">Preço (R$) *</Label>
                <Input
                  id="prod-preco"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.preco}
                  onChange={(e) => setForm({ ...form, preco: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-preco-orig">Preço original (riscado)</Label>
                <Input
                  id="prod-preco-orig"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.preco_original}
                  onChange={(e) =>
                    setForm({ ...form, preco_original: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-cat">Categoria</Label>
                <select
                  id="prod-cat"
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                  className="flex h-11 w-full rounded-xl border border-[rgba(216,117,154,0.28)] bg-white px-4 text-sm text-[#1F171A] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-estoque">Estoque (un.)</Label>
                <Input
                  id="prod-estoque"
                  type="number"
                  min="0"
                  value={form.estoque}
                  onChange={(e) => setForm({ ...form, estoque: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="prod-imgs">URLs das Fotos (1 por linha)</Label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[var(--brand-accent)] hover:underline">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Enviando..." : "Enviar do computador"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
              <Textarea
                id="prod-imgs"
                rows={3}
                value={form.imagensText}
                onChange={(e) => setForm({ ...form, imagensText: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Tamanhos disponíveis</Label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SIZES.map((sz) => {
                  const active = form.tamanhos.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={cn(
                        "h-9 min-w-[46px] rounded-xl border px-3 text-xs font-bold transition-all cursor-pointer",
                        active
                          ? "border-transparent bg-rose-gradient text-white"
                          : "border-[rgba(216,117,154,0.28)] bg-white text-[#3B2E34]"
                      )}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <Label>Cores disponíveis</Label>
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map((color) => {
                  const active = form.cores.some((c) => c.name === color.name);
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => togglePresetColor(color)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                        active
                          ? "border-[var(--brand-primary)] bg-[#FFF0F5] text-[#1F171A] font-semibold"
                          : "border-[rgba(216,117,154,0.22)] bg-white text-[#5A474F]"
                      )}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: color.hex }}
                      />
                      {color.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="color"
                  value={customColorHex}
                  onChange={(e) => setCustomColorHex(e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-[rgba(216,117,154,0.3)] bg-white p-1"
                  aria-label="Cor personalizada"
                />
                <Input
                  value={customColorName}
                  onChange={(e) => setCustomColorName(e.target.value)}
                  placeholder="Outra cor (ex.: Vinho)"
                  className="h-10 flex-1 min-w-[160px]"
                />
                <Button type="button" variant="outline" size="sm" onClick={addCustomColor}>
                  Adicionar
                </Button>
              </div>

              {form.cores.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {form.cores.map((c) => (
                    <span
                      key={c.name}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-2.5 py-1 text-[11px] font-medium text-[#1F171A]"
                    >
                      <span className="h-2.5 w-2.5 rounded-full border border-black/20" style={{ backgroundColor: c.hex }} />
                      {c.name}
                      <button
                        type="button"
                        onClick={() => togglePresetColor(c)}
                        className="text-[#6E5D64] hover:text-red-600 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-6 rounded-2xl border border-[rgba(216,117,154,0.16)] bg-[#FFF9FB] p-4">
              <label className="flex items-center gap-3 text-sm font-medium text-[#1F171A] cursor-pointer">
                <Switch
                  checked={form.destaque}
                  onCheckedChange={(v) => setForm({ ...form, destaque: v })}
                />
                Exibir em Destaques
              </label>
              <label className="flex items-center gap-3 text-sm font-medium text-[#1F171A] cursor-pointer">
                <Switch
                  checked={form.ativo}
                  onCheckedChange={(v) => setForm({ ...form, ativo: v })}
                />
                Visível na loja
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Salvando..."
                  : editingId
                  ? "Salvar Alterações"
                  : "Cadastrar Produto"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
