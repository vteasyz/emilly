# Emilly Fitness | Moda Fitness — Loja Virtual Completa

> **Vista sua força!**  
> E-commerce completo, responsivo, open source e pronto para deploy na Vercel, desenvolvido com **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Shadcn/ui**, **Lucide React** e **Supabase** (Banco de Dados + Autenticação + Storage).

---

## ✨ Recursos incluídos

- **Loja Virtual Completa**
  - **Página Inicial (`/`)**: cabeçalho fixo com busca e menu mobile, banner principal com brilho rosa dourado, destaques, categorias, história/valores da Emilly Fitness, depoimentos e rodapé completo.
  - **Catálogo (`/produtos`)**: barra lateral de filtros (categoria, preço máximo, tamanho, cor), busca, ordenação e paginação.
  - **Página do Produto (`/produtos/[id]`)**: galeria de fotos, guia de medidas, seletor de cores/tamanhos, cálculo de frete por CEP, botões *"Adicionar ao Carrinho"* e *"Comprar Agora"* e produtos relacionados.
  - **Carrinho e Checkout (`/carrinho`)**: drawer lateral e página completa com cálculo de frete, desconto automático no Pix e registro de pedidos em `pedidos` + `itens_pedido`.
  - **Área do Cliente (`/login`, `/cadastro`, `/conta`)**: login/cadastro via Supabase Auth, histórico de pedidos e favoritos.
- **Painel Administrativo (`/admin`)**
  - **Dashboard**: total de vendas, pedidos, produtos cadastrados, alertas de estoque baixo e gráfico interativo.
  - **Gestão de Produtos**: criar, editar e excluir produtos com upload ou URL de fotos, cores, tamanhos, estoque e flag de destaque.
  - **Gerenciar Pedidos**: filtrar por status (`pendente`, `pago`, `enviado`, `entregue`, `cancelado`), ver detalhes completos e atualizar status.
  - **Personalizar Site**: trocar imagens de banner e seção Sobre, editar textos, depoimentos e **mudar as cores do tema em tempo real**.
  - **Configurações**: dados da loja, contato, redes sociais e regras de frete/Pix/parcelamento.
- **Modo Demonstração Imediato**
  - Se as variáveis do Supabase ainda não estiverem configuradas no `.env.local`, a loja roda imediatamente com dados locais (`localStorage`) sem erros no console. Ao adicionar as chaves do Supabase, o app passa a usar automaticamente PostgreSQL, Auth e Storage em nuvem!

---

## 1. Como criar conta no Supabase e configurar o projeto

1. Acesse [https://supabase.com](https://supabase.com) e crie sua conta gratuita.
2. Clique em **New Project**, escolha o nome `emilly-fitness`, defina uma senha forte para o banco e selecione a região mais próxima (ex.: `South America (São Paulo)`).
3. Aguarde a criação do projeto e acesse **SQL Editor** no menu lateral.
4. Copie todo o conteúdo de [`supabase/schema.sql`](./supabase/schema.sql), cole no editor e clique em **Run**.
   - Isso cria as tabelas obrigatórias (`produtos`, `pedidos`, `itens_pedido`, `configuracoes`), além de `perfis`, políticas RLS de segurança e o bucket público `emilly-media`.
5. Em seguida, copie todo o conteúdo de [`supabase/seed.sql`](./supabase/seed.sql), cole no editor e clique em **Run** para popular o catálogo inicial e as configurações da marca.
6. Vá em **Project Settings → API** e copie:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

---

## 2. Variáveis de ambiente necessárias

Copie o arquivo `.env.example` para `.env.local` na raiz do projeto:

```bash
cp .env.example .env.local
```

Preencha os valores:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica

# Opcional: e-mails extras com permissão admin
ADMIN_EMAILS=admin@emillyfitness.com.br

# Opcional: senha usada APENAS no modo demonstração local (sem Supabase)
ADMIN_DEMO_PASSWORD=emillyfitness2025

# URL pública do site
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Dica:** no **Modo Demonstração Local** (antes de configurar o Supabase), você pode entrar em `/admin` usando a senha padrão `emillyfitness2025`. Assim que o Supabase estiver configurado, o login passa a exigir um usuário real com permissão `admin`.

---

## 3. Comandos para instalar e rodar localmente

Pré-requisitos: **Node.js 20+** e **npm**.

```bash
# 1. Instalar dependências
npm install

# 2. Rodar em modo de desenvolvimento
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.  
Para gerar e testar a build de produção:

```bash
npm run build
npm run start
```

---

## 4. Deploy na Vercel (com banco dinâmico 100% em tempo real!)

Para que toda troca de **produto, banner, texto, depoimento, pedido e cor do tema** feita em `/admin` funcione de verdade para **todos os visitantes na internet** (sem ficar estático):

1. **Crie o projeto no Supabase** (seção 1 acima) e execute:
   - `supabase/schema.sql` (cria `produtos`, `pedidos`, `itens_pedido`, `configuracoes`, `perfis`, RPC atômica `criar_pedido`, RLS e bucket `emilly-media`).
   - `supabase/seed.sql` (popula o catálogo e configurações iniciais — pode ser rodado mais de uma vez sem duplicar).
2. **Suba o código para um repositório no GitHub** (pode extrair o ZIP `emilly-fitness-vercel.zip` e usar *Add file → Upload files* direto no site do GitHub, sem precisar instalar Git).
3. **Importe o repositório na Vercel**:
   - Acesse [https://vercel.com/new](https://vercel.com/new) ou clique no botão abaixo (trocando `SEU-USUARIO/emilly-fitness`):

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSEU-USUARIO%2Femilly-fitness&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,ADMIN_EMAILS,NEXT_PUBLIC_SITE_URL)

4. **Antes de clicar em Deploy**, adicione em *Environment Variables*:
   - `NEXT_PUBLIC_SUPABASE_URL` — URL do seu projeto Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — chave `anon public` do Supabase
   - `NEXT_PUBLIC_SITE_URL` — URL pública da sua loja na Vercel
5. **Clique em Deploy!**
   - A loja usa renderização dinâmica (`force-dynamic`) e lê `configuracoes` e `produtos` direto do Supabase no servidor (SSR) — assim que você salvar qualquer mudança no `/admin`, ela aparece ao vivo para qualquer pessoa, sem precisar fazer novo deploy!

> **Importante:** se você fizer o deploy *sem* preencher as variáveis do Supabase, o app entrará em *Modo Demonstração Local* (`localStorage`), onde as alterações ficam só no seu próprio navegador. Assim que preencher as chaves na Vercel e der *Redeploy*, o selo no `/admin` mudará para **Supabase Tempo Real** (verde).

---

## 5. Como criar usuário administrador

Depois de configurar o Supabase:

1. Cadastre uma conta normalmente pelo site em `/cadastro` **ou** em **Supabase Dashboard → Authentication → Users → Add user**.
2. Abra o **SQL Editor** do Supabase e execute (substituindo pelo seu e-mail):

```sql
update public.perfis
set role = 'admin'
where email = 'seu-email@emillyfitness.com.br';
```

3. Agora acesse `/admin` e faça login com seu e-mail e senha!

---

## 🖼️ Como trocar as imagens da loja

As imagens oficiais iniciais estão em `public/images/`:
- `logo-emilly-fitness.jpg` — Logo oficial
- `hero-banner.jpg` — Banner principal
- `about-emilly.jpg` — Foto da seção Sobre
- `product-conjunto-coroa.jpg`, `product-legging-sculpt.jpg`, `product-top-impulse.jpg`, `product-short-empoderamento.jpg`, `product-conjunto-aura.jpg` — Fotos de produtos

Você pode substituí-las de **três formas**:
1. **Pelo Painel `/admin`** → *Personalizar Site* ou *Produtos* (upload direto para o bucket `emilly-media` no Supabase Storage ou colando uma URL externa, inclusive placeholders como `https://picsum.photos/600/800`).
2. **Trocando os arquivos** diretamente dentro de `public/images/` mantendo os mesmos nomes.
3. **Editando as URLs** na tabela `produtos` / `configuracoes` do Supabase.

---

## 📁 Estrutura principal

```text
├── public/images/                 # Logo, banners e fotos de estúdio
├── supabase/
│   ├── schema.sql                 # Tabelas, triggers, RLS e Storage
│   └── seed.sql                   # Produtos e configurações iniciais
├── src/
│   ├── app/
│   │   ├── page.tsx               # Página Inicial
│   │   ├── produtos/              # Catálogo e página individual [id]
│   │   ├── carrinho/              # Carrinho e finalização
│   │   ├── login/ & cadastro/     # Autenticação de clientes
│   │   ├── conta/                 # Área do cliente (pedidos e favoritos)
│   │   └── admin/                 # Dashboard, produtos, pedidos, personalizar e configs
│   ├── components/
│   │   ├── ui/                    # Componentes Shadcn/ui customizados
│   │   ├── store/                 # Navbar, Footer, CartDrawer, Home, Products, etc.
│   │   ├── admin/                 # Shell protegido do painel admin
│   │   └── providers/             # StoreProvider (Supabase + Modo Demo Local)
│   ├── lib/                       # Supabase clients, dados padrão e utilitários
│   └── types/                     # Tipagens TypeScript do domínio
├── .env.example
└── README.md
```

---

Feito com ❤️ para **Emilly Fitness | Moda Fitness — Vista sua força!**
