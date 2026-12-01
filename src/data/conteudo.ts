// Textos de apoio. PROVISÓRIOS (fictícios), revisar antes de publicar.

export const processo = [
  { titulo: 'Diagnóstico', texto: 'Entendemos o negócio, o público e onde a sua marca está hoje.' },
  { titulo: 'Estratégia', texto: 'Definimos objetivo, canais e o que vai ser feito primeiro.' },
  { titulo: 'Criação', texto: 'Marca, site, criativos e conteúdo saem do papel com a mesma linguagem.' },
  { titulo: 'Lançamento', texto: 'Colocamos tudo no ar com campanhas e medição configuradas.' },
  { titulo: 'Otimização', texto: 'Acompanhamos os números e ajustamos o que pode render mais.' },
];

export const faq = [
  {
    pergunta: 'Preciso contratar todos os serviços juntos?',
    resposta:
      'Não. Você pode começar por um serviço e somar outros depois. O pacote completo existe para quem quer tudo conectado desde o início.',
  },
  {
    pergunta: 'Quanto tempo leva para um site ficar pronto?',
    resposta: 'Depende do tamanho do projeto. Depois do diagnóstico, enviamos um cronograma com cada etapa.',
  },
  {
    pergunta: 'Vocês atendem empresas de qualquer cidade?',
    resposta: 'Sim. Todo o processo pode ser feito de forma remota, com reuniões online e acompanhamento pelo WhatsApp.',
  },
  {
    pergunta: 'Como funciona o diagnóstico gratuito?',
    resposta:
      'Você preenche o formulário, nós analisamos a sua presença digital e marcamos uma conversa para mostrar oportunidades e próximos passos.',
  },
  {
    pergunta: 'O investimento em anúncios está incluso?',
    resposta: 'Não. A verba de anúncios é paga direto às plataformas. Nós cuidamos da estratégia, da criação e da gestão.',
  },
  {
    pergunta: 'Eu fico com os arquivos da minha marca e do meu site?',
    resposta: 'Sim. Ao final do projeto, todos os arquivos e acessos são entregues a você.',
  },
];

export const valores = [
  { titulo: 'Missão', texto: 'Conectar marcas ao público certo com estratégia, design e tecnologia trabalhando juntos.' },
  { titulo: 'Visão', texto: 'Ser a agência que pequenas e médias empresas chamam quando querem crescer de verdade.' },
  { titulo: 'Valores', texto: 'Clareza no que prometemos, cuidado no que entregamos e foco no resultado do cliente.' },
];

// Números da agência: só dados REAIS. Enquanto não houver, ficam como espaço reservado.
export const numeros = [
  { valor: '[00]', rotulo: 'projetos entregues' },
  { valor: '[00]', rotulo: 'clientes atendidos' },
  { valor: '[00]', rotulo: 'anos de experiência' },
];

// Seção "Impacto" do Início (logo abaixo de "Sobre a Nexus").
// ATENÇÃO: todos os valores abaixo são PROVISÓRIOS, só para visualizar o layout e as animações.
// Troque pelos números reais da Nexus antes de publicar. As séries alimentam os gráficos.
export const impacto = {
  citacao: 'Não entregamos peças soltas. Cada projeto é uma parceria em que marca, site e anúncios trabalham pela mesma meta.',
  autor: 'Equipe Nexus',
  cargo: 'Estratégia, design e tecnologia',
  projetos: {
    valor: 120, sufixo: '+', rotulo: 'projetos entregues',
    serie: [3, 5, 4, 7, 8, 7, 10, 12, 11, 14, 16, 19], // projetos por mês, últimos 12 meses
  },
  renovacao: { valor: 87, sufixo: '%', rotulo: 'dos clientes seguem com a gente depois do primeiro projeto' },
  alcance: {
    valor: 3.2, casas: 1, sufixo: 'x', rotulo: 'crescimento médio de alcance dos clientes nos seis primeiros meses',
    serie: [1, 1.08, 1.2, 1.15, 1.42, 1.6, 1.78, 1.9, 2.3, 2.55, 2.9, 3.2],
  },
};

// Modelos de site por segmento (página Serviços, roda "Criação e desenvolvimento").
// Cada card leva à página do segmento no portfólio de modelos. As capas ficam em public/modelos/<segmento>.webp,
// tiradas do próprio portfólio (1000 px de largura, WebP). modelo: o nome do site de demonstração; nicho: o nome
// completo do segmento no portfólio. A roda (Serviços) usa titulo/descricao; a vitrine (Início) usa modelo/nicho.
export const portfolioModelos = 'https://portfolio-modelos.web.app';

export const modelosSite = [
  { segmento: 'restaurantes', modelo: 'Siri na Lata', nicho: 'Restaurantes e bares', titulo: 'Restaurantes', descricao: 'Cardápio, porções e reservas' },
  { segmento: 'lanches', modelo: 'Fornalha', nicho: 'Lanches e fast food', titulo: 'Lanches', descricao: 'Hamburguerias e pizzarias com pedido' },
  { segmento: 'bebidas', modelo: 'N3 Drinks', nicho: 'Bebidas e conveniência', titulo: 'Bebidas', descricao: 'Distribuidoras com carrinho no WhatsApp' },
  { segmento: 'saloes', modelo: 'Mecha', nicho: 'Salões de beleza', titulo: 'Salões', descricao: 'Agenda por profissional e área do cliente' },
  { segmento: 'barbearias', modelo: 'Cobre', nicho: 'Barbearias', titulo: 'Barbearias', descricao: 'Serviços, equipe e agendamento' },
  { segmento: 'estetica', modelo: 'Camélia', nicho: 'Estética', titulo: 'Estética', descricao: 'Procedimentos faciais e corporais' },
  { segmento: 'clinicas', modelo: 'Salvi', nicho: 'Clínicas', titulo: 'Clínicas', descricao: 'Odontologia e nutrição' },
  { segmento: 'academias', modelo: 'Cerne', nicho: 'Academias', titulo: 'Academias', descricao: 'Planos, modalidades e portal do aluno' },
  { segmento: 'escritorios', modelo: 'Cotavia', nicho: 'Escritórios', titulo: 'Escritórios', descricao: 'Advocacia, contabilidade e consultoria' },
  { segmento: 'automotivo', modelo: 'Pistão', nicho: 'Automotivo', titulo: 'Automotivo', descricao: 'Oficinas, auto centers e lava car' },
  { segmento: 'provedores', modelo: 'Vyra', nicho: 'Provedores de internet', titulo: 'Provedores', descricao: 'Planos de fibra e assinatura online' },
  { segmento: 'marca-propria', modelo: 'Aura', nicho: 'Marca própria', titulo: 'Marca própria', descricao: 'Loja de produto com clube de assinatura' },
  { segmento: 'turismo', modelo: 'Peakalika', nicho: 'Turismo', titulo: 'Turismo', descricao: 'Agência de viagens e vistos' },
].map((m) => ({ ...m, link: `${portfolioModelos}/${m.segmento}/`, imagem: `/modelos/${m.segmento}.webp` }));
