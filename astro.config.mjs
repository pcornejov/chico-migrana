// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://pcornejov.github.io',
  base: '/chico-migrana/',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
