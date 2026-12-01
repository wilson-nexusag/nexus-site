// Criativos de anúncios por nicho, exibidos no carrossel da Início. Arquivos em public/criativos/.

export type TipoCriativo = 'card' | 'carrossel' | 'motion';

export interface Criativo {
  nicho: string;
  tipo: TipoCriativo;
  imagens: string[]; // card: 1 imagem; carrossel: telas na ordem; motion: capa do vídeo
  video?: string;
}

const nichos = {
  provedores: 'Provedores de internet',
  restaurantes: 'Restaurantes',
  assessorias: 'Assessorias e consultorias',
} as const;

type Nicho = keyof typeof nichos;
const telas: Record<Nicho, number> = { provedores: 3, restaurantes: 5, assessorias: 5 };

const caminho = (n: Nicho, arquivo: string) => `/criativos/${n}-${arquivo}`;

const criar = (n: Nicho, tipo: TipoCriativo): Criativo => {
  if (tipo === 'card') return { nicho: nichos[n], tipo, imagens: [caminho(n, 'card-1.jpg')] };
  if (tipo === 'motion') return { nicho: nichos[n], tipo, imagens: [caminho(n, 'motion-1.jpg')], video: caminho(n, 'motion-1.mp4') };
  return { nicho: nichos[n], tipo, imagens: Array.from({ length: telas[n] }, (_, i) => caminho(n, `carrossel-${i + 1}.jpg`)) };
};

// Ordem intercalada para que nichos e formatos nunca se repitam lado a lado.
export const criativos: Criativo[] = [
  criar('provedores', 'card'),
  criar('restaurantes', 'motion'),
  criar('assessorias', 'carrossel'),
  criar('provedores', 'carrossel'),
  criar('restaurantes', 'card'),
  criar('assessorias', 'motion'),
  criar('provedores', 'motion'),
  criar('restaurantes', 'carrossel'),
  criar('assessorias', 'card'),
];

export const rotuloTipo = (c: Criativo) =>
  c.tipo === 'card' ? 'Card de anúncio' : c.tipo === 'motion' ? 'Motion para anúncio' : `Carrossel em ${c.imagens.length} telas`;
