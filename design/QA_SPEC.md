# Chico Migraña — Design Spec (Iteración 5: Pulido + QA)

Última iteración. No agrega features nuevas — audita lo construido en las 4
iteraciones previas (DESIGN_SPEC, CATALOG_SPEC, PLAYER_SPEC, POLISH_SPEC)
contra el código real y deja acciones concretas donde hay huecos. Todo lo
marcado **"Ya resuelto"** no requiere cambios; solo se documenta la
verificación para que quede constancia de que se revisó.

---

## 1. `404.astro`

**Ya resuelto** (no es el placeholder genérico de Astro): hereda
`BaseLayout` completo (fondo `--ink`, tipografía Anton/Archivo, favicon),
usa `text-shock` en Anton para el "404", y el copy ya está en tono de
personaje: *"Esta página no existe — ni siquiera con la peor jaqueca la vas
a encontrar."* El CTA ya es el botón primario ácido estándar del sitio
(`shadow-hard`, hover de presión).

**Falta / acción concreta:**

1. **No incluye `<Header />` ni `<Footer />`** — es la única vista del sitio
   sin el chrome de marca (logo, nav, disclaimer). Queda huérfana visualmente
   respecto al resto del sitio. Agregar ambos componentes envolviendo el
   `<main>` actual, igual que en `index.astro`.
2. **El CTA enlaza a la raíz (`import.meta.env.BASE_URL`), no al catálogo**:
   aterriza arriba del todo (Hero), no en `#capitulos`. El pedido original es
   "CTA de vuelta al catálogo" — cambiar el `href` a
   `` `${import.meta.env.BASE_URL}#capitulos` `` para que el botón cumpla
   literalmente lo que dice ("Volver al inicio" podría incluso renombrarse a
   "Volver a los capítulos" si se hace este cambio).
3. **Hereda el `description`/OG de la portada** (11 capítulos, MTV
   Latinoamérica...) sin sentido para una página de error. `BaseLayout` no
   tiene forma de marcar `noindex`. Agregar un prop `noindex?: boolean` a
   `BaseLayout` que renderice `<meta name="robots" content="noindex" />`, y
   pasarlo desde `404.astro` (`<BaseLayout title="404 — Chico Migraña"
   noindex>`).

---

## 2. SEO básico — sitemap y robots

- **`sitemap.xml`**: no existe, y **@astrojs/sitemap no vale la pena
  agregarlo**. El sitio tiene una sola ruta indexable real (`/`); `404.html`
  no debe indexarse (ver §1.3). Un sitemap de una sola URL no aporta nada
  que Google no infiera solo (no hay rutas huérfanas que descubrir, no hay
  paginación, no hay contenido dinámico). Agregar la integración solo sumaría
  una dependencia de build sin beneficio medible. **Recomendación: no
  implementar.**
- **`robots.txt`**: no existe (confirmado, no está en `public/` ni se genera
  en build). Es trivial y sí vale la pena tenerlo por completitud/higiene
  básica aunque el sitio sea pequeño. Crear `public/robots.txt`:
  ```
  User-agent: *
  Allow: /
  ```
  Sin línea `Sitemap:` (no hay sitemap, ver punto anterior). No es necesario
  bloquear nada — no hay rutas admin/privadas que excluir.

---

## 3. Accesibilidad — verificación cruzada CATALOG_SPEC §5 / PLAYER_SPEC §5

**Ya resuelto / consistente**, verificado punto por punto:
- `alt=""` del thumbnail (`EpisodeCard.astro`) coincide exactamente con lo
  pedido en CATALOG_SPEC §5 (decorativo, el `<h3>` hace de etiqueta vía
  `aria-labelledby`).
- El anillo de foco (`outline 3px solid cyan-tv`, offset 2–3px) es el mismo
  token en cards, botones del modal y `:focus-visible` global — no hay
  divergencia de valores entre specs.
- El requisito de CATALOG_SPEC §5 de "mover el foco real del DOM al iframe
  o heading asociado" al navegar por ancla (escenario sin JS) ya está
  cubierto de forma nativa: `EpisodePlayer.astro` tiene `tabindex="-1"` en
  el contenedor `#ep-{n}`, y el comportamiento estándar del navegador al
  saltar a un fragmento con `tabindex` es enfocarlo automáticamente — no
  hace falta JS adicional, y no hay conflicto con el modal (que solo
  intercepta el click cuando está operativo).
- Las 11 cards + el modal no generan una trampa de foco accidental en el
  sentido "normal": `getFocusable()` en `PlayerModal.astro` filtra por
  `offsetParent !== null`, así que los botones prev/next de escritorio
  (ocultos en móvil) y los de móvil (ocultos en escritorio) nunca contaminan
  el ciclo de Tab del breakpoint contrario.

**Inconsistencia real encontrada (matiz no declarado explícitamente):**
PLAYER_SPEC §5 promete que "el foco nunca debe escapar hacia el catálogo de
fondo" y trata el trap como garantizado vía un listener de `keydown` a nivel
de `document`. Pero ese listener no puede interceptar `Tab` cuando el foco
ya está *dentro* del documento del iframe cross-origin
(`youtube-nocookie.com`) — el evento ocurre en el browsing context del
iframe, no burbujea al `document` padre. PLAYER_SPEC §3 ya admite esta
limitación para las flechas (`ArrowLeft`/`ArrowRight`), pero §5 no hace la
misma salvedad para el focus trap del `Tab`, dando a entender una garantía
más fuerte de la que el navegador realmente puede ofrecer con un iframe de
terceros en medio. No es un bug del código (no hay forma de inyectar
listeners en un documento cross-origin) — es una limitación inherente a usar
un iframe embebido dentro de un modal con focus trap. **Acción: no es
código, es documentación** — dejar constancia en PLAYER_SPEC §5 (o aquí)
de que el trap es "best-effort fuera del iframe" y aceptar el riesgo
residual, en vez de prometer un trap absoluto.

---

## 4. Rendimiento — iframes `loading="lazy"` + `hidden`

**Ya resuelto**, comportamiento confirmado correcto, sin conflicto:

- Los 11 `EpisodePlayer` inline viven dentro de `#inline-players`, que
  aparece en el DOM *después* de todo el grid de cards — están muy por
  debajo del viewport inicial. `loading="lazy"` es lo correcto ahí:
  ningún iframe hace fetch a YouTube hasta acercarse al scroll (o nunca, si
  el usuario no llega tan abajo).
- Cuando `PlayerModal` confirma que está operativo, el propio JS agrega
  `hidden` a `#inline-players`. El atributo `hidden` nativo equivale a
  `display:none`, y un elemento sin caja de layout **no dispara jamás** la
  carga diferida (el navegador no tiene nada que "interseccionar" con el
  viewport) — así que, una vez oculto, esos 11 iframes quedan garantizados
  a no cargar nunca mientras el usuario reproduce todo vía el modal. Es
  exactamente el resultado deseado: cero embeds de YouTube duplicados
  cargando en paralelo al modal.
- Único riesgo teórico (no accionable): en la fracción de segundo entre el
  render inicial y que el script del modal corra, los iframes están
  visibles-pero-lejos-del-viewport con `loading="lazy"` — como están muy
  abajo en la página, la ventana de intersección lazy no se dispara en ese
  lapso. No requiere fix.

---

## 5. Meta / idioma / SEO de calidad

- `lang="es"` — **ya seteado** en `<html>` de `BaseLayout.astro`.
- `canonical` — **falta**. No existe ningún `<link rel="canonical">` en
  `BaseLayout.astro`. Agregar:
  ```html
  <link rel="canonical" href="https://pcornejov.github.io/chico-migrana/" />
  ```
  (mismo valor que ya se usa como default de `og:url` — reutilizar esa
  constante en vez de escribirla dos veces).
- `description` vs `ogDescription` — **no es una inconsistencia real**, es
  un registro deliberadamente distinto (confirmado contra POLISH_SPEC §4):
  `description` es plano/informativo para snippets de buscador ("Sitio fan
  no oficial dedicado a..."), `ogDescription` está en tono de personaje
  ("La vida es un dolor de cabeza constante...") para previews sociales.
  Hay una superposición leve de frase ("serie/dibujo animado de culto de MTV
  Latinoamérica") entre ambas, pero es aceptable — no vale la pena unificar,
  cumplen audiencias distintas. Sin acción.

---

## 6. Contraste / legibilidad — magenta en texto pequeño

**Ya resuelto.** Se revisaron todos los usos de `text-shock` /
`var(--color-shock)` como color de **texto** en el proyecto:

| Archivo | Uso | Tamaño | ¿Cumple regla (≥18px o bold ≥24px)? |
|---|---|---|---|
| `Header.astro` | logo | `text-lg`/`text-xl` (18–20px), Anton | Sí |
| `Footer.astro` | logo | `text-2xl` (24px), Anton | Sí |
| `Hero.astro` | capa glitch del `<h1>` | `clamp(3.5rem,10vw,8rem)` | Sí |
| `index.astro` | `<h2>Capítulos</h2>` | `clamp(2.5rem,6vw,4.5rem)` | Sí |
| `404.astro` | `<h1>404</h1>` | `clamp(3rem,12vw,7rem)` | Sí |
| `PlayerModal.astro` | `--color-shock` | solo como **fondo** (hover del botón cerrar), nunca como texto | N/A |

No se encontró ningún texto pequeño (`text-xs`/`text-sm`/body) en magenta.
Sin acción.

---

## 7. Pase de contenido final

**Ya resuelto** — no hay lorem ipsum ni placeholders. Tono coherente y
sarcástico/punk en todas las piezas revisadas: Hero ("La vida es un dolor de
cabeza constante..."), "Sobre la serie" ("nihilismo de bolsillo",
"rescatados de una señal de cable que ya ni existe"), footer (disclaimer
legal correcto: Greg Fiering / MTV Latinoamérica / sin fines de lucro),
`description`/`ogDescription` de `BaseLayout`.

**Observación menor, no accionable en esta iteración:** los títulos de
episodio en `episodes.ts` son genéricos (`"Chico Migraña Cap. N"` para los
11), sin sinopsis ni título real por capítulo. El propio archivo lo señala
como diferido a una iteración futura de contenido, y ninguna spec previa
prometió metadata adicional por episodio — se deja como nota, no como gap
de esta iteración de QA.

---

## 8. Cross-browser / robustez

Búsqueda exhaustiva de features CSS/JS modernas en `src/`: el único uso
"moderno" real es `height: 100dvh` en `PlayerModal.astro`, acotado
correctamente al modal en móvil (`<640px`) tal como pide PLAYER_SPEC §8. No
se usa en el Hero (decisión explícita de POLISH_SPEC §5 de no migrar a
`dvh` ahí). `dvh` tiene soporte baseline en todos los navegadores evergreen
desde 2023 (Chrome 108+, Safari 15.4+, Firefox 101+) — para la audiencia
esperada (nostálgicos de MTV 90s en navegadores modernos, no un sitio
corporativo con requisito de soporte legacy) no justifica fallback.

No se encontró ningún uso de `:has()`, `backdrop-filter`, container
queries, ni otra feature de adopción reciente/parcial. `aspect-ratio`
(`aspect-video`) y CSS Grid, ambos con soporte universal en navegadores
evergreen. **Conclusión: no se necesita ningún fallback — no over-engineer.**

---

## Resumen de acciones para el agente de código

1. `404.astro`: agregar `<Header />`/`<Footer />`; cambiar el CTA a
   `#capitulos`; agregar prop `noindex` a `BaseLayout` y usarlo en 404.
2. Crear `public/robots.txt` (`User-agent: * / Allow: /`). No agregar
   `@astrojs/sitemap` (recomendación: omitir, sin valor real en 1 sola ruta).
3. `BaseLayout.astro`: agregar `<link rel="canonical">` reutilizando el
   valor ya usado como `og:url`.
4. Documentar (no corregir en código) la limitación conocida del focus trap
   del modal frente al iframe cross-origin (§3 de este documento).
5. Todo lo demás (contraste, rendimiento de iframes, idioma, tono de
   contenido, robustez cross-browser) ya está resuelto — sin cambios.
