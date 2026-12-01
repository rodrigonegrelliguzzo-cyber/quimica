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

  // Filamento de ferro × tungstênio esquentando até 2.500 °C.
  lampada(p, el) {
    const FE = 170, W = 470, FY = 200, PF_FE = 1538, TMAX = 2500;
    const T = 20 + (TMAX - 20) * seg(p, 0.04, 0.62);
    const pDerrete = 0.04 + ((PF_FE - 20) / (TMAX - 20)) * 0.58;
    const temp = el('temp');
    if (temp) temp.textContent = `${(Math.round(T / 10) * 10).toLocaleString('pt-BR')} °C`;

    const brilho = (t: number) => Math.pow(seg(t, 650, TMAX), 1.4);
    const pinta = (k: string, cor: string) => {
      at(el(`${k}-esq-fio`), 'stroke', cor);
      at(el(`${k}-dir-fio`), 'stroke', cor);
    };

    // tungstênio: esquenta até o fim e fica inteiro
    pinta('w', corIncandescente(T));
    op(el('w-brilho'), brilho(T));
    op(el('w-luz'), 0.55 * seg(T, 1200, TMAX));
    op(el('w-raios'), seg(T, 1900, TMAX));
    const ws = el('w-status');
    if (ws) ws.textContent = T >= TMAX - 1 ? 'brilha sem derreter' : '';

    // ferro: igual até 1.538 °C; depois parte, pinga e apaga
    const fs = el('fe-status');
    if (p < pDerrete) {
      pinta('fe', corIncandescente(T));
      op(el('fe-brilho'), brilho(T));
      op(el('fe-luz'), 0.55 * seg(T, 1200, TMAX));
      xf(el('fe-esq'), FE - 40, FY); xf(el('fe-dir'), FE + 40, FY);
      op(el('fe-gota'), 0);
      if (fs) fs.textContent = '';
    } else {
      const q = seg(p, pDerrete, pDerrete + 0.12);
      const esfria = seg(p, pDerrete, pDerrete + 0.16);
      pinta('fe', misturaCor(corIncandescente(PF_FE), '#4a4a4a', esfria));
      op(el('fe-brilho'), brilho(PF_FE) * (1 - seg(p, pDerrete, pDerrete + 0.03)));
      op(el('fe-luz'), 0);
      const cai = easeIn(q) * 58;
      xf(el('fe-esq'), FE - 40, FY, cai); xf(el('fe-dir'), FE + 40, FY, -cai);
      const g = el('fe-gota');
      op(g, 1);
      at(g, 'cy', (FY + easeIn(q) * 66).toFixed(1));
      at(g, 'fill', misturaCor('#ff8a1a', '#5a5a5a', esfria));
      if (fs) fs.textContent = 'derreteu e apagou';
    }
  },

  // Três caixas: sólido (vibra no lugar), líquido (desliza no fundo), gasoso (voa pela caixa).
  // Todo movimento usa frequências inteiras de p, então a volta emenda sem pulo.
  estados(p, el) {
    const TAU = Math.PI * 2;
    const fase = (i: number, k: number) => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
    for (let i = 0; i < 16; i++) {
      // sólido: grade 4 × 4, vibração curta e rápida
      const sx = 15 + 45 + (i % 4) * 30, sy = 72 + 35 + Math.floor(i / 4) * 30;
      xf(el(`s${i}`), 2.6 * Math.sin(TAU * 7 * p + fase(i, 1) * 6), 2.6 * Math.sin(TAU * 9 * p + fase(i, 2) * 6));
      at(el(`s${i}`), 'cx', String(sx)); at(el(`s${i}`), 'cy', String(sy));
      // líquido: juntas no fundo, escorregando umas sobre as outras
      const lx = 240 + 36 + (i % 5) * 27 + (Math.floor(i / 5) % 2) * 13, ly = 72 + 145 - Math.floor(i / 5) * 24;
      const l = el(`l${i}`);
      at(l, 'cx', String(Math.min(lx, 240 + 166))); at(l, 'cy', String(ly));
      xf(l, 9 * Math.sin(TAU * (1 + (i % 2)) * p + fase(i, 3) * 6), 3 * Math.sin(TAU * 2 * p + fase(i, 4) * 6));
    }
    for (let i = 0; i < 10; i++) {
      // gasoso: cada partícula percorre a caixa inteira
      const g = el(`g${i}`);
      at(g, 'cx', String(465 + 90)); at(g, 'cy', String(152));
      const fx = 1 + (i % 2), fy = 1 + (i % 3);
      xf(g, 72 * Math.sin(TAU * fx * p + fase(i, 5) * 6), 62 * Math.sin(TAU * fy * p + fase(i, 6) * 6));
    }
  },

  // Curva de aquecimento da água: −20 °C → 120 °C, com patamares em 0 °C e 100 °C.
  curva(p, el) {
    // trechos em (tempo, temperatura); tempo de 0 a 100
    const P: [number, number][] = [[0, -20], [9, 0], [27, 0], [49, 100], [91, 100], [100, 120]];
    const X = (t: number) => 80 + t * 5;
    const Y = (T: number) => 280 - (T + 20) * (240 / 140);
    const t = 100 * easeOut(seg(p, 0.02, 0.62)) ;
    let d = `M ${X(0)} ${Y(-20)}`, px = 0, pT = -20;
    for (let i = 1; i < P.length; i++) {
      const [t0, T0] = P[i - 1], [t1, T1] = P[i];
      if (t <= t0) break;
      const f = Math.min(1, (t - t0) / (t1 - t0));
      px = t0 + (t1 - t0) * f; pT = T0 + (T1 - T0) * f;
      d += ` L ${X(px).toFixed(1)} ${Y(pT).toFixed(1)}`;
    }
    at(el('linha'), 'd', d);
    at(el('ponto'), 'cx', X(px).toFixed(1)); at(el('ponto'), 'cy', Y(pT).toFixed(1));
    const aparece = (k: string, ini: number) => op(el(k), seg(t, ini, ini + 4));
    aparece('ra', 1); aparece('rb', 11); aparece('rc', 30); aparece('rd', 53); aparece('re', 92);
  },

  // Ciclo da água: Sol → evaporação/transpiração → condensação → precipitação → escoamento/infiltração.
  ciclo(p, el) {
    const frac = (v: number) => v - Math.floor(v);
    op(el('raios'), 0.35 + 0.65 * seg(p, 0, 0.08));

    // vapor subindo do mar e da árvore, sem parar depois que começa
    const liga = seg(p, 0.06, 0.12);
    const sobe = frac((p - 0.06) * 4);
    for (const k of ['vap-mar', 'vap-arv']) {
      if (p < 0.06) { op(el(k), 0); continue; }
      op(el(k), liga * Math.sin(Math.PI * sobe));
      xf(el(k), 0, -sobe * 46);
    }
    op(el('t-evap'), seg(p, 0.1, 0.16)); op(el('t-transp'), seg(p, 0.12, 0.18));

    // nuvem cresce e escurece
    const n = el('nuvem');
    op(n, seg(p, 0.16, 0.22));
    xf(n, 470, 92, 0, 0.45 + 0.55 * easeOut(seg(p, 0.18, 0.4)));
    const esc = seg(p, 0.32, 0.46);
    const cinza = (a: number, b: number) => Math.round(a + (b - a) * esc).toString(16).padStart(2, '0');
    at(el('nuvem-cor'), 'fill', `#${cinza(0xf4, 0xaf)}${cinza(0xf7, 0xbb)}${cinza(0xfa, 0xc7)}`);
    op(el('t-cond'), seg(p, 0.26, 0.32));

    // chuva sobre a serra
    for (let i = 0; i < 9; i++) {
      const g = el(`gota${i}`);
      if (p < 0.42) { op(g, 0); continue; }
      const f = frac((p - 0.42) * 7 + i * 0.37);
      at(g, 'transform', `translate(0,${(118 + f * 92).toFixed(1)})`);
      op(g, seg(p, 0.42, 0.46) * (f < 0.85 ? 1 : (1 - f) / 0.15));
    }
    op(el('t-prec'), seg(p, 0.44, 0.5));

    // rio correndo para o mar e água entrando no solo
    const c = el('correnteza');
    op(c, seg(p, 0.52, 0.58));
    at(c, 'stroke-dashoffset', (-p * 480).toFixed(1));
    op(el('t-esc'), seg(p, 0.55, 0.61));
    const inf = el('infiltra');
    op(inf, seg(p, 0.58, 0.64));
    at(inf, 'stroke-dashoffset', (-p * 160).toFixed(1));
    op(el('t-inf'), seg(p, 0.6, 0.66));
  },
};

// Cor aproximada de um metal aquecido: cinza, vermelho escuro, laranja, amarelo, quase branco.
const PARADAS: [number, string][] = [
  [0, '#4a4a4a'], [550, '#4a4a4a'], [700, '#7a1d12'], [1000, '#c62d1f'],
  [1400, '#ff6a1a'], [1900, '#ffb02e'], [2300, '#ffe58a'], [2500, '#fff8e6'],
];
function corIncandescente(t: number) {
  for (let i = 1; i < PARADAS.length; i++) {
    const [t1, c1] = PARADAS[i];
    if (t <= t1) {
      const [t0, c0] = PARADAS[i - 1];
      return misturaCor(c0, c1, t1 === t0 ? 1 : (t - t0) / (t1 - t0));
    }
  }
  return PARADAS[PARADAS.length - 1][1];
}
function misturaCor(a: string, b: string, k: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * cl01(k)).toString(16).padStart(2, '0')).join('');
}

type Estado = {
  fig: HTMLElement; fn: Render; el: El; p: number;
  tocando: boolean; visivel: boolean; manual: boolean; dur: number;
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
      dur: Number(fig.dataset.duracao) || DURACAO,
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
    c.p += dt / c.dur;
    if (c.p > 1) c.p -= 1;
    c.fn(c.p, c.el);
    if (c.scrub) c.scrub.value = String(Math.round(c.p * 1000));
  }
  requestAnimationFrame(quadro);
}

iniciar();
requestAnimationFrame(quadro);
