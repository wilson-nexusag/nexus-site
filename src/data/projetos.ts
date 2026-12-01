// Projetos do portfólio. TODOS são espaços reservados até recebermos o material real.
// Para cada projeto real: titulo, cliente, categoria, ano, link e imagem (em public/projetos/).

import type { Categoria } from './servicos';

export const categoriasProjetos: { id: Categoria; rotulo: string }[] = [
  { id: 'identidade', rotulo: 'Identidade visual' },
  { id: 'sites', rotulo: 'Sites' },
  { id: 'trafego', rotulo: 'Tráfego pago' },
  { id: 'marketing', rotulo: 'Marketing digital' },
  { id: 'softwares', rotulo: 'Softwares e chatbots' },
];

export interface Projeto {
  titulo: string;
  cliente: string;
  categoria: Categoria;
  ano: string;
  link?: string;
  imagem?: string; // caminho em /projetos/...; sem imagem, mostra a arte de espaço reservado
  destaque?: boolean;
}

export const projetos: Projeto[] = [
  { titulo: 'Site institucional', cliente: '[Cliente]', categoria: 'sites', ano: '[ano]', destaque: true },
  { titulo: 'Identidade completa', cliente: '[Cliente]', categoria: 'identidade', ano: '[ano]', destaque: true },
  { titulo: 'Campanha de captação', cliente: '[Cliente]', categoria: 'trafego', ano: '[ano]', destaque: true },
  { titulo: 'Chatbot de atendimento', cliente: '[Cliente]', categoria: 'softwares', ano: '[ano]' },
  { titulo: 'Landing page de lançamento', cliente: '[Cliente]', categoria: 'sites', ano: '[ano]' },
  { titulo: 'Gestão de redes', cliente: '[Cliente]', categoria: 'marketing', ano: '[ano]' },
  { titulo: 'Rebranding', cliente: '[Cliente]', categoria: 'identidade', ano: '[ano]' },
  { titulo: 'Anúncios de performance', cliente: '[Cliente]', categoria: 'trafego', ano: '[ano]' },
  { titulo: 'Site e catálogo', cliente: '[Cliente]', categoria: 'sites', ano: '[ano]' },
  { titulo: 'Sistema de agendamento', cliente: '[Cliente]', categoria: 'softwares', ano: '[ano]' },
  { titulo: 'Estratégia digital', cliente: '[Cliente]', categoria: 'marketing', ano: '[ano]' },
  { titulo: 'Site de portfólio', cliente: '[Cliente]', categoria: 'sites', ano: '[ano]' },
];

export const rotuloCategoria = (c: Categoria) => categoriasProjetos.find((x) => x.id === c)?.rotulo ?? c;
