// Comportamento da <TabelaPeriodica>: troca de modo (cores), escala de cor das propriedades
// numéricas e o painel com os dados do elemento tocado.
import ELEMENTOS from '../data/elementos.json';

type El = (typeof ELEMENTOS)[number];
const POR_Z = new Map<number, El>(ELEMENTOS.map((e) => [e.z, e]));
const CAMADAS = 'KLMNOPQ';
const num = (v: number, casas = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });

const PROP: Record<string, { campo: 'raio' | 'ei' | 'en'; nome: string; un: string; casas: number; legenda: string }> = {
  raio: { campo: 'raio', nome: 'raio atômico', un: ' pm', casas: 0,
    legenda: 'Raio atômico (calculado, em picômetros): quanto mais escuro, maior o átomo. Cinza: sem valor de referência.' },
  ionizacao: { campo: 'ei', nome: '1ª energia de ionização', un: ' kJ/mol', casas: 0,
    legenda: '1ª energia de ionização (kJ/mol): quanto mais escuro, mais difícil arrancar o primeiro elétron. Cinza: sem valor de referência.' },
  eletronegatividade: { campo: 'en', nome: 'eletronegatividade', un: '', casas: 2,
    legenda: 'Eletronegatividade (escala de Pauling): quanto mais escuro, mais o átomo puxa os elétrons de uma ligação. Cinza: sem valor (He, Ne, Ar e os sintéticos).' },
};
const LEGENDA: Record<string, string> = {
  posicao: 'Linhas são períodos (1 a 7); colunas são grupos (1 a 18). As duas linhas de baixo entram no 6º e no 7º período.',
  classes: 'Azul: metais · verde: ametais · roxo: gases nobres · amarelo: hidrogênio · listrado: sintéticos, com propriedades pouco conhecidas.',
  familias: 'Laranja: metais alcalinos · azul: alcalinoterrosos · verde: calcogênios · rosa: halogênios · roxo: gases nobres · amarelo: hidrogênio.',
  blocos: 'Rosa: bloco s · laranja: bloco p · azul: bloco d · verde: bloco f. O bloco é o subnível que recebe o último elétron.',
};
const CLASSE: Record<string, string> = {
  metal: 'metal', ametal: 'ametal', nobre: 'gás nobre', hidrogenio: 'hidrogênio, classificado à parte',
  sintetico: 'sintético, com propriedades pouco conhecidas',
};

// creme → laranja → vermelho-escuro
const STOPS = [[255, 244, 207], [246, 160, 77], [176, 48, 40]];
const cor = (t: number) => {
  const [a, b, u] = t < 0.5 ? [STOPS[0], STOPS[1], t / 0.5] : [STOPS[1], STOPS[2], (t - 0.5) / 0.5];
  return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * u)).join(',')})`;
};

const info = (e: El) => {
  const pos = e.grupo ? `período ${e.periodo} · grupo ${e.grupo}` : `período ${e.periodo} · série dos ${e.z <= 71 ? 'lantanídeos' : 'actinídeos'}`;
  const dados: string[] = [];
  if (e.en != null) dados.push(`eletronegatividade ${num(e.en)}`);
  if (e.ei != null) dados.push(`1ª energia de ionização ${e.ei.toLocaleString('pt-BR')} kJ/mol`);
  if (e.raio != null) dados.push(`raio atômico ${e.raio} pm`);
  const camadas = e.camadas ? e.camadas.map((n, i) => `${CAMADAS[i]} ${n}`).join(', ') : null;
  return `
    <p class="tp-titulo"><b>${e.s}</b> · ${e.nome} <span>Z = ${e.z}${e.massa != null ? ` · massa atômica ${num(e.massa)}` : ''}</span></p>
    <p>${pos} · bloco ${e.bloco} · ${CLASSE[e.classe]}</p>
    <p>${e.familia}</p>
    ${e.config ? `<p class="tp-config">${e.config}<br><span>camadas: ${camadas}</span></p>` : '<p class="tp-config">Configuração eletrônica ainda não medida.</p>'}
    ${dados.length ? `<p>${dados.join(' · ')}</p>` : ''}`;
};

document.querySelectorAll<HTMLElement>('[data-tp]').forEach((tp) => {
  if (tp.dataset.pronto) return;
  tp.dataset.pronto = '1';
  const els = [...tp.querySelectorAll<HTMLButtonElement>('.tp-el')];
  const legenda = tp.querySelector('.tp-legenda')!;
  const painel = tp.querySelector('.tp-info')!;

  const aplica = (modo: string) => {
    tp.dataset.modo = modo;
    tp.querySelectorAll<HTMLButtonElement>('[data-modo-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modoBtn === modo)));
    const p = PROP[modo];
    if (p) {
      const vals = ELEMENTOS.map((e) => e[p.campo]).filter((v): v is number => v != null);
      const min = Math.min(...vals), max = Math.max(...vals);
      els.forEach((b) => {
        const v = POR_Z.get(Number(b.dataset.z))![p.campo];
        if (v == null) { b.style.background = ''; b.classList.add('tp-sem'); b.classList.remove('tp-escuro'); return; }
        const t = (v - min) / (max - min);
        b.classList.remove('tp-sem');
        b.style.background = cor(t);
        b.classList.toggle('tp-escuro', t > 0.62);
      });
      legenda.textContent = p.legenda;
    } else {
      els.forEach((b) => { b.style.background = ''; b.classList.remove('tp-sem', 'tp-escuro'); });
      legenda.textContent = LEGENDA[modo] ?? '';
    }
  };

  const mostra = (b: HTMLButtonElement) => {
    els.forEach((x) => x.classList.toggle('tp-ativo', x === b));
    painel.innerHTML = info(POR_Z.get(Number(b.dataset.z))!);
  };

  els.forEach((b) => b.addEventListener('click', () => mostra(b)));
  tp.querySelectorAll<HTMLButtonElement>('[data-modo-btn]').forEach((b) => b.addEventListener('click', () => aplica(b.dataset.modoBtn!)));
  aplica(tp.dataset.modo ?? 'posicao');
  const ini = Number(tp.dataset.inicial);
  if (ini) { const b = els.find((x) => Number(x.dataset.z) === ini); if (b) mostra(b); }
});
