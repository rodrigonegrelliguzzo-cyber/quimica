// Mapa do curso: o que está planejado, por série e unidade.
// Uma aula aparece como "Disponível" quando existe o arquivo .mdx correspondente;
// enquanto não existe, aparece como "Em breve".
export type AulaPlanejada = { numero: number; titulo: string; resumo: string };
export type Unidade = { numero: number; titulo: string; habilidades: string[]; aulas: AulaPlanejada[] };
export type Serie = { id: string; nome: string; unidades: Unidade[] };

export const curso: Serie[] = [
  {
    id: '1-serie',
    nome: '1ª série',
    unidades: [
      {
        numero: 1,
        titulo: 'Propriedades dos materiais e substâncias',
        habilidades: ['EM13CNT101QUIa/ES', 'EM13CNT302', 'EM13CNT205QUIa/ES'],
        aulas: [
          { numero: 1, titulo: 'A identidade dos materiais', resumo: 'Propriedades físicas · EM13CNT101QUIa/ES' },
          { numero: 2, titulo: 'Mudanças de estado', resumo: 'Transformações físicas e curvas de aquecimento' },
          { numero: 3, titulo: 'O ciclo da água', resumo: 'Transformações físicas na natureza' },
          { numero: 4, titulo: 'Substância pura × mistura', resumo: 'Classificação · EM13CNT302' },
          { numero: 5, titulo: 'Misturas eutéticas e azeotrópicas', resumo: 'Comportamento nas mudanças de estado' },
          { numero: 6, titulo: 'Gráficos de solubilidade', resumo: 'Leitura e interpretação' },
          { numero: 7, titulo: 'Técnicas de separação', resumo: 'Destilação, cromatografia · EM13CNT205QUIa/ES' },
        ],
      },
    ],
  },
];
