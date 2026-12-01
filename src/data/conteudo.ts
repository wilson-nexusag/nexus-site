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

// Modelos de site por segmento (página Serviços, roda "Criação e desenvolvimento").
// Cada card leva à página do segmento no portfólio de modelos. As capas ficam em public/modelos/<segmento>.webp,
// tiradas do próprio portfólio (1000 px de largura, WebP).
export const portfolioModelos = 'https://portfolio-modelos.web.app';

export const modelosSite = [
  { segmento: 'restaurantes', titulo: 'Restaurantes', descricao: 'Cardápio, porções e reservas' },
  { segmento: 'lanches', titulo: 'Lanches', descricao: 'Hamburguerias e pizzarias com pedido' },
  { segmento: 'bebidas', titulo: 'Bebidas', descricao: 'Distribuidoras com carrinho no WhatsApp' },
  { segmento: 'saloes', titulo: 'Salões', descricao: 'Agenda por profissional e área do cliente' },
  { segmento: 'barbearias', titulo: 'Barbearias', descricao: 'Serviços, equipe e agendamento' },
  { segmento: 'estetica', titulo: 'Estética', descricao: 'Procedimentos faciais e corporais' },
  { segmento: 'clinicas', titulo: 'Clínicas', descricao: 'Odontologia e nutrição' },
  { segmento: 'academias', titulo: 'Academias', descricao: 'Planos, modalidades e portal do aluno' },
  { segmento: 'escritorios', titulo: 'Escritórios', descricao: 'Advocacia, contabilidade e consultoria' },
  { segmento: 'automotivo', titulo: 'Automotivo', descricao: 'Oficinas, auto centers e lava car' },
  { segmento: 'provedores', titulo: 'Provedores', descricao: 'Planos de fibra e assinatura online' },
  { segmento: 'marca-propria', titulo: 'Marca própria', descricao: 'Loja de produto com clube de assinatura' },
  { segmento: 'turismo', titulo: 'Turismo', descricao: 'Agência de viagens e vistos' },
].map((m) => ({ ...m, link: `${portfolioModelos}/${m.segmento}/`, imagem: `/modelos/${m.segmento}.webp` }));
