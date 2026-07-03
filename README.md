# Chico Migraña — sitio no oficial

Sitio fan (no oficial) dedicado a **Chico Migraña** (*Migraine Boy*), la serie
animada de culto emitida por **MTV Latinoamérica** en los 90, creación de
**Greg Fiering**. Este proyecto no tiene fines de lucro ni afiliación con
MTV, Paramount, ni con los titulares de los derechos del personaje.

## Stack

- [Astro](https://astro.build/) (static output) + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`)
- [Fontsource](https://fontsource.org/) — Anton + Archivo Variable, self-hosted
  (sin llamadas a Google Fonts)
- Despliegue estático a GitHub Pages vía GitHub Actions (`withastro/action`)

Ver la guía de diseño completa en [`design/DESIGN_SPEC.md`](./design/DESIGN_SPEC.md).

## Desarrollo local

```bash
npm install
npm run dev       # http://localhost:4321/chico-migrana/
npm run build     # genera ./dist
npm run preview   # sirve ./dist localmente
```

## Estructura

```
src/
  data/episodes.ts        # catálogo de capítulos (id de YouTube, título, thumb)
  layouts/BaseLayout.astro
  components/Hero.astro
  components/EpisodeCard.astro
  pages/index.astro
  pages/404.astro
  styles/global.css       # tokens de diseño (Tailwind v4 @theme)
```

## Despliegue

El workflow `.github/workflows/deploy.yml` construye y publica el sitio en
GitHub Pages en cada push a `main`. Recuerda habilitar GitHub Pages con la
fuente **GitHub Actions** en la configuración del repositorio.

## Créditos

- Personaje y serie original: **Greg Fiering** / MTV Latinoamérica.
- Capítulos embebidos desde YouTube (modo `youtube-nocookie.com`).
- Este es un proyecto de fans, sin fines comerciales.
