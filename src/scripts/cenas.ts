// Motor das cenas animadas.
// Cada cena é uma função render(p) com p de 0 a 1 que posiciona os elementos do SVG.
// Os elementos são achados por data-el dentro da própria figura, então a mesma cena
// pode aparecer mais de uma vez numa página sem conflito.

type El = (chave: string) => SVGElement | null;
type Render = (p: number, el: El) => void;

const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const easeIn = (p: number) => p * p * p;
const cl01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (p: number, a: number, b: number) => cl01((p - a) / (b - a));

function xf(n: Element | null, x: number, y: number, rot = 0, sx?: number, sy?: number) {
  if (!n) return;
  let t = `translate(${x.toFixed(1)},${y.toFixed(1)})`;
  if (rot) t += ` rotate(${rot.toFixed(1)})`;
  if (sx !== undefined) t += ` scale(${sx.toFixed(3)},${(sy ?? sx).toFixed(3)})`;
  n.setAttribute('transform', t);
}
const op = (n: Element | null, v: number) => n?.setAttribute('opacity', v.toFixed(3));
const at = (n: Element | null, k: string, v: string) => n?.setAttribute(k, v);

const CENAS: Record<string, Render> = {
  // Três sólidos de mesmo volume soltos na água.
  densidade(p, el) {
    const SURF = 265, BOT = 592, t = p * 52;
    let d = `M 216 ${SURF} `, s = d;
    for (let x = 216; x <= 484; x += 12) {
      const y = (SURF + Math.sin(x / 34 + t * 0.35) * 3.2).toFixed(1);
      d += `L ${x} ${y} `; s += `L ${x} ${y} `;
    }
    d += `L 466 ${BOT} Q 464 611 440 611 L 260 611 Q 236 611 234 ${BOT} Z`;
    at(el('agua'), 'd', d);
    at(el('superficie'), 'd', s);
    const cai = (t0: number, t1: number, y0: number, y1: number) =>
      p <= t0 ? y0 : y0 + easeOut(Math.min((p - t0) / (t1 - t0), 1)) * (y1 - y0);
    const bob = Math.sin(p * Math.PI * 4) * 2.4;
    xf(el('isopor'), 288, cai(0.0, 0.26, -70, SURF - 8) + (p > 0.26 ? bob : 0), -7);
    xf(el('bola'), 352, cai(0.06, 0.52, -70, 432) + (p > 0.52 ? bob * 0.5 : 0));
    xf(el('parafuso'), 416, cai(0.12, 0.34, -70, 562), 9);
  },

  // Martelo parte o diamante.
  tenacidade(p, el) {
    const HIT = 0.34, CX = 350, CY = 420;
    let my: number;
    if (p < HIT) my = -200 + easeIn(seg(p, 0, HIT)) * 200;
    else if (p < HIT + 0.22) my = -200 * easeOut(seg(p, HIT, HIT + 0.22));
    else my = -200;
    xf(el('martelo'), CX, CY - 150 + my);
    const partiu = p >= HIT;
    op(el('inteiro'), partiu ? 0 : 1);
    op(el('esq'), partiu ? 1 : 0);
    op(el('dir'), partiu ? 1 : 0);
    if (!partiu) {
      xf(el('inteiro'), CX, CY); xf(el('esq'), CX, CY); xf(el('dir'), CX, CY);
    } else {
      const e = easeOut(seg(p, HIT, HIT + 0.3));
      xf(el('esq'), CX - e * 78, CY + e * 10, -e * 16);
      xf(el('dir'), CX + e * 78, CY + e * 10, e * 16);
    }
    op(el('estrela'), p >= HIT && p < HIT + 0.1 ? 1 - seg(p, HIT, HIT + 0.1) : 0);
    xf(el('estrela'), CX, CY - 20);
  },

  // Bloco vira lâmina; tarugo vira fio.
  laminafio(p, el) {
    const golpes = [0.06, 0.3, 0.54];
    let estagio = 0;
    golpes.forEach((g) => { if (p > g) estagio++; });
    let my = 150;
    for (const g of golpes) {
      if (p >= g - 0.1 && p < g) my = 150 - 150 * (1 - easeIn(seg(p, g - 0.1, g)));
      else if (p >= g && p < g + 0.14) my = 150 * easeOut(seg(p, g, g + 0.14));
    }
    if (p > 0.7) my = 150;
    xf(el('martelo'), 200, 360 + my);

    const larg = [110, 170, 240, 310], alt = [110, 72, 50, 38];
    let bw = larg[estagio], bh = alt[estagio];
    golpes.forEach((g, i) => {
      if (p >= g && p < g + 0.06) {
        const k = 1 - seg(p, g, g + 0.06);
        bw = larg[i + 1] + 14 * k; bh = alt[i + 1] - 5 * k;
      }
    });
    const r = el('bloco-r');
    at(r, 'x', (-bw / 2).toFixed(1)); at(r, 'width', bw.toFixed(1));
    at(r, 'y', (-bh).toFixed(1)); at(r, 'height', bh.toFixed(1));
    xf(el('bloco'), 200, 505);

    let faisca = 0;
    golpes.forEach((g) => { if (p >= g && p < g + 0.07) faisca = Math.max(faisca, 1 - seg(p, g, g + 0.07)); });
    op(el('faisca'), faisca);
    xf(el('faisca'), 200, 505 - bh / 2);

    const q = seg(p, 0.05, 0.8);
    xf(el('fieira'), 468, 290);
    at(el('tarugo'), 'd', `M ${(468 - 20 - 128 * (1 - q)).toFixed(1)} 290 L 448 290`);
    const voltas = 2.4 * q, passos = Math.max(2, Math.round(70 * q));
    let d = 'M 488 290 ';
    for (let i = 1; i <= passos; i++) {
      const a = (i / passos) * voltas * Math.PI * 2, raio = 14 + (i / passos) * 56;
      d += `L ${(592 + Math.cos(a - Math.PI / 2) * raio).toFixed(1)} ${(418 + Math.sin(a - Math.PI / 2) * raio).toFixed(1)} `;
    }
    at(el('fio'), 'd', q > 0.02 ? d : 'M 488 290 L 488 290');
  },

  // Açúcar em café quente e frio.
  solubilidade(p, el) {
    const QX = 192, FX = 508, CY = 390;
    xf(el('quente'), QX, CY); xf(el('frio'), FX, CY);
    for (let i = 1; i <= 3; i++) {
      const fase = (p * 2 + i * 0.27) % 1, v = el(`vapor${i}`);
      at(v, 'transform', `translate(0,${(-fase * 34).toFixed(1)})`);
      at(v, 'opacity', (Math.sin(fase * Math.PI) * 0.9).toFixed(2));
    }
    xf(el('floco'), 0, -118 + Math.sin(p * Math.PI * 2) * 4, Math.sin(p * Math.PI * 2) * 10);
    const inicio = [0.02, 0.12, 0.22], dx = [-34, 4, 38];
    for (let i = 0; i < 3; i++) {
      const s = inicio[i];
      const qf = seg(p, s, s + 0.2);
      const y = -230 + easeIn(qf) * 184;
      const dq = seg(p, s + 0.2, s + 0.46);
      xf(el(`q${i + 1}`), QX + dx[i], CY + y + dq * 54, dq * 140, Math.max(1 - dq, 0.001));
      op(el(`q${i + 1}`), qf > 0 ? Math.max(1 - dq, 0) : 0);
      const df = seg(p, s + 0.2, s + 0.62);
      xf(el(`f${i + 1}`), FX + dx[i] * 0.7, CY + y + easeOut(df) * 132, df * 40, 1 - df * 0.35);
      op(el(`f${i + 1}`), qf > 0 ? 1 : 0);
    }
  },

  // Calor sobe pelo metal e para no cabo de plástico.
  condutividade(p, el) {
    const frente = seg(p, 0.05, 0.6);
    at(el('stop1'), 'offset', Math.max(frente - 0.06, 0).toFixed(3));
    at(el('stop2'), 'offset', frente.toFixed(3));
    const w = 1 + Math.sin(p * Math.PI * 6) * 0.06;
    xf(el('chama'), 290, 560, 0, w, 1 + Math.sin(p * Math.PI * 6 + 1) * 0.09);
    op(el('barreira'), p > 0.62 ? 0.55 + 0.45 * Math.abs(Math.sin((p - 0.62) * Math.PI * 5)) : 0);
    xf(el('barreira'), 445, 420);
  },
};

type Estado = {
  fig: HTMLElement; fn: Render; el: El; p: number;
  tocando: boolean; visivel: boolean; manual: boolean;
  btn: HTMLButtonElement | null; scrub: HTMLInputElement | null;
};

const DURACAO = 3400; // ms por volta
const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cenas: Estado[] = [];

function iniciar() {
  document.querySelectorAll<HTMLElement>('figure.demo[data-cena]').forEach((fig) => {
    if (fig.dataset.pronta) return;
    const fn = CENAS[fig.dataset.cena ?? ''];
    if (!fn) return;
    fig.dataset.pronta = '1';
    const el: El = (k) => fig.querySelector(`[data-el="${k}"]`);
    const c: Estado = {
      fig, fn, el, p: 0.995, tocando: false, visivel: false, manual: false,
      btn: fig.querySelector('[data-play]'), scrub: fig.querySelector('.scrub'),
    };
    fn(c.p, el);
    c.btn?.addEventListener('click', () => {
      c.manual = true;
      c.tocando = !c.tocando;
      if (c.tocando && c.p >= 0.99) c.p = 0;
      if (c.btn) c.btn.textContent = c.tocando ? 'Pausar' : 'Tocar';
    });
    c.scrub?.addEventListener('input', () => {
      c.manual = true; c.tocando = false;
      if (c.btn) c.btn.textContent = 'Tocar';
      c.p = Number(c.scrub!.value) / 1000;
      c.fn(c.p, c.el);
    });
    cenas.push(c);
    observador?.observe(fig);
  });
}

const observador = 'IntersectionObserver' in window
  ? new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        const c = cenas.find((x) => x.fig === e.target);
        if (!c) continue;
        c.visivel = e.isIntersecting;
        if (e.isIntersecting && !c.manual && !reduzir) {
          c.p = 0; c.tocando = true;
          if (c.btn) c.btn.textContent = 'Pausar';
        }
        if (!e.isIntersecting && !c.manual) {
          c.tocando = false;
          if (c.btn) c.btn.textContent = 'Tocar';
        }
      }
    }, { threshold: 0.35 })
  : null;

let ultimo = 0;
function quadro(ts: number) {
  const dt = ultimo ? Math.min(ts - ultimo, 80) : 16;
  ultimo = ts;
  for (const c of cenas) {
    if (!c.tocando || !c.visivel) continue;
    c.p += dt / DURACAO;
    if (c.p > 1) c.p -= 1;
    c.fn(c.p, c.el);
    if (c.scrub) c.scrub.value = String(Math.round(c.p * 1000));
  }
  requestAnimationFrame(quadro);
}

iniciar();
requestAnimationFrame(quadro);
