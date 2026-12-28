"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck, Sparkles, User } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/components/providers/store-provider";
import { BrandLogo } from "@/components/store/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function AuthForm({ defaultTab = "login" }: { defaultTab?: "login" | "cadastro" }) {
  const router = useRouter();
  const { signIn, signUp, supabaseEnabled } = useStore();

  const [tab, setTab] = useState<string>(defaultTab);
  const [loading, setLoading] = useState(false);

  // Login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Cadastro
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn(loginEmail.trim(), loginPassword);
    setLoading(false);
    if (!res.ok) {
      toast.error(res.error ?? "Erro ao entrar.");
      return;
    }
    toast.success("Bem-vinda de volta à Emilly Fitness!");
    router.push(res.user?.role === "admin" ? "/admin" : "/conta");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    setLoading(true);
    const res = await signUp(regName.trim(), regEmail.trim(), regPassword);
    setLoading(false);
    if (!res.ok) {
      toast.error(res.error ?? "Não foi possível criar sua conta.");
      return;
    }
    toast.success("Conta criada! Vista sua força com a Emilly Fitness!");
    router.push("/conta");
  };

  return (
    <div className="relative mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-16 h-72 w-72 -translate-x-1/2 rounded-full bg-[var(--brand-primary)]/18 blur-[110px]"
      />

      <div className="relative w-full rounded-3xl card-emilly p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo size="lg" showText={false} href="/" />
          <div>
            <h1 className="text-2xl font-extrabold text-white">
              Emilly <span className="text-rose-metallic">Fitness</span>
            </h1>
            <p className="mt-1 text-xs text-[#C2B1B8]">
              Acesse sua conta para acompanhar pedidos e favoritos
            </p>
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="login">Entrar</TabsTrigger>
            <TabsTrigger value="cadastro">Cadastrar</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">E-mail</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="voce@email.com.br"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
                  <Input
                    id="login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10"
                  />
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? "Entrando..." : "Entrar na Minha Conta"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="cadastro">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reg-name">Nome completo</Label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
                  <Input
                    id="reg-name"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ex.: Mariana Silva"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-email">E-mail</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
                  <Input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="voce@email.com.br"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-password">Senha (mín. 6 caracteres)</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" />
                  <Input
                    id="reg-password"
                    type="password"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10"
                  />
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                <Sparkles className="h-4 w-4" />
                {loading ? "Criando conta..." : "Criar Conta"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        {!supabaseEnabled && (
          <p className="rounded-xl border border-[rgba(226,182,194,0.2)] bg-[#141012] p-3 text-center text-[11px] leading-relaxed text-[#C2B1B8]">
            Modo demonstração local ativo. Conecte o Supabase no{" "}
            <code className="text-[var(--brand-primary)]">.env.local</code> para
            autenticação em nuvem.
          </p>
        )}

        <div className="border-t border-[rgba(226,182,194,0.14)] pt-4 text-center">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-metallic)] hover:text-[var(--brand-primary)]"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            É administradora? Acessar Painel Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
