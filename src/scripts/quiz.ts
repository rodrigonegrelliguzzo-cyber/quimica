// Correção imediata das questões de múltipla escolha. Nada é enviado nem guardado.
document.querySelectorAll<HTMLElement>('.quiz[data-correta]').forEach((box) => {
  const correta = Number(box.dataset.correta);
  const fb = box.querySelector<HTMLElement>('.fb');
  const alts = Array.from(box.querySelectorAll<HTMLButtonElement>('.alt'));
  alts.forEach((b) => {
    b.addEventListener('click', () => {
      if (box.dataset.feito) return;
      box.dataset.feito = '1';
      const escolhida = Number(b.dataset.i);
      alts.forEach((x, j) => {
        x.disabled = true;
        if (j === correta) x.classList.add('ok');
        else if (j === escolhida) x.classList.add('no');
      });
      if (!fb) return;
      const acertou = escolhida === correta;
      fb.hidden = false;
      fb.classList.toggle('no', !acertou);
      const t = document.createElement('b');
      t.textContent = acertou ? 'Isso mesmo.' : 'Ainda não.';
      fb.replaceChildren(t, document.createTextNode(fb.dataset.explica ?? ''));
    });
  });
});
