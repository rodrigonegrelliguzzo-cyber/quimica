import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Cada aula é um arquivo .mdx em src/content/aulas/<serie>/<unidade>/aula-NN.mdx
const aulas = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/aulas' }),
  schema: z.object({
    titulo: z.string(),
    numero: z.number(),
    serie: z.string(),            // "1-serie"
    unidade: z.number(),
    habilidade: z.string(),       // código do Currículo SEDU-ES
    duracao: z.number(),          // minutos
    resumo: z.string(),           // uma frase, aparece no mapa do curso
    gancho: z.string(),           // pergunta de abertura
    proxima: z.object({ pergunta: z.string(), tema: z.string() }).optional(),
  }),
});

export const collections = { aulas };
