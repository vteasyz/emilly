-- ============================================================================
-- EMILLY FITNESS | MODA FITNESS — Dados Iniciais (Seed Idempotente)
-- Execute após rodar supabase/schema.sql no SQL Editor do Supabase.
-- Pode ser executado mais de uma vez sem duplicar produtos ou configurações.
-- ============================================================================

insert into public.configuracoes (chave, valor)
values
  (
    'home',
    '{
      "heroBadge": "Coleção Glow Rose 2025",
      "heroTitle": "Emilly Fitness",
      "heroSlogan": "Vista sua força!",
      "heroSubtitle": "Moda fitness de alta compressão, toque gelado e brilho rosa dourado exclusivo para mulheres que treinam com presença, elegância e confiança.",
      "heroImage": "/images/hero-banner.jpg",
      "heroPrimaryCta": "Explorar Coleção",
      "heroSecondaryCta": "Ver Destaques",
      "aboutTitle": "Feita para mulheres fortes, elegantes e imparáveis",
      "aboutSubtitle": "Nossa História",
      "aboutDescription": "A Emilly Fitness nasceu do desejo de unir alta performance e feminilidade em cada detalhe. Cada peça é pensada para valorizar suas curvas, oferecer zero transparência e acompanhar você do primeiro agachamento ao seu dia a dia com brilho próprio.",
      "aboutStory": "Do acabamento metálico em rosa dourado às costuras anatômicas de toque macio, desenvolvemos moda fitness que transforma o treino em um momento de autocuidado e empoderamento. Porque quando você se sente incrível, sua força vai ainda mais longe.",
      "aboutImage": "/images/about-emilly.jpg",
      "ctaTitle": "Pronta para brilhar no próximo treino?",
      "ctaSubtitle": "Garanta 5% OFF pagando no Pix e frete grátis em compras acima de R$ 299 em toda a loja Emilly Fitness.",
      "announcementText": "Frete grátis acima de R$ 299 • 5% OFF no Pix • Emilly Fitness — Vista sua força!"
    }'::jsonb
  ),
  (
    'theme',
    '{
      "primary": "#F8C8DC",
      "secondary": "#F0B8D0",
      "accent": "#E8A8C0",
      "metallic": "#E2B6C2",
      "background": "#000000",
      "surface": "#0B090A"
    }'::jsonb
  ),
  (
    'store',
    '{
      "storeName": "Emilly Fitness",
      "tagline": "Moda Fitness • Vista sua força!",
      "email": "contato@emillyfitness.com.br",
      "phone": "(11) 98765-4321",
      "whatsapp": "5511987654321",
      "address": "Av. Paulista, 1450 — Bela Vista, São Paulo - SP",
      "hours": "Seg a Sex: 09h às 19h • Sáb: 09h às 14h",
      "cnpj": "00.000.000/0001-00",
      "instagram": "https://instagram.com/emillyfitness",
      "tiktok": "https://tiktok.com/@emillyfitness",
      "facebook": "https://facebook.com/emillyfitness",
      "youtube": "https://youtube.com/@emillyfitness",
      "exchangePolicy": "Primeira troca grátis em até 30 dias após o recebimento, com etiqueta intacta e sem indícios de uso.",
      "deliveryInfo": "Enviamos para todo o Brasil em até 24h úteis após a confirmação do pagamento, com código de rastreamento."
    }'::jsonb
  ),
  (
    'shipping',
    '{
      "freeShippingThreshold": 299,
      "standardRate": 19.90,
      "expressRate": 34.90,
      "standardDays": "5 a 8 dias úteis",
      "expressDays": "2 a 3 dias úteis",
      "pixDiscountPercent": 5,
      "maxInstallments": 6
    }'::jsonb
  ),
  (
    'testimonials',
    '[
      {
        "id": "t1",
        "name": "Camila Andrade",
        "city": "São Paulo, SP",
        "rating": 5,
        "text": "O Conjunto Coroa Rose virou meu favorito da vida! Zero transparência no agachamento, veste super bem e o acabamento rosa dourado é simplesmente surreal.",
        "product": "Conjunto Coroa Rose"
      },
      {
        "id": "t2",
        "name": "Juliana Martins",
        "city": "Belo Horizonte, MG",
        "rating": 5,
        "text": "A modelagem da Legging Sculpt Black é absurda. Modela a cintura sem apertar e não escorrega durante a corrida. Entrega super rápida e embalagem perfumada!",
        "product": "Legging Sculpt Black"
      },
      {
        "id": "t3",
        "name": "Larissa Oliveira",
        "city": "Curitiba, PR",
        "rating": 5,
        "text": "Me senti outra mulher na academia usando o Macacão Diva Black. Qualidade de marca internacional com o carinho e a força da Emilly Fitness.",
        "product": "Macacão Diva Black"
      },
      {
        "id": "t4",
        "name": "Fernanda Souza",
        "city": "Rio de Janeiro, RJ",
        "rating": 5,
        "text": "O Top Impulse Rose Gold sustenta perfeitamente e a cor ao vivo é ainda mais brilhante e chique. Já fiz meu terceiro pedido!",
        "product": "Top Impulse Rose Gold"
      }
    ]'::jsonb
  )
on conflict (chave) do nothing;

-- Insere produtos somente se a tabela ainda estiver vazia
insert into public.produtos (nome, descricao, preco, preco_original, categoria, estoque, imagens, tamanhos, cores, destaque)
select * from (
  values
    (
      'Conjunto Coroa Rose',
      'Conjunto premium de alta compressão composto por top cruzado nas costas com bojo removível e legging cintura alta anatômica. Tecido poliamida blackout com proteção UV50+, zero transparência e vivos metalizados em rosa dourado que valorizam cada curva.',
      229.90::numeric(10,2), 279.90::numeric(10,2), 'Conjuntos', 24,
      '["/images/product-conjunto-coroa.jpg", "/images/product-legging-sculpt.jpg", "/images/hero-banner.jpg"]'::jsonb,
      '["PP", "P", "M", "G", "GG"]'::jsonb,
      '[{"name": "Preto & Rosa Dourado", "hex": "#171416"}, {"name": "Rosa Dourado", "hex": "#E8A8C0"}, {"name": "Rosa Blush", "hex": "#F8C8DC"}]'::jsonb,
      true
    ),
    (
      'Legging Sculpt Black',
      'Legging cintura alta com cós duplo modelador e recortes anatômicos em tom rosa metálico. Desenvolvida para treinos intensos de musculação e funcional, oferece sustentação firme, toque gelado e costura reforçada sem transparência.',
      149.90::numeric(10,2), 189.90::numeric(10,2), 'Leggings', 38,
      '["/images/product-legging-sculpt.jpg", "/images/product-conjunto-coroa.jpg"]'::jsonb,
      '["PP", "P", "M", "G", "GG"]'::jsonb,
      '[{"name": "Preto Absoluto", "hex": "#0E0D0E"}, {"name": "Rosa Metálico", "hex": "#E2B6C2"}]'::jsonb,
      true
    ),
    (
      'Top Impulse Rose Gold',
      'Top canelado de média/alta sustentação com alças finas trançadas e acabamento brilhante suave em rosa dourado. Ideal para quem busca segurança nos saltos e estilo inconfundível tanto no treino quanto no look casual esportivo.',
      94.90::numeric(10,2), 119.90::numeric(10,2), 'Tops', 42,
      '["/images/product-top-impulse.jpg", "/images/product-conjunto-aura.jpg"]'::jsonb,
      '["PP", "P", "M", "G"]'::jsonb,
      '[{"name": "Rosa Dourado", "hex": "#E8A8C0"}, {"name": "Rosa Glow", "hex": "#F8C8DC"}, {"name": "Preto", "hex": "#111111"}]'::jsonb,
      true
    ),
    (
      'Macacão Diva Black',
      'Macacão fitness escultural de uma peça com decote elegante nas costas e alças finas duplas. Compressão inteligente que alonga a silhueta, realça o contorno corporal e garante mobilidade total no treino de pernas ou pilates.',
      259.90::numeric(10,2), 319.90::numeric(10,2), 'Macacões', 15,
      '["/images/hero-banner.jpg", "/images/product-conjunto-coroa.jpg"]'::jsonb,
      '["P", "M", "G", "GG"]'::jsonb,
      '[{"name": "Preto Diva", "hex": "#0A0A0A"}, {"name": "Rosa Metálico", "hex": "#E2B6C2"}]'::jsonb,
      true
    ),
    (
      'Short Empoderamento',
      'Short biker cintura alta anti-enrolamento com detalhes laterais em rosa dourado e bolso discreto interno. Conforto absoluto para corrida, bike, cross e dias quentes, com secagem ultrarrápida e proteção solar.',
      109.90::numeric(10,2), 139.90::numeric(10,2), 'Shorts', 30,
      '["/images/product-short-empoderamento.jpg", "/images/product-legging-sculpt.jpg"]'::jsonb,
      '["PP", "P", "M", "G", "GG"]'::jsonb,
      '[{"name": "Preto & Rose", "hex": "#141213"}, {"name": "Rosa Médio", "hex": "#F0B8D0"}]'::jsonb,
      true
    ),
    (
      'Conjunto Aura Rose',
      'Conjunto canelado sem costura em rosa dourado iluminado. Textura macia que abraça o corpo sem marcar, trazendo elegância minimalista, respirabilidade superior e energia feminina para o seu treino diário.',
      219.90::numeric(10,2), 269.90::numeric(10,2), 'Conjuntos', 19,
      '["/images/product-conjunto-aura.jpg", "/images/product-top-impulse.jpg"]'::jsonb,
      '["PP", "P", "M", "G"]'::jsonb,
      '[{"name": "Rosa Glow", "hex": "#F8C8DC"}, {"name": "Rosa Metálico", "hex": "#E2B6C2"}, {"name": "Branco Pérola", "hex": "#FFFFFF"}]'::jsonb,
      true
    ),
    (
      'Top Power Strappy',
      'Top de alta sustentação com recorte moderno e tiras elásticas anatômicas nas costas. Mantém tudo no lugar em treinos intensos sem abrir mão da feminilidade e do brilho acetinado característico da Emilly Fitness.',
      119.90::numeric(10,2), 149.90::numeric(10,2), 'Tops', 14,
      '["/images/about-emilly.jpg", "/images/product-top-impulse.jpg"]'::jsonb,
      '["P", "M", "G", "GG"]'::jsonb,
      '[{"name": "Preto Absoluto", "hex": "#101010"}, {"name": "Rosa Dourado", "hex": "#E8A8C0"}]'::jsonb,
      false
    ),
    (
      'Kit Treino Shine Rose',
      'Kit exclusivo Emilly Fitness com garrafa térmica inox rosa metálico, faixa mini-band de tecido antiderrapante e acessórios essenciais com acabamento elegante em preto e rosa dourado.',
      189.90::numeric(10,2), 239.90::numeric(10,2), 'Acessórios', 6,
      '["/images/about-emilly.jpg", "/images/product-conjunto-aura.jpg"]'::jsonb,
      '["Único"]'::jsonb,
      '[{"name": "Rosa Metálico & Preto", "hex": "#E2B6C2"}]'::jsonb,
      true
    ),
    (
      'Legging Seamless Glow',
      'Legging tecnológica sem costura com efeito levanta-bumbum sutil e cós anatômico de média compressão. Levíssima, elástica em 4 direções e perfeita para ioga, pilates e treinos funcionais.',
      159.90::numeric(10,2), null::numeric(10,2), 'Leggings', 27,
      '["/images/product-conjunto-aura.jpg", "/images/product-legging-sculpt.jpg"]'::jsonb,
      '["PP", "P", "M", "G"]'::jsonb,
      '[{"name": "Rosa Médio", "hex": "#F0B8D0"}, {"name": "Preto Absoluto", "hex": "#121212"}]'::jsonb,
      false
    ),
    (
      'Short Duplo Force',
      'Short fitness com bermuda interna de compressão e acabamento sofisticado anti-atrito. Garante segurança total em todos os movimentos, liberdade máxima e toque acetinado incomparável.',
      119.90::numeric(10,2), null::numeric(10,2), 'Shorts', 4,
      '["/images/product-short-empoderamento.jpg", "/images/product-conjunto-coroa.jpg"]'::jsonb,
      '["P", "M", "G", "GG"]'::jsonb,
      '[{"name": "Preto Absoluto", "hex": "#0F0F0F"}, {"name": "Branco Pérola", "hex": "#FFFFFF"}]'::jsonb,
      false
    )
) as seed(nome, descricao, preco, preco_original, categoria, estoque, imagens, tamanhos, cores, destaque)
where not exists (select 1 from public.produtos limit 1);
