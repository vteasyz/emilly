-- ============================================================================
-- EMILLY FITNESS | MODA FITNESS — Schema do Banco de Dados (Supabase / Postgres)
-- Execute este arquivo completo no SQL Editor do seu projeto Supabase.
-- Seguro para re-execução (idempotente).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. TABELA DE PERFIS (Controle de permissão Admin via Supabase Auth)
-- ============================================================================
create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text,
  email text,
  role text not null default 'cliente' check (role in ('cliente', 'admin')),
  criado_em timestamptz not null default now()
);

-- Helpers security definer (evitam recursão nas políticas RLS)
create or replace function public.get_my_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role from public.perfis where id = auth.uid() limit 1;
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.perfis
    where id = auth.uid()
      and role = 'admin'
  )
  or coalesce((auth.jwt() -> 'user_metadata' ->> 'role'), '') = 'admin';
$$;

-- Trigger automático para criar perfil ao cadastrar usuário no Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.perfis (id, nome, email, role)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'nome',
      new.raw_user_meta_data ->> 'full_name',
      split_part(new.email, '@', 1)
    ),
    new.email,
    'cliente'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Garante que usuários já criados antes do script também tenham linha em perfis
insert into public.perfis (id, nome, email, role)
select
  u.id,
  coalesce(u.raw_user_meta_data ->> 'nome', split_part(u.email, '@', 1)),
  u.email,
  'cliente'
from auth.users u
on conflict (id) do nothing;

-- ============================================================================
-- 2. TABELA: produtos
-- Colunas obrigatórias: id, nome, descricao, preco, categoria, estoque,
--                       imagens, tamanhos, cores, criado_em
-- ============================================================================
create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text not null default '',
  preco numeric(10, 2) not null check (preco >= 0),
  categoria text not null,
  estoque integer not null default 0 check (estoque >= 0),
  imagens jsonb not null default '[]'::jsonb,
  tamanhos jsonb not null default '["P", "M", "G"]'::jsonb,
  cores jsonb not null default '[]'::jsonb,
  destaque boolean not null default false,
  preco_original numeric(10, 2),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create index if not exists idx_produtos_categoria on public.produtos (categoria);
create index if not exists idx_produtos_destaque on public.produtos (destaque);
create index if not exists idx_produtos_criado_em on public.produtos (criado_em desc);

-- ============================================================================
-- 3. TABELA: pedidos
-- Colunas obrigatórias: id, cliente_nome, cliente_email, endereco,
--                       total, status, criado_em
-- ============================================================================
create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  cliente_nome text not null,
  cliente_email text not null,
  cliente_telefone text,
  endereco text not null,
  subtotal numeric(10, 2) not null default 0,
  frete numeric(10, 2) not null default 0,
  desconto numeric(10, 2) not null default 0,
  total numeric(10, 2) not null check (total >= 0),
  forma_pagamento text default 'Pix',
  status text not null default 'pendente'
    check (status in ('pendente', 'pago', 'enviado', 'entregue', 'cancelado')),
  criado_em timestamptz not null default now()
);

create index if not exists idx_pedidos_status on public.pedidos (status);
create index if not exists idx_pedidos_criado_em on public.pedidos (criado_em desc);
create index if not exists idx_pedidos_email on public.pedidos (cliente_email);

-- ============================================================================
-- 4. TABELA: itens_pedido
-- Colunas obrigatórias: id, pedido_id, produto_id, quantidade, preco
-- ============================================================================
create table if not exists public.itens_pedido (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos (id) on delete cascade,
  produto_id uuid references public.produtos (id) on delete set null,
  produto_nome text,
  tamanho text,
  cor text,
  quantidade integer not null check (quantidade > 0),
  preco numeric(10, 2) not null check (preco >= 0)
);

create index if not exists idx_itens_pedido_pedido_id on public.itens_pedido (pedido_id);

-- ============================================================================
-- 5. TABELA: configuracoes
-- Colunas obrigatórias: chave, valor
-- ============================================================================
create table if not exists public.configuracoes (
  chave text primary key,
  valor jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

-- ============================================================================
-- 6. FUNÇÃO ATÔMICA DE CHECKOUT (funciona para convidados e clientes logados!)
-- Recalcula preços reais do banco, valida/desconta estoque e grava o pedido
-- sem violar RLS no SELECT de retorno.
-- ============================================================================
create or replace function public.criar_pedido(
  p_cliente_nome text,
  p_cliente_email text,
  p_cliente_telefone text,
  p_endereco text,
  p_forma_pagamento text,
  p_tipo_frete text,
  p_itens jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pedido_id uuid;
  v_subtotal numeric(10, 2) := 0;
  v_frete numeric(10, 2) := 0;
  v_desconto numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_free_threshold numeric(10, 2) := 299;
  v_standard_rate numeric(10, 2) := 19.90;
  v_express_rate numeric(10, 2) := 34.90;
  v_pix_pct numeric(10, 2) := 5;
  v_shipping_cfg jsonb;
  v_item jsonb;
  v_prod public.produtos%rowtype;
  v_qty integer;
  v_itens_retorno jsonb := '[]'::jsonb;
  v_created_at timestamptz := now();
begin
  if p_itens is null or jsonb_array_length(p_itens) = 0 then
    raise exception 'Carrinho vazio.';
  end if;

  -- Carrega regras reais de frete e Pix da tabela configuracoes
  select valor into v_shipping_cfg
  from public.configuracoes
  where chave = 'shipping';

  if v_shipping_cfg is not null then
    v_free_threshold := coalesce((v_shipping_cfg ->> 'freeShippingThreshold')::numeric, 299);
    v_standard_rate := coalesce((v_shipping_cfg ->> 'standardRate')::numeric, 19.90);
    v_express_rate := coalesce((v_shipping_cfg ->> 'expressRate')::numeric, 34.90);
    v_pix_pct := coalesce((v_shipping_cfg ->> 'pixDiscountPercent')::numeric, 5);
  end if;

  -- Cria registro inicial do pedido
  insert into public.pedidos (
    user_id,
    cliente_nome,
    cliente_email,
    cliente_telefone,
    endereco,
    subtotal,
    frete,
    desconto,
    total,
    forma_pagamento,
    status,
    criado_em
  )
  values (
    auth.uid(),
    trim(p_cliente_nome),
    trim(lower(p_cliente_email)),
    nullif(trim(coalesce(p_cliente_telefone, '')), ''),
    trim(p_endereco),
    0, 0, 0, 0,
    coalesce(nullif(trim(coalesce(p_forma_pagamento, '')), ''), 'Pix'),
    'pendente',
    v_created_at
  )
  returning id into v_pedido_id;

  -- Insere cada item usando o preço REAL do banco e decrementa estoque
  for v_item in select * from jsonb_array_elements(p_itens)
  loop
    v_qty := greatest(1, coalesce((v_item ->> 'quantidade')::integer, 1));

    select * into v_prod
    from public.produtos
    where id = (v_item ->> 'produto_id')::uuid
    for update;

    if not found then
      raise exception 'Produto não encontrado no catálogo.';
    end if;

    if v_prod.estoque < v_qty then
      raise exception 'Estoque insuficiente para "%". Disponível: %.', v_prod.nome, v_prod.estoque;
    end if;

    update public.produtos
    set estoque = estoque - v_qty
    where id = v_prod.id;

    insert into public.itens_pedido (
      pedido_id, produto_id, produto_nome, tamanho, cor, quantidade, preco
    )
    values (
      v_pedido_id,
      v_prod.id,
      v_prod.nome,
      v_item ->> 'tamanho',
      v_item ->> 'cor',
      v_qty,
      v_prod.preco
    );

    v_subtotal := v_subtotal + (v_prod.preco * v_qty);
    v_itens_retorno := v_itens_retorno || jsonb_build_object(
      'pedido_id', v_pedido_id,
      'produto_id', v_prod.id,
      'produto_nome', v_prod.nome,
      'tamanho', v_item ->> 'tamanho',
      'cor', v_item ->> 'cor',
      'quantidade', v_qty,
      'preco', v_prod.preco
    );
  end loop;

  -- Calcula frete e desconto Pix com base nos valores reais
  if lower(coalesce(p_tipo_frete, 'standard')) = 'express' then
    v_frete := v_express_rate;
  elsif v_subtotal >= v_free_threshold then
    v_frete := 0;
  else
    v_frete := v_standard_rate;
  end if;

  if lower(coalesce(p_forma_pagamento, 'pix')) = 'pix' then
    v_desconto := round(v_subtotal * (v_pix_pct / 100.0), 2);
  end if;

  v_total := greatest(0, v_subtotal + v_frete - v_desconto);

  update public.pedidos
  set subtotal = v_subtotal,
      frete = v_frete,
      desconto = v_desconto,
      total = v_total
  where id = v_pedido_id;

  return jsonb_build_object(
    'id', v_pedido_id,
    'user_id', auth.uid(),
    'cliente_nome', trim(p_cliente_nome),
    'cliente_email', trim(lower(p_cliente_email)),
    'cliente_telefone', nullif(trim(coalesce(p_cliente_telefone, '')), ''),
    'endereco', trim(p_endereco),
    'subtotal', v_subtotal,
    'frete', v_frete,
    'desconto', v_desconto,
    'total', v_total,
    'forma_pagamento', coalesce(nullif(trim(coalesce(p_forma_pagamento, '')), ''), 'Pix'),
    'status', 'pendente',
    'criado_em', v_created_at,
    'itens', v_itens_retorno
  );
end;
$$;

grant execute on function public.criar_pedido(text, text, text, text, text, text, jsonb) to anon, authenticated;

-- ============================================================================
-- 7. POLÍTICAS DE SEGURANÇA (Row Level Security — RLS)
-- ============================================================================
alter table public.perfis enable row level security;
alter table public.produtos enable row level security;
alter table public.pedidos enable row level security;
alter table public.itens_pedido enable row level security;
alter table public.configuracoes enable row level security;

-- PERFIS
drop policy if exists "Usuario le proprio perfil ou admin" on public.perfis;
create policy "Usuario le proprio perfil ou admin"
  on public.perfis for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Usuario atualiza proprio nome" on public.perfis;
create policy "Usuario atualiza proprio nome"
  on public.perfis for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = public.get_my_role());

-- PRODUTOS (leitura pública; escrita somente admin)
drop policy if exists "Leitura publica de produtos" on public.produtos;
create policy "Leitura publica de produtos"
  on public.produtos for select
  using (ativo = true or public.is_admin());

drop policy if exists "Admin gerencia produtos" on public.produtos;
create policy "Admin gerencia produtos"
  on public.produtos for all
  using (public.is_admin())
  with check (public.is_admin());

-- CONFIGURACOES (leitura pública; escrita somente admin)
drop policy if exists "Leitura publica de configuracoes" on public.configuracoes;
create policy "Leitura publica de configuracoes"
  on public.configuracoes for select
  using (true);

drop policy if exists "Admin gerencia configuracoes" on public.configuracoes;
create policy "Admin gerencia configuracoes"
  on public.configuracoes for all
  using (public.is_admin())
  with check (public.is_admin());

-- PEDIDOS (criação pela RPC criar_pedido ou insert direto; leitura dono/admin)
drop policy if exists "Checkout cria pedido" on public.pedidos;
create policy "Checkout cria pedido"
  on public.pedidos for insert
  with check (true);

drop policy if exists "Cliente le proprios pedidos ou admin" on public.pedidos;
create policy "Cliente le proprios pedidos ou admin"
  on public.pedidos for select
  using (
    public.is_admin()
    or (auth.uid() is not null and user_id = auth.uid())
  );

drop policy if exists "Admin atualiza pedidos" on public.pedidos;
create policy "Admin atualiza pedidos"
  on public.pedidos for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin exclui pedidos" on public.pedidos;
create policy "Admin exclui pedidos"
  on public.pedidos for delete
  using (public.is_admin());

-- ITENS_PEDIDO
drop policy if exists "Checkout cria itens do pedido" on public.itens_pedido;
create policy "Checkout cria itens do pedido"
  on public.itens_pedido for insert
  with check (true);

drop policy if exists "Cliente le itens dos proprios pedidos ou admin" on public.itens_pedido;
create policy "Cliente le itens dos proprios pedidos ou admin"
  on public.itens_pedido for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.pedidos p
      where p.id = itens_pedido.pedido_id
        and p.user_id = auth.uid()
    )
  );

drop policy if exists "Admin gerencia itens do pedido" on public.itens_pedido;
create policy "Admin gerencia itens do pedido"
  on public.itens_pedido for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 8. BUCKET DE IMAGENS (Supabase Storage para upload direto no /admin)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('emilly-media', 'emilly-media', true)
on conflict (id) do nothing;

drop policy if exists "Leitura publica emilly-media" on storage.objects;
create policy "Leitura publica emilly-media"
  on storage.objects for select
  using (bucket_id = 'emilly-media');

drop policy if exists "Admin envia arquivos emilly-media" on storage.objects;
create policy "Admin envia arquivos emilly-media"
  on storage.objects for insert
  with check (bucket_id = 'emilly-media' and public.is_admin());

drop policy if exists "Admin exclui arquivos emilly-media" on storage.objects;
create policy "Admin exclui arquivos emilly-media"
  on storage.objects for delete
  using (bucket_id = 'emilly-media' and public.is_admin());

-- ============================================================================
-- 9. COMO PROMOVER SEU USUÁRIO A ADMINISTRADOR
-- Após criar sua conta em /cadastro ou em Authentication -> Users no Supabase:
--
-- update public.perfis
-- set role = 'admin'
-- where email = 'seu-email@emillyfitness.com.br';
-- ============================================================================
