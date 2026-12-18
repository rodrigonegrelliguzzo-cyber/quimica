// Motor das cenas animadas.
// Cada cena é uma função render(p) com p de 0 a 1 que posiciona os elementos do SVG.
// Os elementos são achados por data-el dentro da própria figura, então a mesma cena
// pode aparecer mais de uma vez numa página sem conflito.

type El = (chave: string) => SVGElement | null;
type Render = (p: number, el: El) => void;

const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const easeIn = (p: number) => p * p * p;
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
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

  // Aula 4: partículas tremendo nas quatro caixas (substância simples, composta, misturas).
  substancias(p, el) {
    const TAU = Math.PI * 2;
    const treme = (k: string, n: number, amp: number, gira: boolean) => {
      for (let i = 0; i < n; i++) {
        const g = el(`${k}${i}`) as SVGElement | null;
        if (!g) continue;
        const x = Number(g.dataset.x), y = Number(g.dataset.y);
        const dx = amp * Math.sin(TAU * (2 + (i % 3)) * p + i * 1.7);
        const dy = amp * Math.sin(TAU * (3 + (i % 2)) * p + i * 2.3);
        xf(g, x + dx, y + dy, gira ? i * 41 + 25 * Math.sin(TAU * p + i) : 0);
      }
    };
    treme('a', 7, 5, true); treme('b', 6, 5, true); treme('c', 8, 6, true);
    treme('d', 5, 2.5, false); treme('e', 5, 2.5, true);
  },

  // Aula 6: curvas de solubilidade e uma solução saturada de KNO₃ esfriando de 60 °C a 20 °C.
  'solubilidade-curva'(p, el) {
    const X = (T: number) => 80 + T * 4.8, Y = (S: number) => 290 - S;
    const kno3: [number, number][] = [[0, 13.3], [10, 20.9], [20, 31.6], [30, 45.8], [40, 63.9], [50, 85.5], [60, 110]];
    at(el('kno3'), 'stroke-dashoffset', (100 - 100 * easeOut(seg(p, 0.02, 0.3))).toFixed(1));
    at(el('nacl'), 'stroke-dashoffset', (100 - 100 * easeOut(seg(p, 0.1, 0.34))).toFixed(1));
    op(el('r-kno3'), seg(p, 0.26, 0.32)); op(el('r-nacl'), seg(p, 0.3, 0.36)); op(el('r-ins'), seg(p, 0.34, 0.4));
    // ponto: aparece em 60 °C e desce pela curva até 20 °C
    const f = easeOut(seg(p, 0.5, 0.72));
    const T = 60 - 40 * f;
    let S = 110;
    for (let i = 1; i < kno3.length; i++) {
      const [t0, s0] = kno3[i - 1], [t1, s1] = kno3[i];
      if (T >= t0 && T <= t1) { S = s0 + (s1 - s0) * (T - t0) / (t1 - t0); break; }
    }
    const pt = el('ponto');
    op(pt, seg(p, 0.4, 0.45));
    at(pt, 'cx', X(T).toFixed(1)); at(pt, 'cy', Y(S).toFixed(1));
    op(el('r-sat'), seg(p, 0.42, 0.47) * (1 - seg(p, 0.5, 0.55)));
    op(el('nivel'), 0.7 * seg(p, 0.72, 0.76)); op(el('queda'), 0.9 * seg(p, 0.74, 0.8));
    op(el('r-crist'), seg(p, 0.78, 0.84));
  },

  // Aula 7: funil de separação — a água (embaixo) escorre, o óleo fica.
  funil(p, el) {
    const abre = seg(p, 0.06, 0.12), fecha = seg(p, 0.6, 0.66);
    const aberta = abre * (1 - fecha);
    xf(el('torneira'), 200, 268, 90 * aberta);
    const esc = easeOut(seg(p, 0.12, 0.6));
    const topoAgua = 140 + esc * 112, topoOleo = 100 + esc * 112 * 0.55;
    at(el('oleo'), 'y', topoOleo.toFixed(1)); at(el('oleo'), 'height', Math.max(0, topoAgua - topoOleo).toFixed(1));
    at(el('agua'), 'y', topoAgua.toFixed(1)); at(el('agua'), 'height', Math.max(0, 260 - topoAgua).toFixed(1));
    op(el('gotas'), aberta > 0.5 && esc < 0.99 ? 1 : 0);
    for (let i = 0; i < 3; i++) {
      const f = (p * 9 + i / 3) % 1;
      at(el(`g${i}`), 'cy', (300 + f * 60).toFixed(1));
    }
    const nivel = 50 * esc;
    at(el('bequer-agua'), 'y', (370 - nivel).toFixed(1)); at(el('bequer-agua'), 'height', nivel.toFixed(1));
    xf(el('r-oleo'), 0, (topoOleo - 100) + 30 * esc); xf(el('r-agua'), 0, esc * 150);
  },

  // Aula 8: feixe de raios catódicos entortando para a placa positiva.
  raios(p, el) {
    const liga = easeOut(seg(p, 0.3, 0.45));
    op(el('placa-sup'), 0.35 + 0.65 * liga); op(el('placa-inf'), 0.35 + 0.65 * liga);
    op(el('sinal-sup'), 0.35 + 0.65 * liga); op(el('sinal-inf'), 0.35 + 0.65 * liga);
    const yFim = 136 - 58 * liga, yMeio = 136 - 18 * liga;
    at(el('feixe'), 'd', `M 72 136 L 270 136 Q 340 ${136 - 4 * liga} 390 ${yMeio.toFixed(1)} L 548 ${yFim.toFixed(1)}`);
    at(el('feixe'), 'stroke-dashoffset', (-p * 440).toFixed(1));
    at(el('brilho'), 'cy', yFim.toFixed(1));
    op(el('r-conclui'), seg(p, 0.5, 0.58));
  },

  // Aula 9: partículas alfa contra a folha de ouro.
  'folha-ouro'(p, el) {
    for (let i = 0; i < 8; i++) {
      const ini = 0.03 + i * 0.05, dur = 0.16;
      const f = seg(p, ini, ini + dur);
      at(el(`rastro${i}`), 'stroke-dashoffset', (100 - 100 * f).toFixed(1));
      const r = el(`rastro${i}`) as SVGPathElement | null;
      const a = el(`alfa${i}`);
      if (r && a && f > 0 && f < 1) {
        const pt = r.getPointAtLength(r.getTotalLength() * f);
        at(a, 'cx', pt.x.toFixed(1)); at(a, 'cy', pt.y.toFixed(1)); op(a, 1);
      } else op(a, 0);
    }
    op(el('r-maioria'), seg(p, 0.3, 0.36)); op(el('r-desvia'), seg(p, 0.4, 0.46)); op(el('r-volta'), seg(p, 0.52, 0.58));
  },

  // Aula 9: o elétron sobe de nível com energia e volta emitindo um fóton.
  salto(p, el) {
    const sobe = easeOut(seg(p, 0.2, 0.3)), desce = easeIn(seg(p, 0.42, 0.5));
    const r = 45 + 60 * sobe - 60 * desce;
    at(el('eletron'), 'cx', (170 + r).toFixed(1));
    op(el('chama'), seg(p, 0.04, 0.1) * (1 - seg(p, 0.3, 0.36)));
    at(el('energia'), 'stroke-dashoffset', (-p * 300).toFixed(1));
    op(el('r-sobe'), seg(p, 0.22, 0.28));
    at(el('foton'), 'stroke-dashoffset', (100 - 100 * seg(p, 0.48, 0.66)).toFixed(1));
    op(el('r-luz'), seg(p, 0.6, 0.66));
  },

  // Aula 10: nêutrons aparecem nos isótopos do hidrogênio; os elétrons giram sem parar.
  isotopos(p, el) {
    const TAU = Math.PI * 2, xs = [105, 300, 495];
    op(el('n10'), seg(p, 0.12, 0.2)); op(el('n20'), seg(p, 0.22, 0.3)); op(el('n21'), seg(p, 0.3, 0.38));
    xs.forEach((x, k) => {
      const a = TAU * p * (k + 1) + k * 2;
      at(el(`e${k}`), 'cx', (x + 62 * Math.cos(a)).toFixed(1)); at(el(`e${k}`), 'cy', (140 + 62 * Math.sin(a)).toFixed(1));
    });
  },

  // Aula 11: o elétron da última camada do sódio passa para o cloro.
  ions(p, el) {
    const f = easeOut(seg(p, 0.14, 0.42));
    // arco por cima, do sódio (222,130) ao cloro (378,130)
    const x = 222 + 156 * f, y = 130 - Math.sin(Math.PI * f) * 60;
    at(el('viajante'), 'cx', x.toFixed(1)); at(el('viajante'), 'cy', y.toFixed(1));
    const vira = seg(p, 0.44, 0.52);
    op(el('na-ultima'), 1 - 0.8 * vira);
    for (const k of ['na', 'cl']) {
      op(el(`t-${k}`), 1 - vira); op(el(`t-${k}-ion`), vira);
      op(el(`c-${k}`), 1 - vira); op(el(`c-${k}-ion`), vira);
    }
    op(el('q-na'), seg(p, 0.52, 0.58)); op(el('q-cl'), seg(p, 0.56, 0.62));
  },

  // Aula 12: diagrama de Pauling — setas e sequência aparecem em ordem.
  pauling(p, el) {
    const nSetas = 8, nOrdem = 19;
    for (let i = 0; i < nSetas; i++) op(el(`seta${i}`), seg(p, 0.03 + i * 0.065, 0.08 + i * 0.065));
    // em que diagonal cada subnível está, na ordem
    const diag = [0, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7];
    const dentro = [0, 0, 0, 1, 0, 1, 0, 1, 2, 0, 1, 2, 0, 1, 2, 3, 0, 1, 2];
    for (let i = 0; i < nOrdem; i++) {
      const t = 0.06 + diag[i] * 0.065 + dentro[i] * 0.012;
      op(el(`o${i}`), seg(p, t, t + 0.02));
    }
  },

  // Aula 13: os 18 primeiros elementos saem da fila e se dobram em períodos.
  periodicidade(p, el) {
    for (let i = 0; i < 18; i++) {
      const g = el(`t${i}`) as SVGElement | null;
      if (!g) continue;
      const f = easeOut(seg(p, 0.08 + i * 0.012, 0.3 + i * 0.012));
      const x0 = Number(g.dataset.x0), y0 = Number(g.dataset.y0), x1 = Number(g.dataset.x1), y1 = Number(g.dataset.y1);
      const esc = 0.72 + 0.28 * f;
      xf(g, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 0, esc, esc);
    }
    op(el('rotulos'), seg(p, 0.42, 0.48));
    op(el('grupos'), seg(p, 0.48, 0.56));
  },

  // Aula 14: cobre fecha o circuito e a lâmpada acende; enxofre fecha e ela continua apagada.
  circuito(p, el) {
    const c = easeOut(seg(p, 0.05, 0.2)), e = easeOut(seg(p, 0.12, 0.27));
    xf(el('cobre'), 0, -120 * (1 - c));
    xf(el('enxofre'), 0, -120 * (1 - e));
    const luz = seg(p, 0.24, 0.32);
    op(el('brilho0'), 0.85 * luz * (0.9 + 0.1 * Math.sin(Math.PI * 2 * 6 * p)));
    op(el('r-acende'), seg(p, 0.3, 0.36));
    op(el('r-apagada'), seg(p, 0.36, 0.42));
  },

  // Aula 15: Li, Na e K na água — bolhas cada vez mais intensas; o K pega fogo.
  alcalinos(p, el) {
    const TAU = Math.PI * 2;
    const n = [3, 7, 12], vel = [2, 4, 6], amp = [2, 8, 16];
    for (let k = 0; k < 3; k++) {
      const pedaco = el(`pedaco${k}`);
      xf(pedaco, amp[k] * Math.sin(TAU * vel[k] * p), 0);
      for (let j = 0; j < n[k]; j++) {
        const b = el(`b${k}-${j}`);
        const f = (p * vel[k] + j / n[k]) % 1;
        at(b, 'cy', (118 + 80 * f).toFixed(1));
        op(b, f < 0.05 ? f / 0.05 : 1 - f);
      }
    }
    op(el('chama'), 0.6 + 0.4 * Math.abs(Math.sin(TAU * 4 * p)));
  },

  // Aula 16: os blocos s, p, d e f montam o formato da tabela.
  blocos(p, el) {
    op(el('bl-s'), seg(p, 0.04, 0.1)); op(el('r-s'), seg(p, 0.06, 0.12));
    op(el('bl-p'), seg(p, 0.12, 0.18)); op(el('r-p'), seg(p, 0.14, 0.2));
    op(el('bl-d'), seg(p, 0.22, 0.28)); op(el('r-d'), seg(p, 0.24, 0.3));
    op(el('r-degrau'), seg(p, 0.3, 0.34)); op(el('r-degrau-t'), seg(p, 0.3, 0.36));
    const f = easeOut(seg(p, 0.38, 0.46));
    op(el('bl-f'), seg(p, 0.38, 0.42));
    xf(el('bl-f'), 0, -40 * (1 - f));
    op(el('r-f'), seg(p, 0.44, 0.5));
  },

  // Aula 17: átomos do grupo 1 aparecendo e crescendo; os do 3º período encolhendo.
  raio(p, el) {
    for (let i = 0; i < 3; i++) op(el(`c${i}`), seg(p, 0.04 + i * 0.07, 0.1 + i * 0.07));
    op(el('seta-desce'), seg(p, 0.24, 0.28)); op(el('t-desce'), seg(p, 0.26, 0.3));
    for (let i = 0; i < 7; i++) op(el(`l${i}`), seg(p, 0.3 + i * 0.03, 0.34 + i * 0.03));
    op(el('seta-anda'), seg(p, 0.52, 0.56)); op(el('t-anda'), seg(p, 0.54, 0.58));
  },

  // Aula 18: o par de elétrons escorrega para o átomo mais eletronegativo.
  cabo(p, el) {
    for (let i = 0; i < 3; i++) {
      const g = el(`par${i}`) as SVGElement | null;
      if (!g) continue;
      const d = Number(g.dataset.d);
      const f = easeOut(seg(p, 0.1 + i * 0.1, 0.3 + i * 0.1));
      xf(g, d * f + (i === 0 ? 2 * Math.sin(Math.PI * 2 * 3 * p) : 0), 0);
    }
    op(el('r-fim'), seg(p, 0.44, 0.5));
  },

  // Aula 19: os elétrons de valência aparecem em volta dos símbolos de Lewis, de Li (1) a Ne (8).
  octeto(p, el) {
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j <= i; j++) {
        const t = 0.03 + i * 0.045 + j * 0.006;
        op(el(`p${i}-${j}`), seg(p, t, t + 0.02));
      }
    }
    op(el('ne-halo'), 0.8 * seg(p, 0.4, 0.46));
    op(el('r-completo'), seg(p, 0.42, 0.48));
  },

  // Aula 20: os íons chegam de todos os lados e se arrumam no retículo.
  rede(p, el) {
    for (let k = 0; k < 28; k++) {
      const g = el(`i${k}`) as SVGElement | null;
      if (!g) continue;
      const f = easeOut(seg(p, 0.03 + k * 0.006, 0.24 + k * 0.006));
      const x0 = Number(g.dataset.x0), y0 = Number(g.dataset.y0), x1 = Number(g.dataset.x1), y1 = Number(g.dataset.y1);
      xf(g, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
    }
    op(el('legenda'), seg(p, 0.4, 0.46));
    op(el('r-reticulo'), seg(p, 0.42, 0.48));
  },

  // Aula 21: dois H se aproximam e o par de elétrons fica entre os núcleos.
  compartilha(p, el) {
    const TAU = Math.PI * 2;
    const f = easeOut(seg(p, 0.04, 0.28));
    const xa = 150 + 112 * f, xb = 450 - 112 * f;
    xf(el('ha'), xa, 70); xf(el('hb'), xb, 70);
    const g = easeOut(seg(p, 0.28, 0.38));
    const a = TAU * 2 * p;
    // antes: cada elétron gira no seu átomo; depois: os dois ficam entre os núcleos
    const oa = [xa + 34 * Math.cos(a), 70 + 34 * Math.sin(a)];
    const ob = [xb + 34 * Math.cos(a + Math.PI), 70 + 34 * Math.sin(a + Math.PI)];
    const balanca = 3 * Math.sin(TAU * 3 * p);
    const da = [300 + balanca, 58], db = [300 - balanca, 82];
    at(el('ea'), 'cx', (oa[0] + (da[0] - oa[0]) * g).toFixed(1)); at(el('ea'), 'cy', (oa[1] + (da[1] - oa[1]) * g).toFixed(1));
    at(el('eb'), 'cx', (ob[0] + (db[0] - ob[0]) * g).toFixed(1)); at(el('eb'), 'cy', (ob[1] + (db[1] - ob[1]) * g).toFixed(1));
    op(el('r-par'), seg(p, 0.36, 0.42));
    op(el('formulas'), seg(p, 0.42, 0.5));
  },

  // Aula 22: elétrons livres passeando entre os cátions; a camada de cima desliza.
  mar(p, el) {
    const TAU = Math.PI * 2;
    for (let j = 0; j < 16; j++) {
      const a = 1 + (j % 3), b = 1 + ((j + 1) % 2), fa = j * 2.1, fb = j * 1.3;
      at(el(`e${j}`), 'cx', (320 + 232 * Math.sin(TAU * a * p + fa)).toFixed(1));
      at(el(`e${j}`), 'cy', (110 + 84 * Math.sin(TAU * b * p + fb)).toFixed(1));
    }
    const d = 72 * easeOut(seg(p, 0.22, 0.4));
    for (let k = 0; k < 18; k++) {
      const g = el(`c${k}`) as SVGElement | null;
      if (!g) continue;
      const x = Number(g.dataset.x), y = Number(g.dataset.y);
      xf(g, x + (g.dataset.l === '0' ? d : 0), y);
    }
    op(el('r-desliza'), seg(p, 0.4, 0.46));
  },

  // Aula 23: só a lâmpada do copo com água e sal acende; os íons livres se mexem.
  condutora(p, el) {
    const TAU = Math.PI * 2;
    for (let j = 0; j < 8; j++) {
      const g = el(`ion${j}`) as SVGElement | null;
      if (!g) continue;
      xf(g, Number(g.dataset.x) + 9 * Math.sin(TAU * (2 + (j % 3)) * p + j), Number(g.dataset.y) + 7 * Math.cos(TAU * (1 + (j % 2)) * p + j * 1.7));
    }
    for (let j = 0; j < 5; j++) {
      const g = el(`mol${j}`) as SVGElement | null;
      if (!g) continue;
      xf(g, Number(g.dataset.x) + 8 * Math.sin(TAU * (1 + (j % 2)) * p + j * 2), Number(g.dataset.y) + 6 * Math.cos(TAU * 2 * p + j));
    }
    const luz = seg(p, 0.16, 0.26);
    op(el('luz1'), 0.85 * luz * (0.9 + 0.1 * Math.sin(TAU * 6 * p)));
    op(el('r-acende'), seg(p, 0.24, 0.3));
  },

  // Aula 24: as quatro pistas — cor nova, gás, precipitado, luz e calor.
  evidencias(p, el) {
    const TAU = Math.PI * 2;
    op(el('cor'), 0.85 * seg(p, 0.05, 0.3));
    const gas = seg(p, 0.06, 0.12);
    for (let j = 0; j < 9; j++) {
      const f = (p * 3 + j / 9) % 1;
      at(el(`b${j}`), 'cy', (172 - 80 * f).toFixed(1));
      op(el(`b${j}`), gas * (f < 0.1 ? f / 0.1 : 1 - f));
    }
    for (let j = 0; j < 14; j++) {
      const t0 = 0.1 + j * 0.015, f = easeIn(seg(p, t0, t0 + 0.14));
      const y0 = 108 + (j % 4) * 6, y1 = 172 - (j % 2) * 6;
      at(el(`s${j}`), 'cy', (y0 + (y1 - y0) * f).toFixed(1));
      op(el(`s${j}`), seg(p, t0, t0 + 0.03));
    }
    const fogo = seg(p, 0.2, 0.26);
    op(el('chama'), fogo);
    op(el('chama2'), fogo * (0.75 + 0.25 * Math.sin(TAU * 8 * p)));
    op(el('brilho'), fogo * (0.45 + 0.1 * Math.sin(TAU * 5 * p)));
  },

  // Aula 25: as ligações se desfazem e os mesmos átomos formam água.
  rearranjo(p, el) {
    op(el('lig-antes'), 1 - seg(p, 0.1, 0.18));
    op(el('fantasma'), 0.8 * seg(p, 0.22, 0.34));
    const f = easeOut(seg(p, 0.18, 0.4));
    for (const k of ['h0', 'h1', 'h2', 'h3', 'o0', 'o1']) {
      const g = el(k) as SVGElement | null;
      if (!g) continue;
      const x0 = Number(g.dataset.x0), y0 = Number(g.dataset.y0), x1 = Number(g.dataset.x1), y1 = Number(g.dataset.y1);
      xf(g, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - 26 * Math.sin(Math.PI * f));
    }
    op(el('lig-depois'), seg(p, 0.4, 0.46));
    op(el('t-depois'), seg(p, 0.42, 0.48));
    op(el('t-conta'), seg(p, 0.46, 0.52));
  },

  // Aula 26: frasco aberto perde massa (o gás foge); fechado, a balança não muda.
  balanca(p, el) {
    const reage = seg(p, 0.06, 0.12) * (1 - seg(p, 0.5, 0.6));
    for (let k = 0; k < 2; k++) {
      for (let j = 0; j < 8; j++) {
        const f = (p * 4 + j / 8) % 1;
        at(el(`b${k}-${j}`), 'cy', (155 - 36 * f).toFixed(1));
        op(el(`b${k}-${j}`), reage * (1 - f));
      }
    }
    for (let j = 0; j < 6; j++) {
      const f = (p * 3 + j / 6) % 1;
      const g = el(`g${j}`);
      at(g, 'cy', (32 - 30 * f).toFixed(1));
      at(g, 'cx', (140 + (j % 3) * 10 + (j % 2 ? 12 : -12) * f).toFixed(1));
      op(g, 0.8 * reage * (1 - f));
    }
    const v = 312 - 0.9 * easeOut(seg(p, 0.1, 0.5));
    const visor = el('visor0');
    if (visor) visor.textContent = `${v.toFixed(1).replace('.', ',')} g`;
  },

  // Aula 27: síntese junta A e B; decomposição separa AB com calor.
  sintese(p, el) {
    const f = easeOut(seg(p, 0.06, 0.3));
    xf(el('sa'), 62 + 64 * f, 100); xf(el('sb'), 238 - 64 * f, 100);
    op(el('calor'), seg(p, 0.04, 0.1) * (1 - seg(p, 0.38, 0.46)));
    const g = easeOut(seg(p, 0.14, 0.36));
    xf(el('da'), 426 - 56 * g, 100); xf(el('db'), 474 + 56 * g, 100);
  },

  // Aula 28: simples troca (A entra, B sai) e dupla troca (os pares trocam de parceiro).
  troca(p, el) {
    const g = easeOut(seg(p, 0.06, 0.28)), f = easeOut(seg(p, 0.12, 0.34));
    xf(el('b1'), 330 + 210 * g, 74 - 20 * Math.sin(Math.PI * g));
    xf(el('a1'), 70 + 260 * f, 74);
    const h = easeOut(seg(p, 0.22, 0.44));
    xf(el('b2'), 116 + 260 * h, 178 - 34 * Math.sin(Math.PI * h));
    xf(el('d2'), 376 - 260 * h, 178 + 20 * Math.sin(Math.PI * h));
  },

  // Aula 29: HCl na água se separa em H⁺ e Cl⁻.
  ionizacao(p, el) {
    const TAU = Math.PI * 2;
    const f = easeOut(seg(p, 0.08, 0.34)), mexe = seg(p, 0.3, 0.4);
    for (let k = 0; k < 4; k++) {
      op(el(`lig${k}`), 1 - seg(p, 0.06, 0.14));
      for (const [nome, fase] of [['h', 0], ['c', 2]] as const) {
        const g = el(`${nome}${k}`) as SVGElement | null;
        if (!g) continue;
        const x0 = Number(g.dataset.x0), y0 = Number(g.dataset.y0), x1 = Number(g.dataset.x1), y1 = Number(g.dataset.y1);
        xf(g, x0 + (x1 - x0) * f + mexe * 4 * Math.sin(TAU * (2 + (k % 2)) * p + k + fase), y0 + (y1 - y0) * f + mexe * 3 * Math.cos(TAU * 3 * p + k + fase));
      }
    }
    op(el('r-ions'), seg(p, 0.36, 0.42)); op(el('r-ions2'), seg(p, 0.36, 0.42));
  },

  // Aula 30: a pastilha de NaOH se desfaz e os íons se espalham.
  dissociacao(p, el) {
    const TAU = Math.PI * 2;
    for (let k = 0; k < 12; k++) {
      const g = el(`i${k}`) as SVGElement | null;
      if (!g) continue;
      const f = easeOut(seg(p, 0.06 + k * 0.015, 0.26 + k * 0.012)), mexe = seg(p, 0.4, 0.46);
      const x0 = Number(g.dataset.x0), y0 = Number(g.dataset.y0), x1 = Number(g.dataset.x1), y1 = Number(g.dataset.y1);
      xf(g, x0 + (x1 - x0) * f + mexe * 4 * Math.sin(TAU * (1 + (k % 3)) * p + k), y0 + (y1 - y0) * f + mexe * 3 * Math.cos(TAU * 2 * p + k));
    }
  },

  // Aula 32: H⁺ encontra OH⁻ e vira água; o rosa da fenolftaleína some.
  neutralizacao(p, el) {
    const TAU = Math.PI * 2;
    for (let k = 0; k < 3; k++) {
      const g = el(`hp${k}`) as SVGElement | null;
      if (!g) continue;
      const xf1 = Number(g.dataset.x), yf1 = Number(g.dataset.y);
      const f = easeIn(seg(p, 0.05 + k * 0.05, 0.2 + k * 0.05));
      xf(g, xf1, 10 + (yf1 - 10) * f);
      const t = 0.22 + k * 0.05;
      op(g, 1 - seg(p, t, t + 0.05));
      op(el(`oh${k}`), 1 - seg(p, t, t + 0.05));
      op(el(`ag${k}`), seg(p, t, t + 0.05));
    }
    for (let k = 0; k < 6; k++) {
      const g = el(`e${k}`) as SVGElement | null;
      if (!g) continue;
      xf(g, Number(g.dataset.x) + 3 * Math.sin(TAU * 2 * p + k), Number(g.dataset.y) + 2 * Math.cos(TAU * 3 * p + k));
    }
    op(el('rosa'), 1 - seg(p, 0.25, 0.42));
    op(el('r-rosa'), seg(p, 0.4, 0.46));
  },

  // Aula 33: fumaça com óxidos, nuvem escura, chuva ácida sobre o mármore.
  chuva(p, el) {
    for (let j = 0; j < 6; j++) {
      const f = (p * 2 + j / 6) % 1, c = el(`f${j}`);
      at(c, 'cx', (106 + 214 * f).toFixed(1));
      at(c, 'cy', (60 - 18 * f + 6 * Math.sin(Math.PI * 2 * f)).toFixed(1));
      at(c, 'r', (9 + 9 * f).toFixed(1));
      op(c, 0.75 * (f < 0.1 ? f / 0.1 : 1 - f));
    }
    op(el('nuvem-escura'), 0.85 * seg(p, 0.05, 0.3));
    const chove = seg(p, 0.18, 0.26);
    for (let j = 0; j < 12; j++) {
      const g = el(`g${j}`) as SVGElement | null;
      if (!g) continue;
      const ff = (p * 4 + Number(g.dataset.f)) % 1, x = Number(g.dataset.x), y = 96 + 90 * ff;
      at(g, 'x1', String(x)); at(g, 'y1', y.toFixed(1)); at(g, 'x2', String(x - 4)); at(g, 'y2', (y + 14).toFixed(1));
      op(g, chove * (ff < 0.9 ? 1 : (1 - ff) / 0.1));
    }
    op(el('mancha'), 0.85 * seg(p, 0.28, 0.45));
    op(el('r-ph'), seg(p, 0.3, 0.36));
  },

  // Aula 35: três amostras de 1 mol — massas diferentes, mesmo número de partículas.
  mesmonumero(p, el) {
    for (let k = 0; k < 3; k++) {
      const g = el(`a${k}`) as SVGElement | null;
      const f = easeOut(seg(p, 0.05 + k * 0.08, 0.25 + k * 0.08));
      if (g) xf(g, Number(g.dataset.x), 148, 0, Math.max(f, 0.001), Math.max(f, 0.001));
      op(el(`m${k}`), seg(p, 0.1 + k * 0.08, 0.16 + k * 0.08));
      op(el(`u${k}`), seg(p, 0.36, 0.42));
    }
    op(el('r-n'), seg(p, 0.4, 0.46));
  },

  // Aula 37: balões iguais enchem; seis moléculas em cada um.
  volumemolar(p, el) {
    const TAU = Math.PI * 2;
    const f = easeOut(seg(p, 0.05, 0.3));
    for (let k = 0; k < 3; k++) {
      const b = el(`b${k}`);
      at(b, 'rx', (62 * (0.15 + 0.85 * f)).toFixed(1));
      at(b, 'ry', (70 * (0.15 + 0.85 * f)).toFixed(1));
      at(b, 'cy', (96 + 59.5 * (1 - (0.15 + 0.85 * f))).toFixed(1));
      const cx = 100 + k * 200, cy = 96;
      for (let j = 0; j < 6; j++) {
        const c = el(`p${k}-${j}`) as SVGElement | null;
        if (!c) continue;
        const s = 0.15 + 0.85 * f, x = Number(c.dataset.x), y = Number(c.dataset.y);
        at(c, 'cx', (cx + (x - cx) * s + 3 * Math.sin(TAU * (2 + (j % 2)) * p + j + k)).toFixed(1));
        at(c, 'cy', (cy + 59.5 * (1 - s) + (y - cy) * s + 3 * Math.cos(TAU * 3 * p + j)).toFixed(1));
      }
      op(el(`v${k}`), seg(p, 0.32 + k * 0.03, 0.38 + k * 0.03));
    }
  },

  // Aula 38: a mesma proporção em moléculas, mol, massa e volume.
  proporcao(p, el) {
    for (let i = 0; i < 4; i++) op(el(`l${i}`), seg(p, 0.06 + i * 0.09, 0.12 + i * 0.09));
  },

  // Aula 39: monta 3 sanduíches; o queijo acaba e sobra pão.
  sanduiches(p, el) {
    const ordem = [0, 6, 1, 2, 7, 3, 4, 8, 5]; // base, queijo, tampa — um sanduíche de cada vez
    for (let n = 0; n < ordem.length; n++) {
      const t0 = 0.04 + n * 0.035, f = easeOut(seg(p, t0, t0 + 0.08));
      const i = ordem[n];
      const g = (i < 6 ? el(`p${i}`) : el(`q${i - 6}`)) as SVGElement | null;
      if (!g) continue;
      const x0 = Number(g.dataset.x0), y0 = Number(g.dataset.y0), x1 = Number(g.dataset.x1), y1 = Number(g.dataset.y1);
      xf(g, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - 30 * Math.sin(Math.PI * f));
    }
    op(el('r-total'), seg(p, 0.38, 0.44));
    op(el('r-sobra'), seg(p, 0.4, 0.46));
    op(el('r-acabou'), seg(p, 0.4, 0.46));
  },

  // 2ª série, Aula 1: a água do ar entra no pote antimofo e a balança sobe de 111 g para 147 g.
  antimofo(p, el) {
    let chegou = 0;
    for (let i = 0; i < 8; i++) {
      const g = el(`a${i}`) as SVGElement | null;
      if (!g) continue;
      const t0 = 0.03 + i * 0.04, f = easeOut(seg(p, t0, t0 + 0.12));
      const x0 = Number(g.dataset.x0), y0 = Number(g.dataset.y0), x1 = Number(g.dataset.x1), y1 = Number(g.dataset.y1);
      // vem pelo ar até em cima do pote e desce pela tampa furada
      const x = f < 0.6 ? x0 + (x1 - x0) * (f / 0.6) : x1;
      const y = f < 0.6 ? y0 + (60 - y0) * (f / 0.6) : 60 + (y1 - 60) * ((f - 0.6) / 0.4);
      xf(g, x, y);
      chegou += seg(p, t0 + 0.1, t0 + 0.12);
    }
    const visor = el('visor');
    if (visor) visor.textContent = `${Math.round(111 + 4.5 * chegou)} g`;
    const troca = seg(p, 0.42, 0.48);
    op(el('antes'), 1 - troca); op(el('depois'), troca); op(el('ganho'), troca);
  },

  // 2ª série, Aula 3: a carga desce no alto-forno, o gusa se junta no fundo e o CO₂ sai por cima.
  altoforno(p, el) {
    for (let i = 0; i < 10; i++) {
      const c = el(`c${i}`) as SVGElement | null;
      if (!c) continue;
      const f = (p * 2 + Number(c.dataset.fase)) % 1;
      const y = 36 + 128 * f;
      const x = Number(c.dataset.x) + Math.sin(f * 6 + i) * 3;
      if (c.tagName === 'circle') { at(c, 'cx', x.toFixed(1)); at(c, 'cy', y.toFixed(1)); }
      else { at(c, 'x', (x - 7).toFixed(1)); at(c, 'y', (y - 6).toFixed(1)); }
      op(c, 1 - seg(f, 0.72, 0.95));
    }
    at(el('gusa'), 'y', (180 - 20 * easeOut(seg(p, 0, 0.45))).toFixed(1));
    op(el('bica'), seg(p, 0.3, 0.4));
    for (let i = 0; i < 5; i++) {
      const g = el(`f${i}`) as SVGElement | null;
      if (!g) continue;
      const f = (p * 2 + Number(g.dataset.fase)) % 1;
      at(g, 'cx', (Number(g.dataset.x) + 90 * f).toFixed(1));
      at(g, 'cy', (24 - 12 * f).toFixed(1));
      op(g, 0.7 * (1 - f));
    }
  },

  // 2ª série, Aula 4: o cristal de sal se desfaz; cada íon sai cercado de água e se espalha.
  dissolucao(p, el) {
    for (let k = 0; k < 10; k++) {
      const g = el(`i${k}`) as SVGElement | null;
      if (!g) continue;
      const t0 = 0.04 + Number(g.dataset.ordem) * 0.034, f = easeOut(seg(p, t0, t0 + 0.12));
      const x0 = Number(g.dataset.x0), y0 = Number(g.dataset.y0), x1 = Number(g.dataset.x1), y1 = Number(g.dataset.y1);
      const tremor = f * 2 * Math.sin(p * Math.PI * 6 + k);
      xf(g, x0 + (x1 - x0) * f + tremor, y0 + (y1 - y0) * f - tremor * 0.6);
      op(el(`h${k}`), seg(p, t0 + 0.02, t0 + 0.08));
    }
    op(el('fase'), seg(p, 0.42, 0.48));
  },

  // 2ª série, Aula 5: a lata comum afunda e a diet boia.
  latas(p, el) {
    let d = 'M 152 70 ', s = 'M 152 70 ';
    for (let x = 152; x <= 452; x += 12) {
      const xx = Math.min(x, 448);
      const y = (70 + Math.sin(xx / 30 + p * Math.PI * 6) * 2 * seg(p, 0.1, 0.2)).toFixed(1);
      d += `L ${xx} ${y} `; s += `L ${xx} ${y} `;
    }
    at(el('agua'), 'd', d + 'L 448 206 L 152 206 Z');
    at(el('sup'), 'd', s);
    const cai = easeIn(seg(p, 0, 0.14));
    const yc = p < 0.14 ? -40 + 120 * cai : 80 + 90 * easeOut(seg(p, 0.14, 0.42));
    xf(el('l-comum'), 250, yc);
    const amort = seg(p, 0.14, 0.5);
    const yd = p < 0.14 ? -40 + 120 * cai : 92 - 12 * Math.cos(amort * Math.PI * 3) * (1 - amort) + Math.sin(p * Math.PI * 4) * 1.5;
    xf(el('l-diet'), 350, yd);
    op(el('r-afunda'), seg(p, 0.4, 0.46));
    op(el('r-boia'), seg(p, 0.4, 0.46));
  },

  // 2ª série, Aula 6: 1 mol de NaCl vai para o balão e a água sobe até a marca de 1 L.
  balao(p, el) {
    // sobe em arco até a boca do gargalo, encolhe e cai dentro do balão
    const ida = easeOut(seg(p, 0.05, 0.13)), cai = easeIn(seg(p, 0.13, 0.19));
    const sal = el('sal');
    const x = 115 + (382 - 115) * ida;
    const y = p < 0.13 ? 172 + (8 - 172) * ida - 60 * Math.sin(Math.PI * ida) : 8 + (186 - 8) * cai;
    xf(sal, x, y, 0, 1 - 0.7 * ida);
    op(sal, 1 - seg(p, 0.18, 0.2));
    const visor = el('visor');
    if (visor) visor.textContent = p < 0.06 ? '58,5 g' : '0,0 g';
    const enche = easeOut(seg(p, 0.2, 0.42));
    at(el('agua'), 'y', (214 - (214 - 50) * enche).toFixed(1));
    for (let i = 0; i < 7; i++) op(el(`g${i}`), seg(p, 0.17, 0.2) * (1 - seg(p, 0.26 + i * 0.015, 0.34 + i * 0.015)));
    op(el('r-final'), seg(p, 0.42, 0.48));
  },

  // 2ª série, Aula 7: teste da proveta — o etanol passa da gasolina para a água com sal.
  proveta(p, el) {
    const agita = seg(p, 0.06, 0.3);
    xf(el('proveta'), 252, 200, 9 * Math.sin(agita * Math.PI * 6) * (agita > 0 && agita < 1 ? 1 : 0));
    const f = easeOut(seg(p, 0.12, 0.42));
    const yAgua = 200 - (50 + 16 * f) * 1.8;
    at(el('agua'), 'y', yAgua.toFixed(1)); at(el('agua'), 'height', (200 - yAgua).toFixed(1));
    at(el('gas'), 'height', (yAgua - 20).toFixed(1));
    for (let i = 0; i < 12; i++) {
      const e = el(`e${i}`) as SVGElement | null;
      if (!e) continue;
      const fi = easeOut(seg(p, 0.12 + i * 0.012, 0.3 + i * 0.012));
      at(e, 'cx', (Number(e.dataset.x0) + (Number(e.dataset.x1) - Number(e.dataset.x0)) * fi).toFixed(1));
      at(e, 'cy', (Number(e.dataset.y0) + (Number(e.dataset.y1) - Number(e.dataset.y0)) * fi).toFixed(1));
    }
    const fim = seg(p, 0.42, 0.48);
    op(el('r-gas'), fim); op(el('r-agua'), fim); op(el('r-conta'), fim); op(el('r-pct'), seg(p, 0.45, 0.5));
  },

  // 2ª série, Aula 8: diluição — água entra, o volume vai de 50 para 300 mL e a cor clareia.
  diluicao(p, el) {
    const f = easeOut(seg(p, 0.08, 0.42));
    const ml = 50 + 250 * f, topo = 204 - (ml / 300) * 164;
    at(el('liq'), 'd', `M 222 ${topo.toFixed(1)} L 222 196 Q 222 204 230 204 L 370 204 Q 378 204 378 196 L 378 ${topo.toFixed(1)} Z`);
    at(el('liq'), 'fill', misturaCor('#d9661f', '#ffc58f', f));
    for (let i = 0; i < 12; i++) {
      const c = el(`p${i}`) as SVGElement | null;
      if (!c) continue;
      const u = Number(c.dataset.u), w = Number(c.dataset.w);
      at(c, 'cx', (226 + u * 148).toFixed(1));
      at(c, 'cy', (200 - w * (200 - topo - 6)).toFixed(1));
    }
    op(el('jato'), seg(p, 0.04, 0.08) * (1 - seg(p, 0.4, 0.44)));
    op(el('r-v1'), 1 - seg(p, 0.1, 0.16));
    op(el('r-v2'), seg(p, 0.38, 0.44));
    op(el('r-conta'), seg(p, 0.44, 0.5));
  },

  // 2ª série, Aula 9: bolsa de gelo (energia entra, termômetro desce) × bolsa de calor (sai, sobe).
  compressas(p, el) {
    const estoura = seg(p, 0.05, 0.1);
    for (const b of ['f', 'q']) {
      op(el(`${b}-agua`), 1 - estoura);
      for (let i = 0; i < 8; i++) op(el(`${b}-c${i}`), 1 - seg(p, 0.1 + i * 0.025, 0.2 + i * 0.025));
      for (let k = 0; k < 3; k++) {
        const s = el(`${b}-s${k}`) as SVGElement | null;
        if (!s) continue;
        const f = p < 0.45 ? (p * 4 + k / 3) % 1 : 0.5;
        const dx = (b === 'f' ? 1 : -1) * 14 * (f - 0.5);
        xf(s, Number(s.dataset.x) + dx, Number(s.dataset.y));
        op(s, seg(p, 0.1, 0.16) * (p < 0.45 ? 0.35 + 0.65 * Math.sin(Math.PI * f) : 1));
      }
      const t = easeOut(seg(p, 0.1, 0.42));
      const h = b === 'f' ? 56 - 30 * t : 56 + 30 * t;
      at(el(`${b}-term`), 'y', (148 - h).toFixed(1)); at(el(`${b}-term`), 'height', h.toFixed(1));
      op(el(`${b}-res`), seg(p, 0.4, 0.46));
    }
  },

  // 2ª série, Aula 11: quebra H–H e Cl–Cl (barra laranja), forma 2 H–Cl (barra azul).
  quebraforma(p, el) {
    const quebra = easeOut(seg(p, 0.1, 0.22)), forma = easeOut(seg(p, 0.26, 0.4));
    for (const id of ['h1', 'h2', 'c1', 'c2']) {
      const g = el(id) as SVGElement | null;
      if (!g) continue;
      const [ax, ay] = g.dataset.a!.split(',').map(Number);
      const [bx, by] = g.dataset.b!.split(',').map(Number);
      const [cx, cy] = g.dataset.c!.split(',').map(Number);
      const x = p < 0.26 ? ax + (bx - ax) * quebra : bx + (cx - bx) * forma;
      const y = p < 0.26 ? ay + (by - ay) * quebra : by + (cy - by) * forma;
      xf(g, x, y);
    }
    op(el('l-hh'), 1 - seg(p, 0.1, 0.14)); op(el('l-cc'), 1 - seg(p, 0.1, 0.14));
    op(el('l-hc1'), seg(p, 0.38, 0.42)); op(el('l-hc2'), seg(p, 0.38, 0.42));
    const hq = 54 * quebra, hf = 69 * forma;
    at(el('b-q'), 'y', (112 - hq).toFixed(1)); at(el('b-q'), 'height', hq.toFixed(1));
    at(el('b-f'), 'height', hf.toFixed(1));
    op(el('v-q'), seg(p, 0.18, 0.22)); op(el('v-f'), seg(p, 0.36, 0.4));
    op(el('t-antes'), 1 - seg(p, 0.1, 0.16)); op(el('t-depois'), seg(p, 0.36, 0.42));
    op(el('t-dh'), seg(p, 0.42, 0.48));
  },

  // 2ª série, Aula 12: compostos saem do nível zero até a entalpia de formação.
  nivelzero(p, el) {
    ['ch4', 'h2o', 'co2', 'no'].forEach((id, i) => {
      const n = el(`n-${id}`) as SVGElement | null;
      if (!n) return;
      const v = Number(n.dataset.v), x = Number(n.dataset.x);
      const f = easeOut(seg(p, 0.04 + i * 0.08, 0.18 + i * 0.08));
      const y = 84 - v * 0.29 * f;
      xf(n, x, y);
      at(el(`r-${id}`), 'd', `M ${x} 84 L ${x} ${y.toFixed(1)}`);
      op(el(`v-${id}`), seg(p, 0.16 + i * 0.08, 0.22 + i * 0.08));
    });
  },

  // 2ª série, Aula 13: lei de Hess — a bolinha desce direto e depois em duas etapas.
  hess(p, el) {
    const YA = 40, YB = 40 + 111 * 0.38, YC = 40 + 394 * 0.38;
    op(el('seta-d'), seg(p, 0.04, 0.1));
    op(el('seta-1'), seg(p, 0.2, 0.25));
    op(el('seta-2'), seg(p, 0.28, 0.33));
    op(el('soma'), seg(p, 0.42, 0.48));
    const b = el('bola');
    if (p < 0.18) {
      const f = easeInOut(seg(p, 0.06, 0.16));
      xf(b, 130, YA + 12 + (YC - YA - 24) * f);
    } else if (p < 0.28) {
      const f = easeInOut(seg(p, 0.2, 0.27));
      xf(b, 330, YA + 12 + (YB - YA - 24) * f);
    } else {
      const f = easeInOut(seg(p, 0.29, 0.4));
      xf(b, 440, YB + 12 + (YC - YB - 24) * f);
    }
  },

  // 2ª série, Aula 14: calorímetro de lata — a amostra queima e a água esquenta.
  calorimetro(p, el) {
    const f = seg(p, 0.05, 0.42);
    const queima = p > 0.02 && p < 0.44 ? 1 : 0;
    const am = el('amostra');
    at(am, 'rx', (13 - 7 * f).toFixed(1)); at(am, 'ry', (9 - 5 * f).toFixed(1));
    const s = 0.85 + 0.15 * Math.sin(p * Math.PI * 24);
    at(el('chama'), 'transform', `translate(248 160) scale(${(s * (1 - 0.4 * f)).toFixed(3)}) translate(-248 -160)`);
    op(el('chama'), queima);
    for (let k = 0; k < 3; k++) {
      const c = el(`calor${k}`) as SVGElement | null;
      if (!c) continue;
      const g = (p * 4 + k / 3) % 1;
      xf(c, 0, -22 * g);
      op(c, queima * Math.sin(Math.PI * g));
    }
    const t = easeOut(f);
    const y = 72 - 32 * t;
    at(el('merc'), 'y', y.toFixed(1)); at(el('merc'), 'height', (104 - y).toFixed(1));
    const temp = el('temp');
    if (temp) temp.textContent = `${Math.round(22 + 16 * t)} °C`;
    op(el('formula'), seg(p, 0.42, 0.48));
  },

  // 2ª série, Aula 15: curvas de reagente e produto se desenhando; depois o triângulo da velocidade média.
  grafvel(p, el) {
    const f = easeOut(seg(p, 0.03, 0.36));
    for (const k of ['cr', 'cp']) {
      const c = el(k);
      at(c, 'stroke-dasharray', '1 1');
      at(c, 'stroke-dashoffset', (1 - f).toFixed(4));
      op(c, f > 0.002 ? 1 : 0);
    }
    op(el('lr'), seg(p, 0.03, 0.08));
    op(el('lp'), seg(p, 0.32, 0.37));
    op(el('tri'), seg(p, 0.38, 0.43));
    op(el('vm'), seg(p, 0.45, 0.5));
  },

  // 2ª série, Aula 16: choque sem efeito (esquerda) e colisão efetiva com complexo ativado (direita).
  colisao(p, el) {
    const Y = 118;
    // esquerda: devagar, bate em 0,24 e volta
    let ax: number, bx: number;
    if (p < 0.24) { const f = easeIn(seg(p, 0.02, 0.24)); ax = 70 + 56 * f; bx = 230 - 56 * f; }
    else { const f = easeOut(seg(p, 0.24, 0.42)); ax = 126 - 56 * f; bx = 174 + 56 * f; }
    xf(el('a1'), ax, Y); xf(el('b1'), bx, Y);
    op(el('t1'), seg(p, 0.4, 0.46));
    // direita: depressa, bate em 0,14
    const g = easeIn(seg(p, 0.04, 0.14));
    const a2 = 330 + 96 * g, b2 = 570 - 96 * g;
    xf(el('a2'), a2, Y); xf(el('b2'), b2, Y);
    xf(el('v2a'), a2, Y); xf(el('v2b'), b2, Y);
    const indo = p > 0.04 && p < 0.14 ? 1 : 0;
    op(el('v2a'), indo); op(el('v2b'), indo);
    const complexo = seg(p, 0.14, 0.17) * (1 - seg(p, 0.32, 0.36));
    op(el('halo'), complexo); op(el('tc'), complexo);
    const vira = seg(p, 0.28, 0.31);
    op(el('a2'), 1 - vira); op(el('b2'), 1 - vira);
    op(el('ab'), vira);
    const s = seg(p, 0.28, 0.4);
    const est = el('estrela');
    op(est, s > 0 && s < 1 ? 1 - s : 0);
    at(est, 'transform', `translate(450 ${Y}) scale(${(0.5 + 0.9 * s).toFixed(3)}) translate(-450 -${Y})`);
    op(el('t2'), seg(p, 0.4, 0.46));
  },

  // 2ª série, Aula 17: comprimido efervescente na água gelada e na quente.
  comprimidos(p, el) {
    // quente: some entre 0,04 e 0,36; gelada: encolhe até a metade até 0,46
    const fq = easeIn(seg(p, 0.04, 0.36));
    const fg = seg(p, 0.04, 0.46);
    const cq = el('q-comp'), cg = el('g-comp');
    at(cq, 'rx', (32 * (1 - fq)).toFixed(1)); at(cq, 'ry', (8 * (1 - fq * 0.6)).toFixed(1));
    op(cq, fq < 0.98 ? 1 : 0);
    at(cg, 'rx', (32 * (1 - 0.45 * fg)).toFixed(1)); at(cg, 'ry', (8 * (1 - 0.3 * fg)).toFixed(1));
    const bolhas = (id: string, cx: number, n: number, freq: number, vis: number, largura: number) => {
      for (let k = 0; k < n; k++) {
        const b = el(`${id}-b${k}`);
        const g = (p * freq + k / n) % 1;
        const x = cx + ((k * 37) % 9 - 4) * largura * (0.3 + g) + Math.sin(g * 9 + k) * 3;
        xf(b, x - cx, -g * 118);
        op(b, vis * Math.min(1, g * 6) * (1 - Math.max(0, g - 0.85) / 0.15));
      }
    };
    bolhas('q', 435, 10, 6, p < 0.34 ? 1 : 1 - seg(p, 0.34, 0.4), 4);
    bolhas('g', 165, 5, 2, 1, 3);
    op(el('g-res'), seg(p, 0.46, 0.52));
    op(el('q-res'), seg(p, 0.38, 0.44));
  },

  // 2ª série, Aula 18: o bloco se parte em 8 cubinhos e a área exposta dobra.
  superficie(p, el) {
    const S = 40, C = 0.866, G = 0.55;
    const e = easeInOut(seg(p, 0.08, 0.36));
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
      const du = (i - 0.5) * G * e, dv = (j - 0.5) * G * e, dw = (k - 0.5) * G * e;
      xf(el(`c${i}${j}${k}`), (du - dv) * S * C, (du + dv) * S * 0.5 - dw * S);
    }
    const t = seg(p, 0.3, 0.36);
    op(el('a24'), 1 - t); op(el('a48'), t);
    op(el('msg'), seg(p, 0.4, 0.46)); op(el('msg2'), seg(p, 0.4, 0.46));
  },

  // 2ª série, Aula 19: prego de ferro no sulfato de cobre.
  pregocobre(p, el) {
    op(el('cobre'), easeOut(seg(p, 0.08, 0.45)));
    op(el('sol'), 0.75 - 0.4 * seg(p, 0.05, 0.45));
    const cu = [[214, 118], [226, 158], [204, 188]];
    cu.forEach(([x, y], i) => {
      const f = easeInOut(seg(p, 0.05 + i * 0.06, 0.3 + i * 0.06));
      xf(el(`cu${i}`), x + (161 - x) * f, y);
      op(el(`cuv${i}`), seg(p, 0.3 + i * 0.06, 0.36 + i * 0.06));
    });
    [128, 176].forEach((y, i) => {
      const f = easeOut(seg(p, 0.1 + 0.08 * i, 0.42 + 0.08 * i));
      const c = el(`fe${i}`);
      at(c, 'cx', (139 - (139 - (74 + 18 * i)) * f).toFixed(1));
      at(c, 'cy', String(y));
      op(c, seg(p, 0.1 + 0.08 * i, 0.16 + 0.08 * i));
    });
    [130, 170].forEach((y, i) => {
      const vis = seg(p, 0.1, 0.14) * (1 - seg(p, 0.4, 0.46));
      const g = (p * 8 + i * 0.5) % 1;
      const c = el(`e${i}`);
      at(c, 'cx', (152 + 14 * g).toFixed(1)); at(c, 'cy', String(y));
      op(c, vis * (1 - g));
    });
    op(el('t1'), seg(p, 0.18, 0.24)); op(el('t1b'), seg(p, 0.18, 0.24));
    op(el('t2'), seg(p, 0.32, 0.38)); op(el('t2b'), seg(p, 0.32, 0.38));
  },

  // 2ª série, Aula 20: pilha de Daniell funcionando.
  daniell(p, el) {
    op(el('brilho'), 0.5 + 0.15 * Math.sin(p * Math.PI * 8));
    const fio = el('fio') as SVGPathElement | null;
    if (fio) {
      const L = fio.getTotalLength();
      for (let i = 0; i < 5; i++) {
        const pt = fio.getPointAtLength((((p * 3 + i / 5) % 1) * L));
        const c = el(`e${i}`);
        at(c, 'cx', pt.x.toFixed(1)); at(c, 'cy', pt.y.toFixed(1));
      }
    }
    const f = easeOut(seg(p, 0.04, 0.46));
    const wz = 30 - 12 * f, wc = 30 + 10 * f;
    at(el('zn'), 'width', wz.toFixed(1)); at(el('zn'), 'x', (130 - wz / 2).toFixed(1));
    at(el('cu'), 'width', wc.toFixed(1)); at(el('cu'), 'x', (470 - wc / 2).toFixed(1));
    op(el('azul'), 0.8 - 0.4 * f);
    const g = (p * 2) % 1;
    at(el('an'), 'cx', (386 - 172 * g).toFixed(1));
    at(el('ca'), 'cx', (214 + 172 * ((g + 0.5) % 1)).toFixed(1));
  },

  // 2ª série, Aula 21: blocos de zinco protegendo o casco do navio.
  sacrificio(p, el) {
    const f = easeOut(seg(p, 0.04, 0.48));
    const vis = seg(p, 0.03, 0.08) * (1 - seg(p, 0.46, 0.52));
    [225, 375].forEach((cx, i) => {
      const w = 52 - 28 * f;
      at(el(`zn${i}`), 'width', w.toFixed(1)); at(el(`zn${i}`), 'x', (cx - w / 2).toFixed(1));
      [0, 1].forEach((k) => {
        const g = (p * 6 + k / 2 + i * 0.25) % 1;
        const s = k ? 1 : -1;
        const ion = el(`ion${i}${k}`);
        at(ion, 'cx', (cx + s * (8 + 22 * g)).toFixed(1)); at(ion, 'cy', (170 + 34 * g).toFixed(1));
        op(ion, vis * Math.min(1, g * 5) * (1 - g));
        const e = el(`el${i}${k}`);
        at(e, 'cx', (cx + s * 10).toFixed(1)); at(e, 'cy', (152 - 34 * g).toFixed(1));
        op(e, vis * Math.min(1, g * 5) * (1 - g));
      });
    });
    op(el('t1'), seg(p, 0.3, 0.36));
    op(el('t2'), seg(p, 0.42, 0.48));
  },

  // 2ª série, Aula 22: o caminho da pilha gasta, coleta × lixo comum.
  coleta(p, el) {
    const a = easeInOut(seg(p, 0.04, 0.18)), b = easeInOut(seg(p, 0.2, 0.3));
    if (p < 0.2) { xf(el('p1'), 60 + 120 * a, 66); op(el('p1'), 1 - seg(p, 0.16, 0.19)); }
    else { xf(el('p1'), 240 + 70 * b, 66); op(el('p1'), seg(p, 0.2, 0.22) * (1 - seg(p, 0.29, 0.32))); }
    op(el('metal'), seg(p, 0.36, 0.44));
    op(el('t1'), seg(p, 0.38, 0.44));
    const c = easeInOut(seg(p, 0.04, 0.18)), d = easeInOut(seg(p, 0.22, 0.32));
    if (p < 0.21) { xf(el('p2'), 60 + 120 * c, 150); op(el('p2'), 1 - seg(p, 0.16, 0.19)); }
    else { xf(el('p2'), 250 + 110 * d, 150 + 26 * d); op(el('p2'), seg(p, 0.21, 0.23)); }
    const m = easeOut(seg(p, 0.32, 0.46));
    const mancha = el('mancha');
    at(mancha, 'rx', (20 + 110 * m).toFixed(1));
    op(mancha, 0.45 * seg(p, 0.32, 0.36));
    op(el('t2'), seg(p, 0.4, 0.46));
  },

  // 2ª série, Aula 23: galvanoplastia, a chave ganhando uma camada de cobre.
  galvano(p, el) {
    const f = easeOut(seg(p, 0.06, 0.46));
    op(el('camada'), f);
    const w = 28 - 12 * f;
    at(el('placa'), 'width', w.toFixed(1)); at(el('placa'), 'x', (380 - w / 2).toFixed(1));
    const vis = seg(p, 0.03, 0.07) * (1 - seg(p, 0.46, 0.52));
    for (let i = 0; i < 4; i++) {
      const g = (p * 4 + i / 4) % 1;
      const c = el(`cu${i}`);
      at(c, 'cx', (360 - 110 * g).toFixed(1)); at(c, 'cy', (122 + 22 * i + 6 * Math.sin(g * 6)).toFixed(1));
      op(c, vis * Math.min(1, g * 6) * Math.min(1, (1 - g) * 6));
    }
    const fio = el('fio') as SVGPathElement | null;
    if (fio) {
      const L = fio.getTotalLength();
      for (let i = 0; i < 4; i++) {
        const g = (p * 4 + i / 4) % 1;
        const pt = fio.getPointAtLength((1 - g) * L);
        const c = el(`e${i}`);
        at(c, 'cx', pt.x.toFixed(1)); at(c, 'cy', pt.y.toFixed(1));
        op(c, vis);
      }
    }
  },

  // 2ª série, Aula 24: CO₂ dissolvendo e escapando na garrafa fechada (equilíbrio dinâmico).
  refri(p, el) {
    const fixos = [[262, 46], [318, 58], [286, 70], [270, 124], [322, 140], [292, 170], [258, 188], [330, 192], [300, 112]];
    fixos.forEach(([x, y], i) => {
      const c = el(`f${i}`);
      at(c, 'cx', (x + 3 * Math.sin(p * Math.PI * 4 + i)).toFixed(1));
      at(c, 'cy', (y + 3 * Math.cos(p * Math.PI * 6 + i * 2)).toFixed(1));
    });
    const mov = [[266, 1], [334, -1], [300, 1], [280, -1]];
    mov.forEach(([x, dir], i) => {
      const g = (p + i / 4) % 1;
      const s = easeInOut(g);
      const y = dir > 0 ? 48 + 130 * s : 178 - 130 * s;
      const c = el(`m${i}`);
      at(c, 'cx', (x + 6 * Math.sin(g * Math.PI * 2)).toFixed(1)); at(c, 'cy', y.toFixed(1));
    });
  },

  // 2ª série, Aula 25: o tamanho do Kc e a mistura no equilíbrio.
  extensaok(p, el) {
    const ns = [1, 6, 11];
    ns.forEach((n, j) => {
      for (let i = 0; i < 12; i++) op(el(`b${j}-${i}`), i < n ? seg(p, 0.05 + 0.03 * i, 0.1 + 0.03 * i) : 0);
    });
  },

  // 2ª série, Aula 26: comprimir a seringa de NO₂/N₂O₄.
  seringa(p, el) {
    const f = easeInOut(seg(p, 0.06, 0.16));
    xf(el('embolo'), 210 * f, 0);
    const g = el('gas');
    at(g, 'x', (120 + 210 * f).toFixed(1)); at(g, 'width', (420 - 210 * f).toFixed(1));
    const r = easeOut(seg(p, 0.2, 0.45));
    op(g, 0.4 + 0.35 * f - 0.17 * r);
    op(el('t1'), seg(p, 0.14, 0.2));
    op(el('seta'), seg(p, 0.3, 0.36));
    op(el('t2'), seg(p, 0.34, 0.4));
  },

  // 2ª série, Aula 27: duas moléculas de água trocam um H⁺.
  autoion(p, el) {
    const outras = [[70, 70, 20], [150, 150, -30], [110, 190, 60], [470, 60, -15], [540, 140, 35], [430, 180, -50], [200, 52, 80], [400, 110, 10]];
    outras.forEach(([x, y, r], i) =>
      xf(el(`w${i}`), x + 4 * Math.sin(p * Math.PI * 4 + i), y + 4 * Math.cos(p * Math.PI * 4 + i * 1.7), r + 8 * Math.sin(p * Math.PI * 2 + i)));
    const f = easeInOut(seg(p, 0.12, 0.28));
    const h = el('h');
    at(h, 'cx', (279 + 48 * f).toFixed(1)); at(h, 'cy', (104 + 2 * f).toFixed(1));
    const m = seg(p, 0.28, 0.34);
    op(el('halo1'), 0.3 * m); op(el('halo2'), 0.3 * m);
    op(el('l1'), m); op(el('l2'), m);
    op(el('t'), seg(p, 0.38, 0.44));
  },
  // Físico-Química, Aula 1: experimento de Joule. O peso desce, as pás giram, o termômetro sobe.
  joule(p, el) {
    const f = easeInOut(seg(p, 0.05, 0.45));
    const yPeso = 70 + 80 * f;
    xf(el('peso'), 462, yPeso);
    at(el('corda'), 'y2', yPeso.toFixed(1));
    const th = f * Math.PI * 2 * 6;
    xf(el('pas1'), 190, 132, 0, Math.cos(th), 1);
    xf(el('pas2'), 190, 172, 0, Math.cos(th + Math.PI / 2), 1);
    const y = 140 - 62 * f;
    at(el('merc'), 'y', y.toFixed(1)); at(el('merc'), 'height', (174 - y).toFixed(1));
    op(el('wmgh'), seg(p, 0.45, 0.5));
  },

  // Físico-Química, Aula 3: café esfriando de 80 °C para 25 °C; vapor somindo; ondas de calor saindo.
  cafe(p, el) {
    const f = easeOut(seg(p, 0.03, 0.5));
    const T = 80 - 55 * f;
    const y = 50 + 105 * f;
    at(el('merc'), 'y', y.toFixed(1)); at(el('merc'), 'height', (170 - y).toFixed(1));
    const t = el('temp');
    if (t) t.textContent = `${Math.round(T)} °C`;
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(p * Math.PI * 2 * 3 + i * 2) * 5;
      xf(el(`v${i}`), sway, -6 * Math.sin(p * Math.PI * 2 * 2 + i));
    }
    op(el('vapor'), 0.9 * (1 - f));
    for (let k = 0; k < 2; k++) {
      const g = (p * 4 + k / 2) % 1;
      const ond = el(`o${k}`);
      xf(ond, 300 + 110 * g, 60 + 50 * k - 20 * g);
      op(ond, (1 - f) * Math.sin(Math.PI * g));
    }
  },

  // Físico-Química, Aula 3: máquina térmica; calor e trabalho fluindo, roda girando.
  maquina(p, el) {
    const d = (-p * 26 * 8).toFixed(1);
    at(el('fq'), 'stroke-dashoffset', d);
    at(el('ff'), 'stroke-dashoffset', (-p * 20 * 8).toFixed(1));
    at(el('fw'), 'stroke-dashoffset', (-p * 20 * 8).toFixed(1));
    xf(el('roda'), 300, 95, p * 360 * 2);
  },

  // Físico-Química, Aula 3: gás se espalhando quando a divisória sobe (flecha do tempo).
  espalha(p, el) {
    const abre = easeInOut(seg(p, 0.04, 0.12));
    at(el('div'), 'y', (18 - 180 * abre).toFixed(1));
    const f = easeOut(seg(p, 0.1, 0.5));
    op(el('vacuo'), 1 - seg(p, 0.08, 0.2));
    for (let i = 0; i < 26; i++) {
      const m = el(`m${i}`);
      if (!m) continue;
      const ax = Number(m.getAttribute('data-ax')), ay = Number(m.getAttribute('data-ay'));
      const bx = Number(m.getAttribute('data-bx')), by = Number(m.getAttribute('data-by'));
      const x0 = 50 + ax * 236, y0 = 26 + ay * 160, x1 = 50 + bx * 500, y1 = 26 + by * 160;
      const jx = Math.sin(p * Math.PI * 2 * (5 + (i % 4)) + i) * 4, jy = Math.cos(p * Math.PI * 2 * (4 + (i % 3)) + i) * 4;
      xf(m, x0 + (x1 - x0) * f + jx, y0 + (y1 - y0) * f + jy);
    }
  },

  // Físico-Química, Aula 1: bomba de bicicleta. Compressão rápida, ar mais agitado e mais quente.
  bombabici(p, el) {
    const f = easeIn(seg(p, 0.06, 0.4));
    const d = 100 * f;
    xf(el('pistao'), 0, d);
    const topo = 70 + d;
    at(el('ar'), 'y', topo.toFixed(1)); at(el('ar'), 'height', (220 - topo).toFixed(1));
    const r = Math.round(207 + 48 * f), g = Math.round(230 - 70 * f), b = Math.round(247 - 170 * f);
    at(el('ar'), 'fill', `rgb(${r},${g},${b})`);
    const amp = 2 + 6 * f;
    for (let i = 0; i < 10; i++) {
      const pt = el(`p${i}`);
      if (!pt) continue;
      const bx = Number(pt.getAttribute('data-bx')), by = Number(pt.getAttribute('data-by'));
      const jx = Math.sin(p * Math.PI * 2 * (8 + i) + i) * amp, jy = Math.cos(p * Math.PI * 2 * (7 + i) + i * 2) * amp;
      xf(pt, 142 + bx * 76 + jx, topo + 8 + by * (220 - topo - 16) + jy);
    }
    const t = el('temp');
    if (t) t.textContent = `${Math.round(25 + 110 * f)} °C`;
    op(el('contas'), seg(p, 0.42, 0.48));
  },

  // Físico-Química, Aula 2: bomba calorimétrica. Faísca, queima, calor para a água, termômetro sobe.
  bombacal(p, el) {
    op(el('faisca'), p > 0.04 && p < 0.1 ? 1 : 0);
    const queima = p > 0.08 && p < 0.42 ? 1 : 0;
    const s = 0.85 + 0.15 * Math.sin(p * Math.PI * 30);
    at(el('chama'), 'transform', `translate(215 174) scale(${s.toFixed(3)}) translate(-215 -174)`);
    op(el('chama'), queima);
    op(el('amostra'), 1 - seg(p, 0.1, 0.42));
    for (let k = 0; k < 4; k++) {
      const w = el(`onda${k}`);
      const g = (p * 5 + k / 4) % 1;
      xf(w, (k < 2 ? -1 : 1) * 14 * g, 0);
      op(w, seg(p, 0.12, 0.16) * (1 - seg(p, 0.42, 0.48)) * Math.sin(Math.PI * g));
    }
    const f = easeOut(seg(p, 0.12, 0.45));
    const y = 130 - 60 * f;
    at(el('merc'), 'y', y.toFixed(1)); at(el('merc'), 'height', (168 - y).toFixed(1));
    op(el('contas'), seg(p, 0.45, 0.5));
  },
  // 3ª série, Aula 1: alfa para no papel, beta no alumínio, gama atravessa e enfraquece no chumbo.
  penetracao(p, el) {
    const f = seg(p, 0.05, 0.42);
    const xa = 80 + Math.min(f / 0.45, 1) * (186 - 80);
    xf(el('alfa'), xa, 62);
    const xb = 80 + Math.min(f / 0.7, 1) * (308 - 80);
    xf(el('beta'), xb, 112);
    const xg = 80 + f * (548 - 80);
    xf(el('gama'), xg - 24, 162);
    op(el('gama'), xg > 472 ? 0.45 : 1);
    op(el('t-alfa'), seg(p, 0.22, 0.28)); op(el('t-beta'), seg(p, 0.32, 0.38)); op(el('t-gama'), seg(p, 0.42, 0.48));
  },

  // 3ª série, Aula 2: alfa sai do núcleo; na direita, um nêutron vira próton e o elétron sai.
  decaimento(p, el) {
    const a = easeOut(seg(p, 0.06, 0.3));
    xf(el('alfa'), 130 + 130 * a, 118 - 70 * a);
    op(el('alfa'), seg(p, 0.04, 0.08));
    op(el('eq-a'), seg(p, 0.28, 0.34));
    op(el('vira'), seg(p, 0.36, 0.42));
    const b = easeOut(seg(p, 0.4, 0.58));
    at(el('eletron'), 'cx', (440 + 125 * b).toFixed(1)); at(el('eletron'), 'cy', (118 - 70 * b).toFixed(1));
    op(el('eletron'), seg(p, 0.38, 0.42));
    op(el('eq-b'), seg(p, 0.56, 0.62));
  },

  // 3ª série, Aula 4: nêutron cósmico forma C-14, que entra na árvore; no tronco morto, os C-14 somem.
  carbono14(p, el) {
    const n = easeIn(seg(p, 0.02, 0.12));
    xf(el('neutron'), 40 + 110 * n, -10 + 54 * n);
    op(el('neutron'), p < 0.12 ? 1 : 0);
    const vira = seg(p, 0.12, 0.15);
    op(el('n14'), 1 - vira); op(el('t-n14'), 1 - vira);
    op(el('t-reacao'), seg(p, 0.13, 0.18));
    const d = easeInOut(seg(p, 0.16, 0.32));
    at(el('c14'), 'cx', (150 - 22 * d).toFixed(1)); at(el('c14'), 'cy', (44 + 80 * d).toFixed(1));
    op(el('c14'), vira * (1 - seg(p, 0.3, 0.33)));
    // tronco: 8 → 4 → 2 → 1 ao longo de três meias-vidas
    const t = seg(p, 0.36, 0.86);
    const meias = Math.floor(t * 3 + 1e-6);
    const restam = [8, 4, 2, 1][Math.min(meias, 3)];
    for (let k = 0; k < 8; k++) op(el(`m${k}`), k < restam ? 1 : 0.08);
    const r = el('relogio');
    if (r) r.textContent = `${String(5730 * Math.min(meias, 3)).replace(/\B(?=(\d{3})+$)/g, '\u202f')} anos`;
  },

  // 3ª série, Aula 5: fissão do U-235 e reação em cadeia.
  fissao(p, el) {
    const a = easeIn(seg(p, 0.02, 0.14));
    xf(el('n0'), 20 + 140 * a, 112);
    op(el('n0'), p < 0.14 ? 1 : 0);
    const quebra = seg(p, 0.14, 0.16);
    op(el('u'), 1 - quebra); op(el('t-u'), 1 - quebra);
    const s = easeOut(seg(p, 0.15, 0.3));
    xf(el('ba'), 190 + 40 * s, 112 - 66 * s); op(el('ba'), quebra);
    xf(el('kr'), 190 + 40 * s, 112 + 64 * s); op(el('kr'), quebra);
    const c = seg(p, 0.14, 0.26);
    at(el('clarao'), 'transform', `translate(190 112) scale(${(0.4 + 1.2 * c).toFixed(2)})`);
    op(el('clarao'), Math.sin(Math.PI * c));
    const alvos = [[420, 48], [440, 112], [420, 176]];
    const v = easeIn(seg(p, 0.18, 0.36));
    alvos.forEach(([x, y], k) => {
      at(el(`n${k + 1}`), 'cx', (190 + (x - 24 - 190) * v).toFixed(1));
      at(el(`n${k + 1}`), 'cy', (112 + (y - 112) * v).toFixed(1));
      op(el(`n${k + 1}`), quebra * (p < 0.37 ? 1 : 0));
      const brilho = seg(p, 0.36, 0.4) * (1 - seg(p, 0.48, 0.56));
      at(el(`a${k}`), 'fill', brilho > 0.5 ? '#ffd75a' : '#e8743b');
    });
    op(el('cadeia'), seg(p, 0.4, 0.46));
  },

  // 3ª série, Aula 6: D + T → He + n.
  fusao(p, el) {
    const a = easeIn(seg(p, 0.04, 0.24));
    xf(el('d'), 70 + 214 * a, 104); xf(el('t'), 530 - 214 * a, 104);
    const junta = seg(p, 0.24, 0.26);
    op(el('d'), 1 - junta); op(el('t'), 1 - junta);
    op(el('t-d'), 1 - junta); op(el('t-t'), 1 - junta);
    const c = seg(p, 0.24, 0.38);
    at(el('clarao'), 'transform', `translate(300 104) scale(${(0.3 + 1.3 * c).toFixed(2)})`);
    op(el('clarao'), Math.sin(Math.PI * c));
    xf(el('he'), 280, 104); op(el('he'), junta); op(el('t-he'), seg(p, 0.32, 0.38));
    const n = easeOut(seg(p, 0.26, 0.42));
    at(el('nf'), 'cx', (300 + 240 * n).toFixed(1)); op(el('nf'), junta);
    op(el('t-n'), seg(p, 0.38, 0.44));
    op(el('eq'), seg(p, 0.4, 0.46));
  },

  // 3ª série, Aula 7: os raios se abrem em leque; a janela no dobro da distância recebe menos.
  distancia(p, el) {
    for (let k = 0; k < 12; k++) {
      const r = el(`r${k}`);
      if (!r) continue;
      const a = Number(r.getAttribute('data-a'));
      const d = 24 + ((p * 3 + k * 0.37) % 1) * 560;
      at(r, 'cx', (40 + d * Math.cos(a)).toFixed(1)); at(r, 'cy', (112 + d * Math.sin(a)).toFixed(1));
    }
    op(el('c1'), seg(p, 0.1, 0.2)); op(el('c2'), seg(p, 0.25, 0.35));
  },
  // 3ª série, Aula 8: quatro H chegam no carbono (metano); quatro C se aproximam e se ligam em fila.
  encadeamento(p, el) {
    for (let k = 0; k < 4; k++) {
      const h = el(`h${k}`);
      const x = Number(h?.getAttribute('data-x')), y = Number(h?.getAttribute('data-y'));
      const a = easeOut(seg(p, 0.02 + k * 0.05, 0.16 + k * 0.05));
      xf(h, x * (2.2 - 1.2 * a), y * (2.2 - 1.2 * a)); op(h, seg(p, 0.02 + k * 0.05, 0.08 + k * 0.05));
    }
    op(el('t-metano'), seg(p, 0.3, 0.36));
    const xs = [300, 360, 420, 480], de = [260, 330, 450, 520];
    const b = easeOut(seg(p, 0.12, 0.34));
    for (let k = 0; k < 4; k++) xf(el(`c${k}`), de[k] + (xs[k] - de[k]) * b, 104 + (k % 2 ? 1 : -1) * 40 * (1 - b));
    for (let k = 1; k <= 3; k++) op(el(`l${k}`), seg(p, 0.32 + k * 0.02, 0.36 + k * 0.02));
    op(el('t-cadeia'), seg(p, 0.42, 0.48)); op(el('t-butano'), seg(p, 0.42, 0.48));
  },

  // 3ª série, Aula 9: a fórmula estrutural vira condensada e depois de linhas; repousa na de linhas.
  tresformulas(p, el) {
    const a = seg(p, 0.14, 0.2), b = seg(p, 0.34, 0.4);
    op(el('estrutural'), 1 - a); op(el('t1'), 1 - a);
    op(el('condensada'), a * (1 - b)); op(el('t2'), a * (1 - b));
    op(el('linhas'), b); op(el('t3'), b);
  },

  // 3ª série, Aula 10: seis carbonos em fila se curvam até fechar o anel.
  fechacadeia(p, el) {
    // A fila se curva por igual: cada ligação gira um ângulo a mais; com 60°, os seis fecham um hexágono.
    const k = easeInOut(seg(p, 0.12, 0.42));
    const fi = (k * Math.PI) / 3;
    let x = 0, y = 0, h = fi * 2.5;
    const pts: [number, number][] = [[0, 0]];
    for (let i = 1; i < 6; i++) { x += 60 * Math.cos(h); y += 60 * Math.sin(h); pts.push([x, y]); h -= fi; }
    const cx = pts.reduce((s, q) => s + q[0], 0) / 6, cy = pts.reduce((s, q) => s + q[1], 0) / 6;
    for (const q of pts) { q[0] += 300 - cx; q[1] += 100 - cy; }
    pts.forEach(([x, y], i) => xf(el(`c${i}`), x, y));
    at(el('ligs'), 'd', 'M ' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L '));
    const f = el('fecha');
    at(f, 'x1', pts[5][0].toFixed(1)); at(f, 'y1', pts[5][1].toFixed(1));
    at(f, 'x2', pts[0][0].toFixed(1)); at(f, 'y2', pts[0][1].toFixed(1));
    op(f, seg(p, 0.4, 0.44));
    op(el('t-aberta'), 1 - seg(p, 0.2, 0.26)); op(el('t-fechada'), seg(p, 0.4, 0.46));
  },

  // 3ª série, Aula 12: moléculas de eteno saem da banana e chegam no mamão, que amarela.
  amadurece(p, el) {
    for (let k = 0; k < 5; k++) {
      const m = el(`e${k}`);
      const x = Number(m?.getAttribute('data-x')), y = Number(m?.getAttribute('data-y'));
      const t = (p * 2 + k * 0.2) % 1;
      const px = 170 + (x - 170) * 0.2 + t * 260, py = y + 10 * Math.sin(2 * Math.PI * (2 * p + k * 0.3));
      xf(m, Math.min(px, 420), py, 0); op(m, Math.min(1, t * 6) * (1 - seg(t, 0.85, 1)));
    }
    const c = easeInOut(seg(p, 0.05, 0.45));
    at(el('mamao'), 'fill', misturaCor('#6aa84f', '#f3a531', c));
    const tm = el('t-mamao'); if (tm) tm.textContent = c > 0.98 ? 'mamão maduro' : 'mamão verde';
  },

  // 3ª série, Aula 14: as duplas do benzeno trocam de lugar e terminam no círculo.
  benzeno(p, el) {
    const fim = seg(p, 0.4, 0.46);
    const troca = p < 0.4 ? Math.floor(p / 0.08) % 2 : 0;
    for (const i of [0, 2, 4]) op(el(`a${i}`), (troca ? 0 : 1) * (1 - fim));
    for (const i of [1, 3, 5]) op(el(`b${i}`), (troca ? 1 : 0) * (1 - fim));
    op(el('anel'), fim); op(el('t-kek'), 1 - fim); op(el('t-res'), fim);
  },

  // 3ª série, Aula 15: vapor sobe pela torre; gotas de cada fração escorrem pelos canos.
  torre(p, el) {
    const alvo = [46, 84, 122, 160, 200, 122];
    for (let k = 0; k < 6; k++) {
      const t = (p * 3 + k / 6) % 1;
      xf(el(`v${k}`), 0, -(190 - alvo[k]) * t); op(el(`v${k}`), (1 - t) * Math.min(1, t * 8));
    }
    for (let k = 0; k < 5; k++) {
      const t = (p * 2 + k * 0.2) % 1;
      xf(el(`g${k}`), 100 * t, 0); op(el(`g${k}`), Math.min(1, t * 6) * (1 - seg(t, 0.85, 1)));
    }
    const ch = el('chama');
    if (ch) ch.setAttribute('transform', `translate(156 222) scale(1 ${(1 + 0.12 * Math.sin(2 * Math.PI * 6 * p)).toFixed(3)}) translate(-156 -222)`);
  },

  // 3ª série, Aula 16: chama azul solta CO₂ e água; chama amarela solta fuligem e CO.
  combustao(p, el) {
    const tremor = (k: number) => `translate(${k} 170) scale(${(1 + 0.05 * Math.sin(2 * Math.PI * 8 * p)).toFixed(3)} ${(1 + 0.1 * Math.sin(2 * Math.PI * 6 * p + 1)).toFixed(3)}) translate(${-k} -170)`;
    at(el('azul'), 'transform', tremor(150)); at(el('amarela'), 'transform', tremor(450));
    for (let k = 0; k < 3; k++) {
      const t = (p * 2 + k / 3) % 1;
      xf(el(`co2${k}`), (k - 1) * 40 * t, -60 * t + 10); op(el(`co2${k}`), Math.min(1, t * 5) * (1 - seg(t, 0.8, 1)));
    }
    for (let k = 0; k < 6; k++) {
      const t = (p * 2 + k / 6) % 1;
      xf(el(`f${k}`), ((k % 3) - 1) * 30 * t + 8 * Math.sin(2 * Math.PI * (2 * p + k)), -46 * t); op(el(`f${k}`), Math.min(1, t * 5) * (1 - seg(t, 0.8, 1)));
    }
    const tc = (p * 2 + 0.5) % 1;
    xf(el('co'), 50 * tc + 30, -30 * tc + 10); op(el('co'), Math.min(1, tc * 5) * (1 - seg(tc, 0.8, 1)));
  },

  // 3ª série, Aula 17: quatro grupos entram, um por vez, na mesma cauda CH₃CH₂–.
  grupos(p, el) {
    for (let k = 0; k < 4; k++) {
      const a = easeOut(seg(p, 0.02 + k * 0.1, 0.16 + k * 0.1));
      xf(el(`g${k}`), (1 - a) * 330, 0); op(el(`g${k}`), a);
      op(el(`n${k}`), seg(p, 0.14 + k * 0.1, 0.22 + k * 0.1));
    }
  },

  // 3ª série, Aula 18: a segunda molécula sobe e a ponte de hidrogênio aparece.
  pontehidrogenio(p, el) {
    const a = easeInOut(seg(p, 0.04, 0.3));
    xf(el('b'), (1 - a) * 120, (1 - a) * 40);
    const q = seg(p, 0.3, 0.38);
    op(el('ponte'), q); op(el('t-ponte'), q); op(el('t-pe'), seg(p, 0.4, 0.48));
  },

  // 3ª série, Aula 19: os textos entram e as carbonilas são circuladas.
  carbonila(p, el) {
    const a = easeOut(seg(p, 0.05, 0.25)), b = easeOut(seg(p, 0.2, 0.4));
    at(el('h1'), 'transform', `translate(300 64) scale(${a.toFixed(3)}) translate(-300 -64)`); op(el('h1'), a);
    at(el('h2'), 'transform', `translate(300 154) scale(${b.toFixed(3)}) translate(-300 -154)`); op(el('h2'), b);
    op(el('n1'), seg(p, 0.22, 0.3)); op(el('n2'), seg(p, 0.38, 0.46));
  },

  // 3ª série, Aula 21: OH e H se soltam, viram água e as metades se unem.
  esterificacao(p, el) {
    const s = easeInOut(seg(p, 0.1, 0.38)), j = easeInOut(seg(p, 0.3, 0.5));
    const oh = el('oh'), h = el('h');
    xf(oh, (260 - 200) * s, 80 * s); op(oh, 1 - seg(p, 0.34, 0.42));
    xf(h, (300 - 345) * s, 80 * s); op(h, 1 - seg(p, 0.34, 0.42));
    op(el('mais'), 1 - seg(p, 0.1, 0.2));
    op(el('agua'), seg(p, 0.36, 0.44));
    xf(el('a'), 105 * j, 0); xf(el('b'), -62 * j, 0);
    op(el('t1'), 1 - seg(p, 0.4, 0.46)); op(el('t2'), seg(p, 0.44, 0.52));
  },

  // 3ª série, Aula 22: o H⁺ do limão chega no N; o cheiro some.
  aminalimao(p, el) {
    const a = easeInOut(seg(p, 0.08, 0.32));
    xf(el('hp'), 520 - (520 - 352) * a, 40 + (145 - 40) * a - 26 * a);
    op(el('hp'), 1 - seg(p, 0.32, 0.38));
    const t = seg(p, 0.32, 0.4);
    op(el('m1'), 1 - t); op(el('m2'), t);
    const drift = (p * 2) % 1;
    xf(el('cheiro'), 0, -drift * 6 * (1 - t));
    op(el('cheiro'), 1 - seg(p, 0.34, 0.44));
    op(el('t1'), 1 - t); op(el('t2'), t);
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
