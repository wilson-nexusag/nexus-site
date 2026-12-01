// Identidade visual em Projetos (ver IdentidadeVisual.astro): mostra as outras marcas e amplia a prancha.
import type Lenis from 'lenis';

export function iniciarIdentidade(lenis: Lenis | null) {
  document.querySelectorAll<HTMLButtonElement>('[data-kits-mais]').forEach((botao) => {
    const lista = botao.closest('section')?.querySelector<HTMLElement>('[data-kits]');
    if (!lista) return;
    botao.addEventListener('click', () => {
      lista.classList.add('todas');
      botao.parentElement?.remove();
      lenis?.resize();
    });
  });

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
