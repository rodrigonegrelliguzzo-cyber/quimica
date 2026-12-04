// Banco de questões: um JSON por aula em src/data/questoes/<serie>/aula-NN.json; o id do banco é "<serie>/aula-NN".
// O mesmo arquivo alimenta os exercícios do site e o Google Forms avaliativo.
export type Questao = {
  id: string;
  tipo: 'multipla' | 'aberta';
  uso: Array<'pratica' | 'avaliativa'>;
  enunciado: string;          // HTML simples: <p>, <strong>
  alternativas?: string[];    // só em 'multipla'
  correta?: number;           // índice da alternativa correta
  explicacao?: string;        // feedback depois de responder
  resposta?: string;          // só em 'aberta'
  pontos?: number;
  fonte?: string;             // obrigatório quando a questão é de prova (ENEM, vestibular)
};
export type Banco = { aula: string; titulo: string; questoes: Questao[] };

const arquivos = import.meta.glob<Banco>('../data/questoes/**/*.json', { eager: true, import: 'default' });

export function bancos(): Banco[] {
  return Object.values(arquivos);
}
export function banco(aula: string): Banco {
  const b = bancos().find((x) => x.aula === aula);
  if (!b) throw new Error(`Banco de questões não encontrado: ${aula}`);
  return b;
}
export function questao(aula: string, id: string): Questao {
  const q = banco(aula).questoes.find((x) => x.id === id);
  if (!q) throw new Error(`Questão ${id} não existe em ${aula}`);
  return q;
}
// Versão em texto do enunciado, para o Google Forms: parágrafos, quebras e linhas de tabela viram
// quebras de linha; células da mesma linha ficam separadas por " | ".
export const textoPuro = (html: string) =>
  html
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<\/t[dh]>\s*(?=<t[dh])/g, ' | ')
    .replace(/<\/(p|tr|table|thead|tbody)>\s*/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\n{2,}/g, '\n')
    .trim();
