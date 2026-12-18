// Mapa do curso: série → trimestre → tema → aulas.
//
// A base é src/data/curriculo.json, extraído das Orientações Curriculares de Química da SEDU-ES (2026):
// uma entrada por página de habilidade, com trimestre, código e objetos de conhecimento.
// Um tema junta as páginas do mesmo trimestre que tratam do mesmo objeto de conhecimento.
//
// As aulas planejadas de cada tema ficam em `aulas`. A aula aparece como "Disponível" quando existe
// src/content/aulas/<serie>/aula-NN.mdx com o mesmo número; antes disso, "Em breve".
// Tema sem `aulas` aparece como "aulas em preparação", mostrando o que vai ser estudado.
import curriculo from './curriculo.json';

export type Habilidade = {
  pagina: number;
  trimestre: number;
  codigo: string;
  unidade_tematica: string;
  habilidade: string;
  objeto: string;
  objetos: string[];
  expectativas: string[];
};
export type AulaPlanejada = { numero: number; titulo: string; resumo: string };
export type Tema = {
  id: string;
  titulo: string;
  trimestre: 1 | 2 | 3;
  paginas: number[];
  aulas?: AulaPlanejada[];
};
// lema: o assunto do ano numa frase curta; sai em lettering azul na capa da série
export type Serie = { id: string; nome: string; numeral: string; lema: string; temas: Tema[] };

export const fonteCurriculo: string = curriculo.fonte;
const paginas = curriculo.series as Record<string, Habilidade[]>;

export const series: Serie[] = [
  {
    id: '1-serie',
    nome: '1ª série',
    numeral: '1ª',
    lema: 'Materiais, átomos, ligações e reações',
    temas: [
      {
        id: 'propriedades', trimestre: 1, titulo: 'Propriedades dos materiais e substâncias', paginas: [12, 13, 14],
        aulas: [
          { numero: 1, titulo: 'A identidade dos materiais', resumo: 'Propriedades físicas que identificam cada material' },
          { numero: 2, titulo: 'Mudanças de estado', resumo: 'Transformação física, as seis mudanças de estado e a curva de aquecimento' },
          { numero: 3, titulo: 'O ciclo da água', resumo: 'As mudanças de estado que levam a água do mar à nuvem e de volta' },
          { numero: 4, titulo: 'Substância pura e mistura', resumo: 'Simples, composta, homogênea e heterogênea' },
          { numero: 5, titulo: 'Misturas eutéticas e azeotrópicas', resumo: 'Como as misturas mudam de estado' },
          { numero: 6, titulo: 'Gráficos de solubilidade', resumo: 'Leitura e interpretação' },
          { numero: 7, titulo: 'Técnicas de separação', resumo: 'Filtração, destilação, cromatografia e outras' },
        ],
      },
      {
        id: 'modelos-atomicos', trimestre: 1, titulo: 'Estrutura da matéria e modelos atômicos', paginas: [15],
        aulas: [
          { numero: 8, titulo: 'Dalton e Thomson', resumo: 'Das ideias gregas à bola maciça e ao átomo com elétrons' },
          { numero: 9, titulo: 'Rutherford e Bohr', resumo: 'O núcleo descoberto e os elétrons em níveis de energia' },
          { numero: 10, titulo: 'Prótons, nêutrons e elétrons', resumo: 'Número atômico, número de massa, isótopos, isóbaros e isótonos' },
          { numero: 11, titulo: 'Íons', resumo: 'Cátions, ânions e espécies isoeletrônicas' },
          { numero: 12, titulo: 'Configuração eletrônica', resumo: 'Níveis, subníveis e o diagrama de Pauling' },
        ],
      },
      {
        id: 'tabela-periodica', trimestre: 1, titulo: 'Tabela periódica', paginas: [16],
        aulas: [
          { numero: 13, titulo: 'Como a tabela se organiza', resumo: 'Mendeleev, número atômico, períodos e grupos' },
          { numero: 14, titulo: 'Metais, ametais e gases nobres', resumo: 'Propriedades de cada classe e o uso certo de cada material' },
          { numero: 15, titulo: 'As famílias da tabela', resumo: 'Alcalinos, alcalinoterrosos, calcogênios, halogênios e gases nobres' },
          { numero: 16, titulo: 'Configuração eletrônica e posição', resumo: 'Blocos s, p, d e f; elementos representativos e de transição' },
          { numero: 17, titulo: 'Raio atômico e energia de ionização', resumo: 'Como o tamanho do átomo e a força sobre o elétron variam na tabela' },
          { numero: 18, titulo: 'Eletronegatividade', resumo: 'Quem puxa mais os elétrons, e o mapa das propriedades periódicas' },
        ],
      },
      {
        id: 'ligacoes', trimestre: 2, titulo: 'Ligações químicas', paginas: [17, 18],
        aulas: [
          { numero: 19, titulo: 'Regra do octeto', resumo: 'Por que os átomos se ligam; símbolos de Lewis e exceções' },
          { numero: 20, titulo: 'Ligação iônica', resumo: 'Transferência de elétrons, retículo cristalino e fórmulas' },
          { numero: 21, titulo: 'Ligação covalente', resumo: 'Pares compartilhados; ligações simples, duplas e triplas' },
          { numero: 22, titulo: 'Ligação metálica', resumo: 'O mar de elétrons, as propriedades dos metais e as ligas' },
          { numero: 23, titulo: 'Propriedades dos compostos', resumo: 'Iônicos, moleculares e metálicos: fusão, condução e dissolução' },
        ],
      },
      {
        id: 'transformacoes', trimestre: 2, titulo: 'Transformações químicas', paginas: [19, 20],
        aulas: [
          { numero: 24, titulo: 'Evidências de transformação', resumo: 'Físico ou químico, e os sinais de que surgiu substância nova' },
          { numero: 25, titulo: 'Equações químicas', resumo: 'Reagentes, produtos, estados físicos e balanceamento' },
          { numero: 26, titulo: 'Leis de Lavoisier e de Proust', resumo: 'Conservação da massa e proporções definidas' },
          { numero: 27, titulo: 'Síntese e decomposição', resumo: 'Reações que juntam e reações que separam' },
          { numero: 28, titulo: 'Simples troca e dupla troca', resumo: 'Deslocamento, precipitação e neutralização' },
        ],
      },
      {
        id: 'funcoes-inorganicas', trimestre: 3, titulo: 'Funções inorgânicas', paginas: [21, 22],
        aulas: [
          { numero: 29, titulo: 'Ácidos', resumo: 'Ionização, o íon H⁺, força e nomenclatura dos ácidos' },
          { numero: 30, titulo: 'Bases', resumo: 'Dissociação, o íon OH⁻, solubilidade, força e nomenclatura das bases' },
          { numero: 31, titulo: 'Escala de pH', resumo: 'Ácido, neutro e básico; indicadores, do repolho roxo à fenolftaleína' },
          { numero: 32, titulo: 'Sais e neutralização', resumo: 'Ácido + base → sal + água; fórmula e nome dos sais' },
          { numero: 33, titulo: 'Óxidos', resumo: 'Óxidos ácidos, básicos e neutros; chuva ácida e acidificação dos oceanos' },
          { numero: 34, titulo: 'Inorgânicos do dia a dia', resumo: 'Benefícios e riscos de produtos comuns, rótulos, misturas perigosas e descarte' },
        ],
      },
      {
        id: 'estequiometria', trimestre: 3, titulo: 'Cálculo estequiométrico', paginas: [23, 24],
        aulas: [
          { numero: 35, titulo: 'O mol', resumo: 'Contar partículas aos montes: a constante de Avogadro e a massa atômica' },
          { numero: 36, titulo: 'Massa molar', resumo: 'De gramas para mols e de mols para partículas' },
          { numero: 37, titulo: 'Volume molar', resumo: 'O princípio de Avogadro e o volume de um mol de gás' },
          { numero: 38, titulo: 'Cálculo estequiométrico', resumo: 'Da equação balanceada às massas, mols e volumes de reagentes e produtos' },
          { numero: 39, titulo: 'Excesso, pureza e rendimento', resumo: 'Reagente limitante, reagente em excesso, pureza e rendimento' },
        ],
      },
    ],
  },
  {
    id: '2-serie',
    nome: '2ª série',
    numeral: '2ª',
    lema: 'Soluções, energia, pilhas e equilíbrio',
    temas: [
      {
        id: 'estequiometria', trimestre: 1, titulo: 'Cálculo estequiométrico', paginas: [27, 28],
        aulas: [
          { numero: 1, titulo: 'Mol, massa e volume', resumo: 'Retomada: contar partículas em mol, massa molar, volume molar e porcentagem em massa' },
          { numero: 2, titulo: 'Equações e proporções', resumo: 'Balanceamento, a equação lida como receita em mol, massa e volume, e o rendimento' },
          { numero: 3, titulo: 'Do minério ao aço', resumo: 'Cálculos em várias etapas na siderurgia: pureza, reações em sequência e o carbono do gusa' },
        ],
      },
      {
        id: 'solucoes', trimestre: 1, titulo: 'Soluções', paginas: [29, 30],
        aulas: [
          { numero: 4, titulo: 'O que é uma solução', resumo: 'Soluto e solvente, tipos de solução e o que se dissolve em quê' },
          { numero: 5, titulo: 'Concentração comum e densidade', resumo: 'Gramas por litro de solução e a diferença entre concentração e densidade' },
          { numero: 6, titulo: 'Concentração em mol por litro', resumo: 'Quantidade de matéria por volume de solução e as conversões com g/L' },
          { numero: 7, titulo: 'Título, ppm e ppb', resumo: 'Porcentagem em massa e em volume, partes por milhão e por bilhão' },
          { numero: 8, titulo: 'Preparo e diluição', resumo: 'Como preparar uma solução, diluir com C₁V₁ = C₂V₂ e lidar com a incerteza das medidas' },
        ],
      },
      {
        id: 'termoquimica', trimestre: 2, titulo: 'Termoquímica', paginas: [31, 32, 33, 34],
        aulas: [
          { numero: 9, titulo: 'Calor que entra, calor que sai', resumo: 'Processos endotérmicos e exotérmicos nas bolsas instantâneas de gelo e de calor' },
          { numero: 10, titulo: 'Entalpia e diagramas', resumo: 'Entalpia, ΔH, equações termoquímicas e a leitura dos diagramas de energia' },
          { numero: 11, titulo: 'Energia de ligação', resumo: 'Quebrar ligação absorve energia, formar libera: o ΔH pelas energias de ligação' },
          { numero: 12, titulo: 'Entalpia de formação', resumo: 'O nível zero das substâncias simples e o ΔH calculado pelas entalpias de formação' },
          { numero: 13, titulo: 'Lei de Hess', resumo: 'Somar equações para achar o ΔH de uma reação que não dá para medir; o FeO do alto-forno' },
          { numero: 14, titulo: 'Combustão e combustíveis', resumo: 'Entalpia de combustão, calorimetria e a conta do etanol contra a gasolina' },
        ],
      },
      {
        id: 'cinetica', trimestre: 2, titulo: 'Cinética química', paginas: [35, 36],
        aulas: [
          { numero: 15, titulo: 'Velocidade das reações', resumo: 'Velocidade média e os gráficos de concentração pelo tempo' },
          { numero: 16, titulo: 'Teoria das colisões', resumo: 'Colisão efetiva, energia de ativação e complexo ativado' },
          { numero: 17, titulo: 'Temperatura e concentração', resumo: 'Mais quente e mais concentrado: mais colisões efetivas por segundo' },
          { numero: 18, titulo: 'Superfície e catalisadores', resumo: 'Superfície de contato, catalisadores e enzimas' },
        ],
      },
      {
        id: 'eletroquimica', trimestre: 3, titulo: 'Eletroquímica', paginas: [37, 38],
        aulas: [
          { numero: 19, titulo: 'Oxidação e redução', resumo: 'Número de oxidação, quem perde e quem ganha elétrons, agente oxidante e redutor' },
          { numero: 20, titulo: 'A pilha de Daniell', resumo: 'Célula galvânica: ânodo, cátodo, ponte salina e semirreações' },
          { numero: 21, titulo: 'Potencial e força eletromotriz', resumo: 'Potenciais padrão de redução, cálculo da FEM e metal de sacrifício' },
          { numero: 22, titulo: 'Pilhas, baterias e descarte', resumo: 'Pilha alcalina, bateria de chumbo e de íon-lítio; metais pesados, descarte e reciclagem' },
          { numero: 23, titulo: 'Eletrólise', resumo: 'Energia elétrica forçando a reação: eletrólise ígnea e aquosa, alumínio, cloro-soda e galvanoplastia' },
        ],
      },
      {
        id: 'equilibrio', trimestre: 3, titulo: 'Equilíbrio químico', paginas: [39],
        aulas: [
          { numero: 24, titulo: 'Reações reversíveis', resumo: 'Reações reversíveis e irreversíveis e o equilíbrio dinâmico' },
          { numero: 25, titulo: 'A constante de equilíbrio', resumo: 'Expressão do Kc e o que o valor dela diz sobre a extensão da reação' },
          { numero: 26, titulo: 'Princípio de Le Châtelier', resumo: 'Concentração, temperatura e pressão deslocam o equilíbrio; o catalisador não' },
          { numero: 27, titulo: 'Equilíbrio da água e pH', resumo: 'A água se ioniza um pouquinho: [H⁺], pH e soluções ácidas, neutras e básicas' },
        ],
      },
    ],
  },
  {
    id: '3-serie',
    nome: '3ª série',
    numeral: '3ª',
    lema: 'Radioatividade e química orgânica',
    temas: [
      {
        id: 'radioatividade', trimestre: 1, titulo: 'Radioatividade', paginas: [41, 42],
        aulas: [
          { numero: 1, titulo: 'O núcleo que se desfaz', resumo: 'Becquerel e os Curie; radiação alfa, beta e gama: natureza, carga, penetração e blindagem' },
          { numero: 2, titulo: 'Leis da radioatividade', resumo: 'Emissão alfa e beta (leis de Soddy e Fajans), equações nucleares e séries de decaimento' },
          { numero: 3, titulo: 'Meia-vida', resumo: 'O decaimento como sorteio: meia-vida, gráfico e contas de quanto sobra' },
          { numero: 4, titulo: 'Datação por carbono-14', resumo: 'Como o C-14 se forma, por que para de ser reposto e como se calcula a idade de um fóssil' },
          { numero: 5, titulo: 'Fissão nuclear e usinas', resumo: 'O nêutron que quebra o urânio, a reação em cadeia, E = mc² e a usina de Angra' },
          { numero: 6, titulo: 'Fusão nuclear e bombas', resumo: 'A fusão que acende o Sol, a promessa dos reatores de fusão e as bombas atômicas' },
          { numero: 7, titulo: 'Radiação: usos e riscos', resumo: 'Medicina, alimentos, agricultura e indústria; proteção (tempo, distância, blindagem) e os acidentes de Goiânia, Chernobyl e Fukushima' },
        ],
      },
      {
        id: 'compostos-organicos', trimestre: 2, titulo: 'Estrutura dos compostos orgânicos', paginas: [43],
        aulas: [
          { numero: 8, titulo: 'O átomo de carbono', resumo: 'Da química da vida à química do carbono: quatro ligações, cadeias, ligações simples, duplas e triplas e a geometria de cada carbono' },
          { numero: 9, titulo: 'Fórmulas orgânicas', resumo: 'Uma molécula, quatro jeitos de escrever: fórmula molecular, estrutural, condensada e de linhas' },
          { numero: 10, titulo: 'Classificação das cadeias', resumo: 'Carbonos primários a quaternários; cadeias abertas e fechadas, normais e ramificadas, saturadas e insaturadas, homogêneas e heterogêneas, aromáticas' },
        ],
      },
      {
        id: 'hidrocarbonetos', trimestre: 2, titulo: 'Hidrocarbonetos', paginas: [44, 45],
        aulas: [
          { numero: 11, titulo: 'Alcanos e a regra dos nomes', resumo: 'Hidrocarbonetos só com ligações simples; prefixo, infixo e sufixo; do metano ao decano' },
          { numero: 12, titulo: 'Alcenos e alcinos', resumo: 'Duplas e triplas, posição da insaturação; o eteno que amadurece o mamão e o acetileno da solda' },
          { numero: 13, titulo: 'Ramificações e ciclos', resumo: 'Cadeia principal, numeração e ramificações (metil, etil, isopropil); cicloalcanos e cicloalquenos' },
          { numero: 14, titulo: 'Aromáticos', resumo: 'O anel de Kekulé, a ressonância do benzeno, tolueno, xileno e naftaleno, e o cuidado com o BTX' },
          { numero: 15, titulo: 'Petróleo e combustíveis', resumo: 'Do poço capixaba à refinaria: destilação fracionada, frações, gás natural, octanagem e craqueamento' },
          { numero: 16, titulo: 'Combustíveis e ambiente', resumo: 'Combustão completa e incompleta, efeito estufa, poluição do ar e alternativas: etanol, biodiesel, hidrogênio e motor elétrico' },
        ],
      },
      {
        id: 'funcoes-organicas', trimestre: 3, titulo: 'Funções orgânicas', paginas: [46],
        aulas: [
          { numero: 17, titulo: 'Grupos funcionais', resumo: 'A assinatura que muda o comportamento da molécula: função orgânica, grupo funcional e o mapa das funções oxigenadas e nitrogenadas' },
          { numero: 18, titulo: 'Álcoois, enóis e fenóis', resumo: 'A hidroxila em carbono saturado, em carbono de dupla e no anel benzênico; nomes com -ol, ponte de hidrogênio e o álcool 70 do dia a dia' },
          { numero: 19, titulo: 'Aldeídos e cetonas', resumo: 'A carbonila na ponta ou no meio da cadeia; nomes com -al e -ona; acetona, formol e os aromas de canela, baunilha e amêndoa' },
          { numero: 20, titulo: 'Ácidos carboxílicos', resumo: 'A carboxila, o nome ácido ...-oico, vinagre, ácido fórmico da formiga e o sabão como sal de ácido graxo' },
          { numero: 21, titulo: 'Ésteres e éteres', resumo: 'Esterificação, aromas de frutas e biodiesel; éter (R–O–R) × éster (R–CO–O–R) e os nomes dos dois' },
          { numero: 22, titulo: 'Aminas e amidas', resumo: 'O cheiro de peixe e o limão na moqueca; amina como base, amida, ureia e a ligação peptídica das proteínas' },
          { numero: 23, titulo: 'Várias funções numa molécula', resumo: 'Vanilina, paracetamol, aspirina e capsaicina: achar todos os grupos de uma molécula e dar nome com a função principal' },
        ],
      },
    ],
  },
];

export const TRIMESTRES = [1, 2, 3] as const;

export function serie(id: string): Serie {
  const s = series.find((x) => x.id === id);
  if (!s) throw new Error(`Série não existe em curso.ts: ${id}`);
  return s;
}

export function tema(serieId: string, temaId: string): Tema {
  const t = serie(serieId).temas.find((x) => x.id === temaId);
  if (!t) throw new Error(`Tema "${temaId}" não existe na ${serieId} (veja src/data/curso.ts)`);
  return t;
}

/** As páginas do currículo de um tema, na ordem do documento. */
export function habilidadesDoTema(serieId: string, t: Tema): Habilidade[] {
  return t.paginas.map((p) => {
    const h = paginas[serieId]?.find((x) => x.pagina === p);
    if (!h) throw new Error(`Página ${p} não está no currículo da ${serieId}`);
    if (h.trimestre !== t.trimestre) {
      throw new Error(`Tema ${t.id}: a página ${p} é do ${h.trimestre}º trimestre, não do ${t.trimestre}º`);
    }
    return h;
  });
}

/** Objetos de conhecimento do tema, sem repetir, sem ponto final. */
export function objetosDoTema(serieId: string, t: Tema): string[] {
  const vistos = new Set<string>();
  const lista: string[] = [];
  for (const h of habilidadesDoTema(serieId, t)) {
    for (const o of h.objetos) {
      const limpo = o.replace(/[.;:]\s*$/, '').trim();
      const chave = limpo.toLowerCase();
      if (!vistos.has(chave)) { vistos.add(chave); lista.push(limpo); }
    }
  }
  return lista;
}

export function codigosDoTema(serieId: string, t: Tema): string[] {
  return [...new Set(habilidadesDoTema(serieId, t).map((h) => h.codigo))];
}

export function unidadeTematica(serieId: string, t: Tema): string {
  const u = habilidadesDoTema(serieId, t)[0].unidade_tematica.toLowerCase();
  return u.charAt(0).toUpperCase() + u.slice(1);
}

// Toda página de habilidade do currículo precisa estar em algum tema — confere no build.
for (const s of series) {
  const usadas = new Set(s.temas.flatMap((t) => t.paginas));
  const faltam = (paginas[s.id] ?? []).filter((h) => !usadas.has(h.pagina)).map((h) => h.pagina);
  if (faltam.length) throw new Error(`${s.id}: páginas do currículo sem tema: ${faltam.join(', ')}`);
  for (const t of s.temas) habilidadesDoTema(s.id, t);
}
