"use client";

import React, { useMemo, useState } from "react";
import {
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
  const { products, createProduct, updateProduct, deleteProduct, uploadProductImage } =
    useStore();

  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [customColorName, setCustomColorName] = useState("");
  const [customColorHex, setCustomColorHex] = useState("#E8A8C0");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.nome} ${p.categoria}`.toLowerCase().includes(q)
    );
  }, [products, query]);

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
      toast.success("Imagem adicionada!");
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
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-primary)]">
            Catálogo
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Gestão de <span className="text-rose-metallic">Produtos</span>
          </h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Novo Produto
        </Button>
      </div>

      {/* Busca */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome ou categoria..."
          className="pl-10"
        />
      </div>

      {/* Tabela responsiva */}
      <div className="rounded-2xl card-emilly overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[rgba(226,182,194,0.16)] bg-black/40 text-xs uppercase tracking-wider text-[#B8A6AD]">
              <tr>
                <th className="px-5 py-4">Produto</th>
                <th className="px-4 py-4">Categoria</th>
                <th className="px-4 py-4">Preço</th>
                <th className="px-4 py-4">Estoque</th>
                <th className="px-4 py-4">Tamanhos</th>
                <th className="px-5 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={p.imagens[0] ?? "/images/product-conjunto-coroa.jpg"}
                        alt={p.nome}
                        className="h-14 w-12 shrink-0 rounded-lg object-cover bg-black"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">
                          {p.nome}
                        </p>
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
                  <td className="px-4 py-3.5 text-[#D6C6CC]">{p.categoria}</td>
                  <td className="px-4 py-3.5">
                    <span className="font-bold text-[var(--brand-primary)]">
                      {formatCurrency(p.preco)}
                    </span>
                    {p.preco_original && (
                      <span className="block text-[11px] text-[#8E7B83] line-through">
                        {formatCurrency(p.preco_original)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={
                        p.estoque === 0
                          ? "destructive"
                          : p.estoque <= 10
                          ? "warning"
                          : "success"
                      }
                    >
                      {p.estoque} un.
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#C9B8BF]">
                    {p.tamanhos.join(", ")}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar ${p.nome}`}
                        onClick={() => openEdit(p)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Excluir ${p.nome}`}
                        className="text-red-300 hover:bg-red-500/15 hover:text-red-200"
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

      {/* Modal Criar / Editar Produto */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Editar Produto" : "Adicionar Novo Produto"}
            </DialogTitle>
            <DialogDescription>
              Preencha as informações exibidas na loja virtual Emilly Fitness.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-5 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="prod-nome">Nome do produto *</Label>
                <Input
                  id="prod-nome"
                  required
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  placeholder="Ex.: Conjunto Coroa Rose"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="prod-desc">Descrição completa</Label>
                <Textarea
                  id="prod-desc"
                  rows={3}
                  value={form.descricao}
                  onChange={(e) =>
                    setForm({ ...form, descricao: e.target.value })
                  }
                  placeholder="Tecido, compressão, diferenciais e modelagem..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-preco">Preço (R$) *</Label>
                <Input
                  id="prod-preco"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.preco}
                  onChange={(e) => setForm({ ...form, preco: e.target.value })}
                  placeholder="199.90"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-preco-orig">Preço original (opcional)</Label>
                <Input
                  id="prod-preco-orig"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.preco_original}
                  onChange={(e) =>
                    setForm({ ...form, preco_original: e.target.value })
                  }
                  placeholder="249.90"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-cat">Categoria</Label>
                <select
                  id="prod-cat"
                  value={form.categoria}
                  onChange={(e) =>
                    setForm({ ...form, categoria: e.target.value })
                  }
                  className="flex h-11 w-full rounded-xl border border-[rgba(226,182,194,0.24)] bg-[#0E0B0D] px-4 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  {STORE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-estoque">Estoque (unidades)</Label>
                <Input
                  id="prod-estoque"
                  type="number"
                  min="0"
                  value={form.estoque}
                  onChange={(e) =>
                    setForm({ ...form, estoque: e.target.value })
                  }
                />
              </div>
            </div>

            {/* Imagens */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="prod-imgs">URLs das Fotos (1 por linha)</Label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Enviando..." : "Enviar arquivo"}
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
                onChange={(e) =>
                  setForm({ ...form, imagensText: e.target.value })
                }
                placeholder="/images/product-conjunto-coroa.jpg&#10;https://picsum.photos/600/800"
              />
            </div>

            {/* Tamanhos */}
            <div className="space-y-2">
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
                          ? "border-transparent bg-rose-gradient text-[#090708]"
                          : "border-[rgba(226,182,194,0.25)] bg-black text-[#DED0D5]"
                      )}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cores */}
            <div className="space-y-3">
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
                        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all cursor-pointer",
                        active
                          ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/15 text-white"
                          : "border-white/15 bg-black text-[#C2B1B8]"
                      )}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/40"
                        style={{ backgroundColor: color.hex }}
                      />
                      {color.name}
                    </button>
                  );
                })}
              </div>

              {/* Cor personalizada */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="color"
                  value={customColorHex}
                  onChange={(e) => setCustomColorHex(e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-white/20 bg-black p-1"
                  aria-label="Escolher cor personalizada"
                />
                <Input
                  value={customColorName}
                  onChange={(e) => setCustomColorName(e.target.value)}
                  placeholder="Adicionar outra cor (ex.: Vinho)"
                  className="h-10 flex-1 min-w-[180px]"
                />
                <Button type="button" variant="outline" size="sm" onClick={addCustomColor}>
                  Adicionar Cor
                </Button>
              </div>

              {form.cores.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {form.cores.map((c) => (
                    <span
                      key={c.name}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-2.5 py-1 text-[11px] text-white"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/40"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                      <button
                        type="button"
                        onClick={() => togglePresetColor(c)}
                        aria-label={`Remover cor ${c.name}`}
                        className="text-[#9E8B93] hover:text-red-300 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Switches */}
            <div className="flex flex-wrap gap-6 rounded-2xl border border-white/10 bg-black/40 p-4">
              <label className="flex items-center gap-3 text-sm text-white cursor-pointer">
                <Switch
                  checked={form.destaque}
                  onCheckedChange={(v) => setForm({ ...form, destaque: v })}
                />
                Exibir em Destaques
              </label>
              <label className="flex items-center gap-3 text-sm text-white cursor-pointer">
                <Switch
                  checked={form.ativo}
                  onCheckedChange={(v) => setForm({ ...form, ativo: v })}
                />
                Visível na loja
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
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
