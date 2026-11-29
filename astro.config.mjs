// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// O endereço público do site. Ao trocar por domínio próprio, mude `site` e apague `base`.
export default defineConfig({
  site: 'https://rodrigonegrelliguzzo-cyber.github.io',
  base: '/quimica',
  integrations: [mdx()],
});
