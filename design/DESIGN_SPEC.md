# Chico Migraña — Design Spec (Iteración 1: Fundación)

Estética: **Punk MTV 90s**. Documento accionable para implementar en **Astro + Tailwind CSS**, sitio estático en **GitHub Pages**, sin llamadas externas (CSP estricta, todo self-hosted / inline).

---

## 1. Concepto / Mood

Fanzine punk fotocopiado que cobró vida en la tele a las 2am. Negro sucio, neón que grita, tipografía condensada tipo recorte de revista, halftone de cómic underground y glitches de señal de cable mal sintonizada. Todo transmite el chiste central del personaje: la vida es un dolor de cabeza constante y hay que reírse de eso.

Palabras clave: crudo, sarcástico, saturado, roto, con jaqueca.

---

## 2. Paleta de Color (tokens + HEX)

Definir como CSS custom properties en `:root` y espejar en Tailwind. Base oscura obligatoria.

| Token | HEX | Uso |
|---|---|---|
| `--ink` | `#0A0A0B` | Fondo principal (negro sucio, no puro) |
| `--ink-2` | `#141416` | Fondo de superficies / cards |
| `--ink-3` | `#1F1F23` | Bordes sutiles, líneas divisorias |
| `--bone` | `#F4F1E9` | Texto principal (blanco hueso, no puro) |
| `--bone-dim` | `#B8B4A8` | Texto secundario / metadatos |
| `--acid` | `#C6FF00` | Acento primario neón (verde ácido) — CTAs, links |
| `--shock-pink` | `#FF2D95` | Acento secundario (magenta shock) — títulos, glitch |
| `--cyan-tv` | `#00E5FF` | Acento terciario (cian señal) — detalles, foco |
| `--bruise` | `#7A2BFF` | Violeta moretón — sombras de color, gradientes |
| `--warn` | `#FF5C00` | Naranja alerta (estado destacado / "NUEVO") |

### Estados

| Token | HEX | Uso |
|---|---|---|
| `--acid-hover` | `#DBFF4D` | Hover sobre acento ácido |
| `--pink-hover` | `#FF5CB0` | Hover sobre magenta |
| `--focus-ring` | `#00E5FF` | Anillo de foco (cian, `outline: 3px`) |
| `--link` | `#C6FF00` | Enlaces en cuerpo |
| `--link-hover` | `#FFFFFF` | Enlace hover (blanco puro + subrayado grueso) |

### Contraste (WCAG AA verificado sobre `--ink #0A0A0B`)

- `--bone #F4F1E9` sobre `--ink`: ~18.5:1 — AAA texto normal.
- `--bone-dim #B8B4A8` sobre `--ink`: ~9.7:1 — AAA.
- `--acid #C6FF00` sobre `--ink`: ~16:1 — AAA (excelente para links y texto grande).
- `--cyan-tv #00E5FF` sobre `--ink`: ~11:1 — AAA.
- `--shock-pink #FF2D95` sobre `--ink`: ~5.6:1 — AA texto normal, AAA texto grande. **Regla: usar magenta solo en display/≥24px o bold ≥18px.**
- Texto sobre acentos: usar SIEMPRE `--ink` como texto sobre fondos `--acid`/`--cyan-tv`/`--shock-pink` (nunca texto claro sobre neón). `--ink` sobre `--acid`: ~16:1 AAA.

---

## 3. Tipografías (Google Fonts, self-hosted vía @fontsource)

Dos familias. Todo self-hosted como paquetes npm de Fontsource → los `.woff2` quedan en el bundle, cero requests a Google, compatible con CSP estricta y GitHub Pages.

### Display / Titulares — **Anton**
Condensada, pesada, gritona. Perfecta para recortes de fanzine. Un solo weight (400 pero visualmente black).

### Cuerpo / UI — **Archivo**
Grotesca robusta, muy legible, con muchos weights y buena versión condensada opcional. Aguanta el look industrial sin sacrificar lectura.

### Instalación

```bash
npm i @fontsource/anton @fontsource-variable/archivo
```

Importar una sola vez en el layout raíz (Astro: en el frontmatter del `Layout.astro` o en `src/styles/global.css`):

```js
// global.css o Layout
import '@fontsource/anton/400.css';
import '@fontsource-variable/archivo'; // variable: 100–900
```

> Fontsource sirve `font-display: swap` por defecto. Los assets se copian al build de Astro; no hay fetch externo.

### Escala tipográfica

Base 16px. Ratio ~1.333 (cuarta perfecta) para display, escala UI más contenida.

| Rol | Font | Size (clamp fluido) | Weight | Tracking / Transform |
|---|---|---|---|---|
| Display XL (Hero) | Anton | `clamp(3.5rem, 10vw, 8rem)` | 400 | `-0.01em`, UPPERCASE, `line-height:0.9` |
| H1 sección | Anton | `clamp(2.5rem, 6vw, 4.5rem)` | 400 | UPPERCASE, `lh:0.95` |
| H2 | Anton | `clamp(1.75rem, 4vw, 2.75rem)` | 400 | UPPERCASE |
| H3 / título card | Archivo | `1.25rem` | 800 | `-0.01em`, UPPERCASE opcional |
| Body | Archivo | `1rem` (`1.0625rem` en artículos) | 400 | `line-height:1.6` |
| Body small / meta | Archivo | `0.8125rem` | 600 | `0.04em`, UPPERCASE para etiquetas |
| Botón / nav | Archivo | `0.9375rem` | 700 | `0.06em`, UPPERCASE |
| Kicker / eyebrow | Archivo | `0.75rem` | 700 | `0.12em`, UPPERCASE |

---

## 4. Config de Tailwind (`theme.extend` — pegar directo)

Para Tailwind v3 (`tailwind.config.mjs`). Si el proyecto usa v4, trasladar a `@theme` en CSS; los valores son idénticos.

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],
  theme: {
    extend: {
      colors: {
        ink:      { DEFAULT: '#0A0A0B', 2: '#141416', 3: '#1F1F23' },
        bone:     { DEFAULT: '#F4F1E9', dim: '#B8B4A8' },
        acid:     { DEFAULT: '#C6FF00', hover: '#DBFF4D' },
        shock:    { DEFAULT: '#FF2D95', hover: '#FF5CB0' }, // shock-pink
        cyan:     { tv: '#00E5FF' },
        bruise:   '#7A2BFF',
        warn:     '#FF5C00',
      },
      fontFamily: {
        display: ['Anton', 'Impact', 'Arial Narrow', 'sans-serif'],
        body:    ['"Archivo Variable"', 'Archivo', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        // sombras duras estilo cómic (sin blur)
        'hard':     '6px 6px 0 0 #0A0A0B',
        'hard-acid':'6px 6px 0 0 #C6FF00',
        'hard-pink':'6px 6px 0 0 #FF2D95',
        'hard-sm':  '3px 3px 0 0 #0A0A0B',
      },
      keyframes: {
        glitch: {
          '0%,100%':   { transform: 'translate(0)', clipPath: 'inset(0 0 0 0)' },
          '20%':       { transform: 'translate(-2px, 1px)',  clipPath: 'inset(20% 0 40% 0)' },
          '40%':       { transform: 'translate(2px, -1px)',  clipPath: 'inset(60% 0 10% 0)' },
          '60%':       { transform: 'translate(-1px, 2px)',  clipPath: 'inset(10% 0 70% 0)' },
          '80%':       { transform: 'translate(1px, -2px)',  clipPath: 'inset(45% 0 35% 0)' },
        },
        flicker: {
          '0%,19%,21%,23%,25%,54%,56%,100%': { opacity: '1' },
          '20%,24%,55%': { opacity: '0.35' },
        },
        scan: { // scanline que baja lento
          '0%':   { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 100vh' },
        },
        jitter: { // vibración sutil hover
          '0%,100%': { transform: 'rotate(-0.6deg)' },
          '50%':     { transform: 'rotate(0.6deg)' },
        },
      },
      animation: {
        glitch:  'glitch 0.9s steps(2, jump-none) infinite',
        flicker: 'flicker 3.5s linear infinite',
        scan:    'scan 8s linear infinite',
        jitter:  'jitter 0.25s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
```

> Respetar `prefers-reduced-motion`: envolver `glitch`/`flicker`/`scan` en `@media (prefers-reduced-motion: no-preference)` o pausar animaciones con una utilidad global. Añadir en `global.css`:
> ```css
> @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; } }
> ```

---

## 5. Estilo de Componentes (descripción visual)

Principios transversales: bordes gruesos (`2–3px solid --bone` o `--ink`), esquinas rectas (nada de `rounded`), sombras duras sin blur, ligeras rotaciones (`-1deg`/`1.5deg`) para el look "pegado a mano", hover que desplaza el elemento contra su sombra (efecto "se presiona").

### Header (sticky)
- Barra fija arriba, fondo `--ink` con borde inferior `3px solid --acid`.
- Logo "CHICO MIGRAÑA" en Anton, magenta, ligeramente rotado (`-2deg`), con animación `flicker` sutil al cargar.
- Nav a la derecha: links en Archivo 700 UPPERCASE, `--bone`; hover → texto `--acid` + subrayado grueso `3px`.
- En scroll puede añadir textura scanline muy tenue de fondo.

### Hero
- Full-viewport (o ~80vh), fondo `--ink` con overlay de halftone (ver §6) + scanlines animadas.
- Titular gigante Anton UPPERCASE, texto `--bone` con capa duplicada desplazada en `--shock-pink` y `--cyan-tv` para efecto glitch cromático (dos pseudo-elementos, animación `glitch`).
- Subtítulo/kicker en cian, UPPERCASE tracking amplio.
- CTA principal (botón play "VER CAPÍTULOS") ácido.
- Elemento gráfico: bloque de color magenta rotado detrás del texto como "sticker" de fanzine.

### EpisodeCard
- Contenedor `--ink-2`, borde `3px solid --bone`, sombra `shadow-hard-acid` (o alternando pink/acid por índice para ritmo visual).
- Thumbnail de YouTube arriba, con overlay halftone en `mix-blend-mode: multiply` y un botón play circular flotante centrado (magenta, borde bone) que en hover crece + `jitter`.
- Etiqueta de número de episodio como sticker esquinado: bloque `--acid` con texto `--ink` Anton, rotado `-4deg`, superpuesto sobre el borde superior-izquierdo.
- Título en Archivo 800 UPPERCASE `--bone`; meta (duración/temporada) en `--bone-dim` small.
- Hover de la card: se desplaza `translate(3px,3px)` reduciendo la sombra a `3px` (efecto presión) + borde cambia a `--acid`.
- Grid responsivo: `minmax(280px, 1fr)`, gap generoso, algunas cards con rotación alterna mínima (`nth-child` `±1deg`).

### Botón / Play
- **Primario**: fondo `--acid`, texto `--ink` Anton/Archivo-800 UPPERCASE, borde `2px solid --ink`, `shadow-hard`. Hover → `--acid-hover` + se hunde contra la sombra. Focus → `outline: 3px solid --cyan-tv` con `outline-offset: 2px`.
- **Secundario (ghost)**: transparente, borde `2px solid --bone`, texto `--bone`; hover → fondo `--shock-pink`, texto `--ink`.
- **Play icon**: triángulo (SVG inline o border-trick), círculo magenta; estado activo con anillo cian.

### Footer
- Fondo `--ink`, borde superior `3px dashed --ink-3`.
- Texto pequeño `--bone-dim`: crédito a Greg Fiering / MTV Latinoamérica 90s, aviso "sitio fan no oficial".
- Repetición del logo pequeño con `flicker`.
- Franja de "marquee" opcional (CSS `@keyframes` de translate) con frases del personaje en Anton, magenta/acid alternado.
- Links sociales/GitHub como stickers cuadrados con `shadow-hard-sm`.

---

## 6. Texturas / Efectos (CSS puro, sin assets externos, CSP-safe)

Todo con `data:image/svg+xml` inline, gradientes CSS y pseudo-elementos. Ningún `.png` ni request externo.

### Halftone (puntos de cómic)
`radial-gradient` en tile pequeño. Utilidad reutilizable:
```css
.halftone {
  background-image: radial-gradient(currentColor 1.2px, transparent 1.3px);
  background-size: 6px 6px;
  color: rgba(198,255,0,0.12); /* tinta ácida tenue; cambiar currentColor por acento */
}
```
Para halftone sobre thumbnails usar como capa `::after` con `mix-blend-mode: multiply` y `opacity` baja.

### Grain / ruido (grunge fotocopia)
SVG `feTurbulence` como `data-uri` de fondo fijo, `opacity` ~0.06, `pointer-events:none`, capa global `position:fixed inset-0`:
```css
.grain::before {
  content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 60; opacity: 0.06;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
```

### Scanlines (señal de TV)
Gradiente repetido, animable con `animation: scan`:
```css
.scanlines {
  background-image: repeating-linear-gradient(
    to bottom, rgba(0,0,0,0) 0 2px, rgba(0,0,0,0.35) 2px 4px);
}
```

### Glitch cromático (títulos)
Duplicar el texto con `::before`/`::after` usando `content: attr(data-text)`, desplazar cada capa y teñir en `--shock-pink` (izq) y `--cyan-tv` (der) con `mix-blend-mode: screen` + `clip-path` animado (keyframe `glitch`). Solo en titulares clave para no saturar.

### Bordes rasgados / sticker
Rotaciones leves + `clip-path: polygon(...)` irregular para dar el look de recorte de papel en badges y el logo.

> Nota CSP: los `data:` URIs en `background-image` requieren `img-src 'self' data:` (y `style-src` inline si se usan estilos inline). Documentar en la meta CSP del layout.

---

## 7. Favicon

**Concepto**: cabeza estilizada del personaje reducida a un rayo/relámpago de migraña sobre fondo negro — pero para máxima simplicidad y cero-assets, un emoji o SVG inline.

- **Opción rápida (emoji SVG inline, sin archivo):**
  ```html
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%230A0A0B'/%3E%3Ctext y='.9em' font-size='84' x='8'%3E%F0%9F%92%A2%3C/text%3E%3C/svg%3E" />
  ```
  (💢 = símbolo manga de enfado/dolor de cabeza, muy on-brand.)
- **Opción marca (SVG inline propio):** cuadrado negro `--ink`, un rayo/relámpago `--acid` en zig-zag centrado (dolor de cabeza) atravesado por una franja `--shock-pink`. Guardar como `public/favicon.svg`, referenciar `rel="icon" type="image/svg+xml"`.
- Emoji del sitio/tab sugerido: **💢** (respaldo 🤕 o ⚡).

---

## Resumen de tokens rápidos para el agente de código
- Fondo: `#0A0A0B`. Texto: `#F4F1E9`.
- Acentos: ácido `#C6FF00`, magenta `#FF2D95`, cian `#00E5FF`.
- Display: **Anton**. Body: **Archivo** (Fontsource, self-hosted).
- Sin `border-radius`, sombras duras `6px 6px 0`, hover "presión", rotaciones leves.
- Efectos vía SVG `data:` inline (halftone, grain, scanlines, glitch) — cero requests externos.
- Respetar `prefers-reduced-motion` y contraste AA (magenta solo en texto grande/bold).
