// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// O caminho do site segue o nome do repositório. No GitHub Actions, GITHUB_REPOSITORY vale
// "dono/repositorio"; se o repositório for renomeado, o próximo deploy já sai no endereço novo.
// Ao trocar por domínio próprio, mude `site` e apague `base`.
const repositorio = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'quimica';

export default defineConfig({
  site: 'https://rodrigonegrelliguzzo-cyber.github.io',
  base: `/${repositorio}`,
  integrations: [mdx()],
});
