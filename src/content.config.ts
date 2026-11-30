import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Cada aula é um arquivo .mdx em src/content/aulas/<serie>/aula-NN.mdx e sai em /<serie>/aula-NN/.
// O trimestre vem do tema (src/data/curso.ts); o número da aula segue a ordem da série.
const aulas = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/aulas' }),
  schema: z.object({
    titulo: z.string(),
    numero: z.number(),
    serie: z.string(),            // "1-serie"
    tema: z.string(),             // id do tema em src/data/curso.ts, ex.: "propriedades"
    habilidade: z.string(),       // código do Currículo SEDU-ES
    duracao: z.number(),          // minutos
    resumo: z.string(),           // uma frase
    gancho: z.string(),           // pergunta de abertura, sai no balão do mascote
    proxima: z.object({ pergunta: z.string(), tema: z.string() }).optional(),
  }),
});

export const collections = { aulas };
