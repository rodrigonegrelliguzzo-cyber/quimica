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

// Série "A história das moléculas": uma página de curiosidade por episódio do Reel do Instagram.
// src/content/moleculas/ep-NN.mdx sai em /moleculas/ep-NN/.
const moleculas = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/moleculas' }),
  schema: z.object({
    titulo: z.string(),
    numero: z.number(),
    resumo: z.string(),           // uma frase, aparece na lista da série
    gancho: z.string(),           // pergunta de abertura, sai no balão do mascote
    moleculas: z.array(z.string()), // nomes das moléculas do episódio
    reel: z.string().url().optional(), // link do Reel no Instagram
    leitura: z.number(),          // minutos de leitura
  }),
});

// Físico-Química (ensino superior): src/content/fisico-quimica/aula-NN.mdx sai em /fisico-quimica/aula-NN/.
// Os temas e as aulas planejadas ficam em src/data/fisico-quimica.ts.
const fisicoQuimica = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/fisico-quimica' }),
  schema: z.object({
    titulo: z.string(),
    numero: z.number(),
    tema: z.string(),             // id do tema em src/data/fisico-quimica.ts
    duracao: z.number(),          // minutos de estudo
    resumo: z.string(),
    gancho: z.string(),           // pergunta de abertura, sai no balão do mascote
    proxima: z.object({ pergunta: z.string(), tema: z.string() }).optional(),
  }),
});

export const collections = { aulas, moleculas, fisicoQuimica };
