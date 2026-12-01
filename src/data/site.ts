// Dados gerais da agência. Tudo marcado com [preencher] precisa de informação real.

export const site = {
  nome: 'Nexus',
  marca: 'nexusag',
  descricao:
    'Agência digital que conecta identidade, sites, tráfego e conteúdo para marcas que querem crescer com consistência.',
  contato: {
    whatsapp: '[preencher]',
    whatsappLink: '', // ex.: https://wa.me/5500000000000
    email: '[preencher]',
    instagram: '[preencher]',
    instagramLink: '',
    cidade: '[preencher]',
  },
  // Destino do formulário. Vazio de propósito: o backend será configurado depois.
  formularioEndpoint: '',
};

export const menu = [
  { href: '/', rotulo: 'Início' },
  { href: '/sobre', rotulo: 'Sobre nós' },
  { href: '/servicos', rotulo: 'Serviços' },
  { href: '/projetos', rotulo: 'Projetos' },
  { href: '/contato', rotulo: 'Contato' },
];
