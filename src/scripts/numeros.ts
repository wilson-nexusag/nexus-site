// Gráficos da seção Impacto: ao entrar na tela, o bloco ganha .ativo (barras, anel e linha animam por CSS)
// e os números [data-contar] contam do zero até o valor. Com movimento reduzido, tudo fica pronto de cara.
export function iniciarNumeros(reduzido: boolean) {
  const blocos = document.querySelectorAll<HTMLElement>('[data-grafico]');
  if (!blocos.length) return;

  const formatar = (n: number, casas: number) =>
    n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });

  const contar = (el: HTMLElement) => {
    const alvo = Number(el.dataset.contar);
    const casas = Number(el.dataset.casas || 0);
    const duracao = 2000;
    const inicio = performance.now() + 250;
    el.textContent = formatar(0, casas);
    const passo = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - inicio) / duracao));
      const suave = 1 - Math.pow(1 - p, 4);
      el.textContent = formatar(alvo * suave, casas);
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };

  const ativar = (bloco: HTMLElement) => {
    bloco.classList.add('ativo');
    if (!reduzido) bloco.querySelectorAll<HTMLElement>('[data-contar]').forEach(contar);
  };

  if (reduzido || !('IntersectionObserver' in window)) {
    blocos.forEach(ativar);
    return;
  }
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) {
          ativar(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.35 },
  );
  blocos.forEach((b) => io.observe(b));
}
