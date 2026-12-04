// Cartões que revelam a resposta no clique (<Revela>, <CurvasMisturas>).
document.querySelectorAll<HTMLElement>('[data-cartoes]').forEach((s) => {
  if (s.dataset.pronto) return;
  s.dataset.pronto = '1';
  const itens = [...s.querySelectorAll<HTMLElement>('.rev-item')];
  const abre = (li: HTMLElement, v: boolean) => {
    const b = li.querySelector<HTMLButtonElement>('.rev-botao')!;
    li.querySelector<HTMLElement>('.rev-resp')!.hidden = !v;
    b.hidden = v;
    b.setAttribute('aria-expanded', String(v));
    li.classList.toggle('aberto', v);
  };
  itens.forEach((li) => li.querySelector('.rev-botao')?.addEventListener('click', () => abre(li, true)));
  s.querySelector('[data-rev-todas]')?.addEventListener('click', () => itens.forEach((li) => abre(li, true)));
  s.querySelector('[data-rev-esconder]')?.addEventListener('click', () => itens.forEach((li) => abre(li, false)));
});
