// Kits de identidade visual (marcas fictícias, modelos de portfólio). Pranchas em public/identidade/.
// Cada prancha tem 1500 x 1000 px: logo principal, paleta, tipografia e as variações de layout e de cor.

export interface MarcaIdentidade {
  slug: string;
  nome: string;
  segmento: string;
  paleta: [string, string, string];
}

export const marcasIdentidade: MarcaIdentidade[] = [
  { slug: 'aurora-solar', nome: 'Aurora Solar', segmento: 'Energia solar', paleta: ['#F97316', '#FACC15', '#3B1D0A'] },
  { slug: 'tupa-cafe', nome: 'Tupã Café', segmento: 'Cafeteria', paleta: ['#7C4A2D', '#D9A066', '#2B1810'] },
  { slug: 'vertice-advocacia', nome: 'Vértice Advocacia', segmento: 'Advocacia', paleta: ['#1E3A5F', '#C8A25B', '#0F1B2D'] },
  { slug: 'mare-alta', nome: 'Maré Alta Surf', segmento: 'Surf shop', paleta: ['#0284C7', '#22D3EE', '#082F49'] },
  { slug: 'lumen-odonto', nome: 'Lumen Odonto', segmento: 'Clínica odontológica', paleta: ['#0F766E', '#2DD4BF', '#042F2E'] },
  { slug: 'brasa-lenha', nome: 'Brasa & Lenha', segmento: 'Churrascaria', paleta: ['#B91C1C', '#F59E0B', '#1C0A0A'] },
  { slug: 'pixel-forge', nome: 'Pixel Forge', segmento: 'Estúdio de games', paleta: ['#7C3AED', '#22D3EE', '#1E1B4B'] },
  { slug: 'orbita-fit', nome: 'Órbita Fit', segmento: 'Academia', paleta: ['#16A34A', '#A3E635', '#052E16'] },
  { slug: 'casa-cobre', nome: 'Casa Cobre', segmento: 'Arquitetura', paleta: ['#B45309', '#0F766E', '#292524'] },
  { slug: 'flora-atelier', nome: 'Flora Atelier', segmento: 'Floricultura', paleta: ['#BE185D', '#F9A8D4', '#500724'] },
  { slug: 'nimbus-cloud', nome: 'Nimbus Cloud', segmento: 'Software SaaS', paleta: ['#2563EB', '#38BDF8', '#0B1B3A'] },
  { slug: 'rota-express', nome: 'Rota Express', segmento: 'Logística', paleta: ['#F5B800', '#111827', '#111827'] },
  { slug: 'doce-vila', nome: 'Doce Vila', segmento: 'Confeitaria', paleta: ['#F472B6', '#6EE7B7', '#4A1D34'] },
  { slug: 'zenite-capital', nome: 'Zênite Capital', segmento: 'Investimentos', paleta: ['#064E3B', '#FBBF24', '#022C22'] },
  { slug: 'iris-otica', nome: 'Íris Ótica', segmento: 'Ótica', paleta: ['#4338CA', '#A5B4FC', '#1E1B4B'] },
  { slug: 'terra-viva', nome: 'Terra Viva', segmento: 'Agro orgânico', paleta: ['#3F6212', '#84CC16', '#1A2E05'] },
  { slug: 'pulso-clinica', nome: 'Pulso Clínica', segmento: 'Clínica médica', paleta: ['#E11D48', '#FDA4AF', '#4C0519'] },
  { slug: 'cobalto-barbearia', nome: 'Cobalto Barbearia', segmento: 'Barbearia', paleta: ['#1D4ED8', '#DC2626', '#0B1220'] },
  { slug: 'alvorada-pet', nome: 'Alvorada Pet', segmento: 'Pet shop', paleta: ['#0891B2', '#FB923C', '#083344'] },
  { slug: 'quark-labs', nome: 'Quark Labs', segmento: 'Laboratório de pesquisa', paleta: ['#0F172A', '#4ADE80', '#0F172A'] },
].map((m) => ({ ...m, paleta: m.paleta as [string, string, string] }));

export const layoutsIdentidade = ['Horizontal', 'Vertical', 'Só nome', 'Só símbolo', 'Avatar'];

// Recortes da prancha mostrados no card, em pixels da prancha (x, y, largura); a altura segue a proporção 4:3.
export const recortesPrancha = [
  { rotulo: 'Logo principal e fundos', x: 40, y: 130, l: 900 },
  { rotulo: 'Paleta e tipografia', x: 960, y: 133, l: 500 },
  { rotulo: 'Aplicações do logo', x: 960, y: 622, l: 500 },
];

export const quantasMarcas = 6; // marcas mostradas na página de Projetos, na ordem da lista
