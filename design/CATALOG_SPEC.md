# Chico Migraña — Design Spec (Iteración 2: Catálogo de Capítulos)

Complementa **DESIGN_SPEC.md** (fundación: paleta, tipografías, sombras duras,
texturas). No redefine tokens ni efectos base — solo los aplica a la vista de
catálogo. Todo valor de color/sombra/tipografía referenciado aquí ya existe en
la spec base (§2–§6).

Alcance de esta iteración: **grid de tarjetas navegable**. El click en una card
NO abre un modal todavía (eso es Iteración 3) — por ahora debe hacer scroll +
foco hacia el `<iframe>` del capítulo correspondiente (o revelarlo si está
colapsado). El estado visual de esa interacción se limita a: foco visible +
opcional highlight temporal del embed destino (ver §5).

---

## 1. Layout del grid

Contenedor: mismo `mx-auto max-w-6xl px-6` que ya usa la sección `#capitulos`.

| Breakpoint | Columnas | Gap |
|---|---|---|
| `< 640px` (móvil) | 1 | `1.5rem` (`gap-6`) |
| `≥ 640px` (`sm`, tablet) | 2 | `2rem` (`gap-8`) |
| `≥ 1024px` (`lg`, desktop) | 3 | `2rem` (`gap-8`) |
| `≥ 1280px` (`xl`, desktop grande) | 4 | `2rem` (`gap-8`) |

- `grid-template-columns: repeat(N, minmax(0,1fr))` — evitar `minmax(280px,1fr)` con `auto-fill` porque rompe el orden numérico deseado en filas irregulares; con columnas fijas por breakpoint el orden de lectura (1→11) queda predecible fila por fila.
- **Orden**: siempre ascendente por `episode.n` (ya es el orden natural del array `episodes`). No reordenar por popularidad/fecha en esta iteración.
- El último row incompleto (11 capítulos → sobra 1 en grid de 3 o 4) se alinea a la izquierda por comportamiento normal de CSS grid; no forzar centrado, es parte del look "estante desordenado de fanzine".
- Mantener la rotación alterna leve por índice ya definida en `EpisodeCard.astro` (`nth-child`/`n % 3`) — no eliminarla, es parte de la identidad visual del catálogo.

---

## 2. EpisodeCard — estado "catálogo"

Estructura visual de arriba hacia abajo:

### 2.1 Thumbnail
- `aspect-video` (16:9), `object-fit: cover`, fuente `hqdefault` de YouTube (`episode.thumb`, ya resuelto en `episodes.ts`).
- Contenedor con `overflow: hidden`, fondo `--ink` de respaldo (evita flash blanco mientras carga).
- **Overlay halftone**: capa `::after` sobre el thumbnail, `mix-blend-mode: multiply`, usando la utilidad `.halftone` de la spec base (§6) con `color` en `--ink` (no `--acid`) a opacidad baja (`rgba(10,10,11,0.35)` aprox) — el objetivo es ensuciar la imagen para que combine con el resto del fanzine, no teñirla de color. `background-size` puede subir a `8px 8px` para que se note más sobre una foto real que sobre un fondo plano.
- **Botón play circular**: centrado en el thumbnail (`absolute inset-0 m-auto` o flex-center), círculo `~64px` (móvil) / `~72px` (desktop), fondo `--shock-pink`, borde `2px solid --bone`, ícono triángulo `--bone` centrado, `shadow-hard-sm`.
  - Hover/focus de la card → el botón crece a `~1.15×` (`scale-[1.15]`) y activa la animación `jitter` (rotación ±0.6deg ya definida en tokens Tailwind, `animate-jitter`) — transición corta `150ms ease-out` antes de entrar en el loop de jitter.
  - El botón es puramente decorativo/no focoable por separado; el foco recae en la `<article>`/`<a>` completa (ver §5).

### 2.2 Sticker de número de episodio
- Bloque rotado en esquina superior-izquierda, superpuesto sobre el borde de la card (ya definido en base: `-left-2 -top-3`, rotación `-4deg`).
- Fondo `--acid`, texto `--ink`, fuente **Anton**, tamaño `1.125rem`–`1.25rem` (`text-lg`/`text-xl`), padding `0.25rem 0.5rem`.
- Formato de contenido: `#{n}` con `n` sin padding de ceros (`#1`, `#11`) para mantener el look de recorte de fanzine, no de UI numerada.
- Se mantiene por encima del thumbnail (`z-10`), nunca lo tapa el overlay halftone.

### 2.3 Título
- Debajo del thumbnail, **Archivo 800**, UPPERCASE, `text-bone`, `text-xl` (`1.25rem`), `tracking-[-0.01em]`, `line-height` ajustado (`leading-tight`) para 2 líneas máx.
- `line-clamp: 2` con `text-overflow: ellipsis` para evitar que títulos largos rompan la altura uniforme de las cards en la misma fila.
- Padding vertical entre thumbnail y título: `mt-3` (ya usado en el componente actual).

### 2.4 Hover de la card completa
Reutilizar tal cual el comportamiento ya descrito en DESIGN_SPEC §5 (EpisodeCard): `translate(3px,3px)` + sombra `hard-*` reducida a `hard-sm` + borde pasa a `--acid`. No se define un hover nuevo — esta iteración solo añade el comportamiento del botón play (§2.1) como capa adicional sobre ese mismo hover.

---

## 3. Sección "Sobre la serie"

Bloque corto de contexto, ubicado **arriba del grid**, entre el `<h2>Capítulos</h2>` existente y el grid (reemplaza/extiende el párrafo actual de una línea).

- **Kicker** encima del texto: `Archivo 700`, `0.75rem`, `tracking-[0.12em]` UPPERCASE, color `--cyan-tv` — texto: `"SOBRE LA SERIE"`.
- Cuerpo: 2–3 frases máx, `Archivo 400`, `text-bone-dim`, `max-w-2xl` (ancho de lectura contenido, alineado a la izquierda, sin centrar — consistente con el resto del sitio que nunca centra bloques de texto largo).
- Contenido sugerido (ajustar redacción libre, mantener tono sarcástico del sitio): mención a que *Migraine Boy* es creación de **Greg Fiering**, tira cómic underground de los 90 adaptada a animación para **MTV Latinoamérica**, tono de humor negro/nihilista, "11 capítulos rescatados de la señal de cable".
- No lleva card/borde propio — es texto libre sobre el fondo de la sección, igual que el párrafo que reemplaza. Opcionalmente puede llevar un separador `border-t-2 border-dashed border-ink-3` debajo antes del grid, para marcar el quiebre "editorial → catálogo".
- No dupliques el disclaimer legal del footer (Greg Fiering / MTV / no oficial) palabra por palabra; este blurb es tono editorial/fan, el footer es el legal.

---

## 4. Estado de fallback del thumbnail (carga fallida)

Cuando `hqdefault.jpg` no resuelve (404/onerror) o mientras carga:

- **Loading**: fondo `--ink-2` sólido en el contenedor del thumbnail (evita layout shift, mismo `aspect-video`), sin skeleton animado (mantener consistencia con la estética estática/glitch en vez de shimmer genérico de UI moderna). Opcional: aplicar `.halftone` solo (sin imagen) a opacidad muy baja para que no se vea vacío.
- **Error/fallback**: si la imagen falla (`onerror` o comprobación en build), reemplazar por un bloque `--ink-2` con:
  - El sticker de número (§2.2) se mantiene igual, sigue siendo la referencia visual principal.
  - Centrado en el área del thumbnail: ícono de "señal perdida" simple — puede ser el mismo triángulo de play sobre fondo `--ink-2` con `.halftone` a color `--shock-pink` opacidad baja, o directamente el patrón de `scanlines` (§6 base) estático (sin animación) cubriendo el área, para leerse como "señal no disponible" en vez de imagen rota.
  - El botón play circular (§2.1) se mantiene visible encima igual — el catálogo debe seguir pareciendo clickeable aunque no haya imagen.
- En ningún caso mostrar el ícono roto nativo del navegador (`alt` sin imagen) — usar `onerror` para togglear una clase de fallback o envolver en `<picture>`/JS mínimo mostrando el bloque de arriba.

---

## 5. Accesibilidad

- **Foco visible en cards**: la card entera es el elemento interactivo (envolver en `<a href="#ep-{n}">` o `<button>` según implementación del scroll). Al recibir foco de teclado: `outline: 3px solid var(--cyan-tv)`, `outline-offset: 3px` (mismo valor que botones en spec base §5, reutilizado aquí para toda la card en vez de solo el botón interno).
- El foco NO debe caer también en el botón play decorativo (evitar doble parada de tab) — si el play es un `<span>`/`div` decorativo con `aria-hidden="true"`, no lleva `tabindex`.
- **Título siempre legible sin importar el estado del thumbnail**: el título vive fuera del contenedor de imagen (no superpuesto encima como overlay), así que su legibilidad (`--bone` sobre `--ink-2`, ya AAA) nunca depende de si la imagen cargó. No poner el título como texto superpuesto sobre la foto.
- `alt` del thumbnail: `""` (decorativo) ya que el título visible cumple la misma función textual — evita redundancia de lectura en lectores de pantalla; el `<h3>` del título es la etiqueta accesible de la card (usar `aria-labelledby` si la card completa es un solo elemento focoable).
- Mantener `prefers-reduced-motion` ya definido en base: el jitter/scale del botón play y cualquier highlight de scroll-a-embed deben desactivarse (transición instantánea) bajo `reduce`.
- Scroll al embed destino: usar `scroll-behavior: smooth` solo si NO hay `prefers-reduced-motion: reduce`; si lo hay, salto instantáneo. Al llegar, mover el foco real del DOM al `<iframe>` o a un heading asociado (no solo scroll visual) para que lectores de pantalla y navegación por teclado lo perciban como navegación real, no solo un desplazamiento visual.

---

## Resumen rápido para el agente de código
- Grid: 1 col móvil / 2 `sm` / 3 `lg` / 4 `xl`, gap `1.5rem`→`2rem`, orden fijo por `n`.
- Card: thumbnail 16:9 + halftone `mix-blend-mode:multiply` (tinte `--ink`, no color) + botón play circular `--shock-pink`/borde `--bone` que en hover/focus hace `scale-[1.15]` + `animate-jitter`.
- Sticker `#n` (Anton, `--acid`/`--ink`, rotado `-4deg`) sin cambios respecto a la base.
- Título Archivo 800 UPPERCASE fuera de la imagen, `line-clamp-2`, siempre legible.
- Hover de card = el ya definido en DESIGN_SPEC §5 (translate + sombra reducida + borde acid); no crear uno nuevo.
- Nueva sección "Sobre la serie": kicker cian + 2-3 frases `bone-dim`, alineado izquierda, arriba del grid.
- Fallback de thumbnail: bloque `--ink-2` (+ opcional scanlines estáticas), nunca ícono roto nativo, sticker y botón play se mantienen visibles.
- Foco de card completa: `outline: 3px solid var(--cyan-tv)`, `outline-offset: 3px`; botón play interno no focoable.
