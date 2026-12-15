// Físico-Química (ensino superior): área à parte das séries do Ensino Médio, organizada por temas.
// Nível de Físico-Química I (Atkins, Castellan, Levine). Não segue o currículo da SEDU-ES, então não
// tem trimestre nem código de habilidade.
//
// A aula aparece como "Disponível" quando existe src/content/fisico-quimica/aula-NN.mdx com o mesmo
// número; antes disso, "Em breve". Tema sem `aulas` aparece como "aulas em preparação".
export type AulaFQ = { numero: number; titulo: string; resumo: string };
export type PodcastFQ = { id: string; titulo: string; programa: string; duracao: string };
export type TemaFQ = { id: string; titulo: string; topicos: string[]; aulas?: AulaFQ[]; podcast?: PodcastFQ };

export const areaFQ = {
  nome: 'Físico-Química',
  lema: 'Termodinâmica química',
  sub: 'Nível de graduação (Físico-Química I), com as deduções passo a passo, exercícios resolvidos e o que costuma cair em prova.',
};

export const temasFQ: TemaFQ[] = [
  {
    id: 'primeira-lei',
    titulo: 'Primeira lei e termoquímica',
    topicos: [
      'Sistema, vizinhança, funções de estado e de caminho',
      'Calor, trabalho e energia interna; convenção de sinais',
      'Trabalho de expansão: livre, irreversível, reversível e adiabático',
      'ΔU e ΔH como calor a volume e a pressão constantes; capacidades caloríficas',
      'Lei de Hess, entalpias de formação, de combustão e de ligação',
      'Lei de Kirchhoff',
    ],
    podcast: { id: '2xEl6c9HCJAqR3W1DbfMsu', titulo: 'Primeira Lei da Termodinâmica', programa: 'Termodinâmica e Termoquímica com Muse', duracao: '29 min' },
    aulas: [
      { numero: 1, titulo: 'A primeira lei da termodinâmica', resumo: 'Calor, trabalho e energia interna; trabalho de expansão; ΔU, ΔH e capacidades caloríficas' },
      { numero: 2, titulo: 'Termoquímica', resumo: 'Estado padrão, lei de Hess, entalpias de formação e de ligação, ΔH × ΔU e lei de Kirchhoff' },
    ],
  },
  {
    id: 'segunda-lei',
    titulo: 'Segunda lei: entropia e energia de Gibbs',
    podcast: { id: '4gtbK9zwe7oarvph80oar3', titulo: 'Segunda Lei da Termodinâmica: por que o café nunca esquenta sozinho', programa: 'Termodinâmica e Termoquímica com Muse', duracao: '31 min' },
    topicos: [
      'Processos espontâneos e o sentido das transformações',
      'Entropia: definição termodinâmica e estatística',
      'Ciclo de Carnot e máquinas térmicas',
      'Terceira lei e entropias absolutas',
      'Energias de Helmholtz e de Gibbs; critério de espontaneidade',
    ],
    aulas: [
      { numero: 3, titulo: 'A segunda lei e a entropia', resumo: 'Máquinas térmicas e o rendimento de Carnot, enunciados de Clausius e de Kelvin, a entropia de Clausius e o sentido dos processos' },
      { numero: 4, titulo: 'Entropia: cálculos e terceira lei', resumo: 'ΔS em aquecimento, mudança de fase e expansão; a entropia de Boltzmann; terceira lei e entropias absolutas' },
      { numero: 5, titulo: 'Energias de Helmholtz e de Gibbs', resumo: 'Critério de espontaneidade a T e p constantes; ΔG = ΔH − TΔS e a relação com o equilíbrio' },
    ],
  },
];

export function temaFQ(id: string): TemaFQ {
  const t = temasFQ.find((x) => x.id === id);
  if (!t) throw new Error(`Tema "${id}" não existe em src/data/fisico-quimica.ts`);
  return t;
}
