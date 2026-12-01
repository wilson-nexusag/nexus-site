import { defineConfig } from 'astro/config';

// Site 100% estático (regra do projeto): nada de adapter nem SSR.
export default defineConfig({
  output: 'static',
  site: 'https://nexusag.com.br', // [preencher] domínio final
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
