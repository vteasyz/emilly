import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Rota de autenticação exclusiva para o Modo Demonstração Local
 * (quando o Supabase ainda não foi configurado no .env.local).
 * Em produção com Supabase configurado, o acesso admin usa Supabase Auth + RLS.
 */
export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Use a autenticação Supabase Auth configurada." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as { password?: string };
    const expected = process.env.ADMIN_DEMO_PASSWORD || "emillyfitness2025";

    if (!body?.password || body.password !== expected) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Senha incorreta. No modo demonstração local, use a senha configurada em ADMIN_DEMO_PASSWORD (padrão: emillyfitness2025).",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Requisição inválida." },
      { status: 400 }
    );
  }
}
