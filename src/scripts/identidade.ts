// Identidade visual em Projetos (ver IdentidadeVisual.astro): amplia a prancha da marca.
import type Lenis from 'lenis';

export function iniciarIdentidade(lenis: Lenis | null) {
  const caixa = document.querySelector<HTMLDialogElement>('[data-kit-caixa]');
  if (!caixa || typeof caixa.showModal !== 'function') return;
  const imagem = caixa.querySelector<HTMLImageElement>('[data-kit-imagem]')!;
  const nome = caixa.querySelector<HTMLElement>('[data-kit-nome]')!;

  document.querySelectorAll<HTMLButtonElement>('[data-prancha]').forEach((b) =>
    b.addEventListener('click', () => {
      imagem.src = b.dataset.prancha || '';
      imagem.alt = `Prancha de identidade visual de ${b.dataset.nome}`;
      nome.textContent = b.dataset.nome || '';
      caixa.showModal();
      lenis?.stop();
    }),
  );
  caixa.querySelector('[data-kit-fechar]')?.addEventListener('click', () => caixa.close());
  caixa.addEventListener('click', (e) => { if (e.target === caixa) caixa.close(); });
  caixa.addEventListener('close', () => lenis?.start());
}
