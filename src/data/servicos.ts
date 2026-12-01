// Serviços da Nexus. Textos PROVISÓRIOS (fictícios), revisar antes de publicar.

export type Categoria = 'identidade' | 'sites' | 'trafego' | 'marketing' | 'softwares';

export interface Servico {
  slug: string;
  titulo: string;
  subtitulo: string;
  descricao: string;
  entregas: string[];
  categoria: Categoria; // usada para o visual de prévia
  cor: string;
}

export const servicos: Servico[] = [
  {
    slug: 'trafego-pago',
    titulo: 'Tráfego pago',
    subtitulo: 'Anúncios que encontram quem já está procurando por você.',
    descricao:
      'Planejamos, criamos e otimizamos campanhas no Meta Ads e no Google Ads com foco em contatos e vendas, não em curtidas.',
    entregas: ['Planejamento de campanhas', 'Configuração de pixel e conversões', 'Otimização contínua', 'Relatórios claros'],
    categoria: 'trafego',
    cor: 'var(--laranja)',
  },
  {
    slug: 'identidade-visual',
    titulo: 'Identidade visual',
    subtitulo: 'Uma marca que se reconhece de longe e se lembra depois.',
    descricao:
      'Do conceito ao manual de marca: logo, paleta, tipografia e aplicações pensadas para funcionar no digital e no impresso.',
    entregas: ['Conceito e logotipo', 'Paleta e tipografia', 'Manual de marca', 'Aplicações principais'],
    categoria: 'identidade',
    cor: 'var(--lilas)',
  },
  {
    slug: 'criacao-de-sites',
    titulo: 'Criação de sites',
    subtitulo: 'Sites rápidos, bonitos e feitos para converter.',
    descricao:
      'Sites institucionais e landing pages com design próprio, carregamento rápido e estrutura pronta para anúncios e SEO.',
    entregas: ['Site institucional', 'Landing page', 'Otimização de velocidade', 'Estrutura para SEO'],
    categoria: 'sites',
    cor: 'var(--roxo-medio)',
  },
  {
    slug: 'criativos',
    titulo: 'Criativos',
    subtitulo: 'Peças que param o scroll e contam a sua história.',
    descricao:
      'Artes e vídeos curtos para anúncios e redes sociais, criados a partir de testes e do que realmente gera resultado.',
    entregas: ['Artes para anúncios', 'Vídeos curtos', 'Carrosséis', 'Variações para teste'],
    categoria: 'marketing',
    cor: 'var(--verde)',
  },
  {
    slug: 'gestao-de-redes-sociais',
    titulo: 'Gestão de redes sociais',
    subtitulo: 'Presença constante, com cara de marca e não de improviso.',
    descricao:
      'Calendário editorial, produção de conteúdo e acompanhamento das redes para manter a sua marca ativa e coerente.',
    entregas: ['Calendário editorial', 'Produção de posts', 'Legendas e roteiros', 'Acompanhamento mensal'],
    categoria: 'marketing',
    cor: 'var(--lilas)',
  },
  {
    slug: 'marketing-digital',
    titulo: 'Marketing digital',
    subtitulo: 'Estratégia que liga todos os canais num só objetivo.',
    descricao:
      'Diagnóstico, posicionamento e plano de ação integrando conteúdo, anúncios, site e atendimento.',
    entregas: ['Diagnóstico de presença digital', 'Posicionamento', 'Plano de ação', 'Acompanhamento de resultados'],
    categoria: 'marketing',
    cor: 'var(--laranja)',
  },
  {
    slug: 'softwares-e-chatbots',
    titulo: 'Softwares e chatbots',
    subtitulo: 'Automação que atende, qualifica e organiza por você.',
    descricao:
      'Chatbots para WhatsApp e Instagram, automações de atendimento e sistemas sob medida para o dia a dia da sua empresa.',
    entregas: ['Chatbot para WhatsApp', 'Automação de atendimento', 'Integrações', 'Sistemas sob medida'],
    categoria: 'softwares',
    cor: 'var(--verde)',
  },
];

// Opções do campo "Tipo de serviço" do formulário
export const opcoesFormulario = [...servicos.map((s) => s.titulo), 'Pacote completo'];
