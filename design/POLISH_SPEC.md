# Chico Migraña — Design Spec (Iteración 4: Identidad visual completa)

Complementa **DESIGN_SPEC.md** (fundación), **CATALOG_SPEC.md** (grid) y
**PLAYER_SPEC.md** (modal). No redefine tokens, tipografías, sombras ni
efectos base — solo los aplica a: header sticky nuevo, footer propio, remate
del Hero, meta tags de compartir y un pase de responsive. Todo color/sombra/
animación referenciado aquí ya existe en DESIGN_SPEC §2–§6.

Estado de partida (código actual): no existe header; el footer vive inline en
`index.astro`; el Hero tiene sticker de fondo, glitch cromático de título y
`scanlines`+`animate-scan` en la sección — falta el overlay halftone; no hay
meta tags OG/Twitter; site base es `/chico-migrana/` (GitHub Pages, Astro
`base` config) — cualquier ejemplo de URL de imagen/asset debe respetar ese
prefijo.

---

## 1. Header sticky

**Por qué ahora un header y no antes**: hasta esta iteración el Hero hacía de
"portada" única; con header sticky agregamos persistencia de marca al hacer
scroll por el catálogo/reproductor, sin duplicar el CTA del Hero (que sigue
siendo la puerta de entrada principal, más grande y con más contexto).

### Estructura
- Elemento `<header>` fuera de `Hero.astro`, primer hijo de `<body>` (antes de
  `<Hero />`), `position: sticky; top: 0; z-index: 50` (por debajo del grain
  global `z-60` y del modal `z-70`, por encima del contenido normal de la
  página).
- Fondo `--ink` sólido (no transparente — debe tapar el contenido que pasa
  detrás al hacer scroll), borde inferior `3px solid var(--color-acid)`.
- Altura fija: `~64px` (`h-16`) desktop, `~56px` (`h-14`) móvil. Padding
  horizontal `px-6` (mismo contenedor lógico que el resto del sitio, pero el
  header en sí va full-width con el contenido interno en `mx-auto max-w-6xl
  flex items-center justify-between h-full`).

### Logo (izquierda)
- Texto `CHICO MIGRAÑA` en **Anton**, color `--shock-pink`, tamaño
  `1.125rem`–`1.375rem` (`text-lg`/`text-xl`) — deliberadamente compacto
  frente al Hero (`clamp(3.5rem,10vw,8rem)`), es la versión "logo de canal"
  no el titular.
- Rotación `-2deg` fija (no hover), consistente con DESIGN_SPEC §5.
- Animación `flicker` (`animate-flicker`) solo en el montaje inicial de la
  página, no en loop infinito mientras se hace scroll: usar la misma clase
  `animate-flicker` pero acotada — la más simple es dejarla corriendo tal
  cual (`animate-flicker` ya es sutil, 3.5s, con largos tramos en opacidad
  1) porque interrumpirla tras N segundos requiere JS extra que no aporta al
  efecto. Aceptar el loop continuo, igual que el logo del footer.
- El logo del header **no es un link a `/`** con fines de "home" (es una
  landing de una sola página) — puede ser `<a href="#top">` o simplemente
  `<p>`/`<span>` no interactivo. Recomendado: `<a href="/chico-migrana/">`
  (o `href="#"` con scroll a top) para que el logo sea clickeable de forma
  predecible en un sitio de una página, pero es opcional — no bloquea nada
  si el agente de código lo deja como texto estático.

### Nav (derecha)
- Un solo link ancla: `href="#capitulos"`, texto **"VER CAPÍTULOS"**.
  - Font Archivo 700, `0.8125rem`–`0.9375rem` (`text-sm`/`text-base`),
    `tracking-[0.06em]` UPPERCASE, color `--bone`.
  - Hover → color `--acid` + `text-decoration: underline` grosor `3px`
    (`text-underline-offset` ~`4px` para que no pegue con el texto).
  - Focus visible: el `:focus-visible` global ya cubre esto (`outline: 3px
    solid var(--color-cyan-tv)`), no necesita override.
- No agregar más links de nav en esta iteración (no hay páginas adicionales
  que enlazar; agregar "Inicio"/"Sobre" sería ruido para una landing de una
  sola sección real). Si se agrega a futuro un link a redes/GitHub, va aquí
  a la derecha del CTA, no antes.

### Relación con el Hero
- El Hero mantiene su propio CTA "Ver capítulos" grande (acido, botón
  primario) — el header repite el destino pero en formato nav minimalista,
  no en formato botón grande, para que no compitan visualmente. No usar el
  mismo estilo de botón `shadow-hard` en el nav del header.
- El header sticky **tapa la parte superior del Hero** en su altura (`h-16`)
  de forma permanente (no solo al hacer scroll) porque es sticky desde el
  primer render, no solo tras scrollear. Verificar que el sticker magenta de
  fondo del Hero y el kicker "MTV Latinoamérica..." no queden pegados/tapados
  contra el borde inferior del header — si el `min-h-[80vh]` del Hero ya dejaba
  aire arriba, restar visualmente la altura del header no debería requerir
  cambios; si en la implementación real el título queda muy pegado al header
  en pantallas bajas (ej. laptop 720p), agregar `pt-6` adicional al Hero es
  aceptable pero no forzarlo si no hace falta.
- Scanline tenue de fondo al hacer scroll (mencionado como opcional en
  DESIGN_SPEC §5): **omitir**. El header ya tiene layout simple con dos
  elementos; una textura adicional en una barra de 64px es imperceptible y
  añade complejidad (requeriría JS de scroll-listener) sin beneficio visual
  claro. No implementar.

---

## 2. Footer — componente propio

Extraer a `src/components/Footer.astro`, reemplazando el bloque inline de
`index.astro`. Contenido y jerarquía:

1. **Borde superior**: `border-t-4 border-dashed border-ink-3` (ya usado,
   mantener).
2. **Logo repetido**: mismo tratamiento que el logo del header pero a mayor
   tamaño testimonial — el actual `text-2xl` + `animate-flicker` + `text-shock`
   ya cumple la spec de DESIGN_SPEC §5 ("repetición del logo pequeño con
   flicker"); mantener tal cual, sin rotación (el footer es más "placa final
   de créditos" que "sticker pegado").
3. **Disclaimer**: texto ya existente, mantener contenido (Greg Fiering / MTV
   Latinoamérica / sin fines de lucro), estilo `text-xs text-bone-dim
   max-w-xl mx-auto`.
4. **Links tipo sticker** (nuevo, del punto pendiente en DESIGN_SPEC §5): fila
   de 1–2 "stickers cuadrados" con `shadow-hard-sm`, borde `2px solid
   --bone`, fondo `--ink-2`, texto `--bone` Archivo 700 UPPERCASE pequeño
   (`text-xs`). Contenido mínimo viable dado que el sitio no tiene redes
   propias: un solo sticker enlazando al repo del proyecto —
   **"CÓDIGO EN GITHUB"** apuntando al repo (usar la URL real del repo del
   proyecto). Hover → `translate(2px,2px)` + sombra a `0` (mismo lenguaje de
   "presión" que botones). Si no hay URL de repo pública para enlazar,
   **omitir este bloque completo** en vez de inventar un link falso — no es
   un elemento obligatorio de la iteración, es un enriquecimiento oportunista.

### Franja marquee — decisión: **no implementar**

Evaluado y descartado. Razones:
- El footer ya tiene tres elementos con jerarquía clara (logo, disclaimer,
  links). Un marquee de frases del personaje en Anton compitiendo en
  magenta/ácido añade una cuarta capa de lectura en la zona menos prioritaria
  de la página — el usuario ya vio el glitch del Hero y el ritmo visual del
  catálogo; el footer es el lugar de "salida", no otro momento de impacto.
- Técnicamente el marquee en loop infinito es una animación más a excluir
  bajo `prefers-reduced-motion` y a mantener performante (siempre corriendo
  mientras la página esté abierta, incluso con el footer fuera de viewport,
  salvo que se pause con `IntersectionObserver` — complejidad extra no
  justificada para una landing de una sección).
- El copy disponible del personaje (frases sueltas) no está definido en
  ninguna spec previa ni en `episodes.ts` — inventar frases nuevas aquí sería
  contenido, no diseño, y se sale del alcance de este documento.
- Si en una futura iteración de contenido aparecen frases reales del
  personaje (extraídas de títulos/descripciones de episodios), reconsiderar
  como una franja **estática** (sin animación de scroll) de una sola línea
  entre el borde superior y el logo — más barato y menos ruidoso que un
  marquee en movimiento.

---

## 3. Hero — lo que falta pulir

Ya implementado (no repetir): sticker de fondo magenta rotado, glitch
cromático de dos capas vía `::before`/`::after` con `attr(data-text)` y
`clip-path`, `scanlines` + `animate-scan` en la sección completa.

Falta específicamente:

### 3.1 Overlay halftone de fondo
DESIGN_SPEC §5 pide "overlay de halftone + scanlines animadas" para el fondo
del Hero; hoy solo está el scanline. Agregar una capa `::before` (o `<div
aria-hidden>` absoluto) usando la utilidad `.halftone` ya definida en
`global.css`, con:
- `position: absolute; inset: 0; z-index: 0` (por debajo del sticker magenta
  y del texto, que ya usan `z-10`/`relative z-10`).
- Color del halftone: usar `--cyan-tv` a opacidad muy baja en vez del acid
  sugerido por defecto en la utilidad genérica — el Hero ya tiene mucho
  acid/magenta en sticker+CTA; el cian aporta variedad de acento sin
  competir. Ejemplo de ajuste: `color: rgba(0,229,255,0.08)` (más tenue que
  el `0.12` de la utilidad base porque cubre toda la sección, no un thumbnail
  pequeño).
- `pointer-events: none`, no interactivo.
- El sticker magenta y el `::before`/`::after` del glitch de título deben
  quedar **por encima** de este halftone (ya lo están vía `relative z-10`),
  no requiere cambios en esas capas.

### 3.2 Orden de capas (clarificación, no requiere nuevo elemento)
Confirmar en implementación el z-index final de abajo hacia arriba: (1)
fondo `--ink` de la sección, (2) halftone nuevo (§3.1), (3) scanlines
existentes (`animate-scan`, ya cubre toda la sección — puede ir en el mismo
nivel que el halftone o inmediatamente encima, ambos por debajo de `z-10`),
(4) sticker magenta + contenido de texto (`z-10` existente). No es necesario
declarar z-index numérico distinto para halftone vs. scanlines si ambos son
fondos no interactivos anteriores al contenido — alcanza con que estén antes
en el DOM que los elementos `z-10` y sin su propio `z-10`.

### 3.3 Nada más pendiente
El resto del lenguaje visual del Hero (glitch de título, CTA ácido, kicker
cian, sticker de fondo) ya está resuelto en la Iteración 1 y no requiere
cambios — solo el halftone de §3.1 estaba pendiente.

---

## 4. Meta tags OG / Twitter (BaseLayout.astro)

### Tags a agregar en `<head>`, junto a los ya existentes (`description`)

```
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Chico Migraña" />
<meta property="og:title" content={ogTitle} />
<meta property="og:description" content={ogDescription} />
<meta property="og:image" content={ogImage} />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:url" content="https://pcornejov.github.io/chico-migrana/" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content={ogTitle} />
<meta name="twitter:description" content={ogDescription} />
<meta name="twitter:image" content={ogImage} />
```

Exponer `ogTitle`/`ogDescription`/`ogImage` como props opcionales de
`BaseLayout` con default al valor general del sitio (igual patrón que
`title`/`description` ya existentes), para que a futuro una página de detalle
pudiera pisarlos — en el alcance actual (una sola página) usan siempre el
default.

### Texto exacto sugerido

- **og:title / twitter:title**: `CHICO MIGRAÑA — El sitio no oficial`
- **og:description / twitter:description**: `La vida es un dolor de cabeza
  constante. 11 capítulos del dibujo animado de culto de MTV Latinoamérica,
  rescatados de la señal de cable.` (reutiliza el tono ya usado en Hero +
  CATALOG_SPEC §3, sin repetir literalmente ninguna de las dos frases
  completas).

### Imagen OG — enfoque: SVG inline propio, mismo patrón que el favicon

Igual que el favicon (§7 DESIGN_SPEC), generar un **SVG propio** codificado
como `data:image/svg+xml` — sin archivo `.png` ni build step de imagen. Nota
importante: **varias plataformas (Facebook/Twitter/WhatsApp) no siempre
renderizan `og:image` con esquema `data:`**; muchos crawlers solo aceptan
URLs `http(s)`. Por eso la especificación es:

1. **Crear el SVG como archivo real en `public/`** (no como data-URI inline
   en el meta tag) — `public/og-image.svg`, 1200×630, contenido construido
   con las mismas técnicas ya usadas en el sitio (nada de raster/fotos):
   - Fondo `--ink` (`#0A0A0B`) sólido cubriendo los 1200×630.
   - Patrón halftone tileado (mismo `radial-gradient`-como-SVG pattern, o
     replicarlo como `<pattern>` de círculos en el propio SVG) en una esquina
     o de fondo completo a opacidad baja, color `--acid`.
   - Texto `CHICO MIGRAÑA` centrado, fuente `Anton` — **problema conocido**:
     un SVG con `<text font-family="Anton">` servido standalone (no dentro
     del HTML del sitio) no tiene garantizado el acceso a la fuente
     Fontsource embebida a menos que se incruste el `@font-face` con el
     woff2 en base64 dentro del propio SVG (`<style>@font-face{...}</style>`
     con el archivo `.woff2` de Anton codificado en base64) — mismo patrón
     cero-requests-externos que el resto del sitio, solo que el payload es
     más pesado (un woff2 embebido). **Decisión**: hacerlo así (incrustar el
     woff2 de Anton en base64 dentro del SVG) es lo correcto para consistencia
     tipográfica; si el agente de código prefiere evitar ese peso, alternativa
     aceptable es usar `font-family="Impact, Arial Narrow, sans-serif"` con
     `font-weight:900` y `letter-spacing` negativo como fallback visual
     razonablemente parecido, ya contemplado como fallback de `--font-display`
     en Tailwind config (DESIGN_SPEC §4).
   - Subtítulo pequeño debajo: `MTV LATINOAMÉRICA · SERIE DE CULTO 90S` en
     Archivo/Arial bold, color `--cyan-tv`, tracking amplio, todo UPPERCASE —
     mismo texto que el kicker del Hero para reforzar marca.
   - Opcional: el sticker magenta rotado detrás del texto, replicando el
     lenguaje del Hero (un `<rect>` rotado en `--shock-pink` detrás del
     texto principal).
2. Referenciar en meta tags: `og:image` = URL absoluta
   `https://pcornejov.github.io/chico-migrana/og-image.svg` (respetando el
   `base: '/chico-migrana/'` de `astro.config.mjs` — el archivo va en
   `public/og-image.svg` para quedar servido en esa ruta tras el build).
3. **Riesgo residual documentado**: incluso como archivo real, algunos
   scrapers (notablemente Facebook/LinkedIn históricamente) prefieren
   raster (`png`/`jpg`) sobre SVG para `og:image` y pueden no renderizarlo.
   Si tras publicar se detecta que algún canal no muestra preview, la
   mitigación de bajo costo es exportar ese mismo SVG a PNG una sola vez
   (herramienta local, no en build) y servir el `.png` como `og:image`
   mantieniendo el `.svg` como favicon/asset de marca — no bloquea esta
   iteración, se deja anotado para QA post-deploy.

### Alternativa más simple (fallback si el SVG con texto se ve mal)

Si generar el SVG con texto Anton legible a 1200×630 resulta complicado en la
práctica (el texto vectorial con `<text>` no siempre respeta bien
`letter-spacing`/`line-height` fuera de un motor de layout HTML), usar en su
lugar el **thumbnail de YouTube del capítulo #1** (`episode.thumb` de
`episodes.ts`, ya resuelto como URL de `hqdefault`) como `og:image` directo —
es una URL `https://i.ytimg.com/...` externa real (no viola CSP de imágenes
del sitio en sí porque es solo referenciada por un crawler externo, no
cargada por el propio sitio) y garantiza compatibilidad universal de
preview. Esta opción es más simple y "suficientemente buena"; la opción SVG
de arriba es la preferida por identidad de marca pero esta es válida como
plan B si el tiempo de implementación es limitado.

---

## 5. Responsive / mobile — solo lo que necesita atención especial

- **Header**: en `<400px` (móviles muy angostos) el logo Anton a `text-xl`
  más el link "VER CAPÍTULOS" pueden apretarse contra el borde. Ajuste: bajar
  el texto del nav a `text-xs` bajo `sm:` breakpoint invertido (es decir,
  `text-xs` por defecto y `sm:text-sm`), y asegurar `gap-3`/`gap-4` mínimo
  entre logo y nav vía `justify-between` (ya cubierto por flex, no requiere
  wrap porque son solo dos elementos cortos). No se necesita menú hamburguesa
  — hay un solo link.
- **Hero**: sin ajustes adicionales de breakpoint más allá de los `clamp()`
  ya definidos en DESIGN_SPEC §3 — estos ya son fluidos. Único punto a
  vigilar: con el header sticky nuevo ocupando `~56px` en móvil, confirmar
  que `min-h-[80vh]` del Hero no genere un salto incómodo al cargar cuando la
  barra de direcciones del navegador móvil colapsa/expande (comportamiento
  estándar de `vh` en mobile); no vale la pena migrar a `dvh` aquí como sí se
  especificó para el modal (PLAYER_SPEC §8) porque el Hero no es pantalla
  completa estricta ni tiene contenido que dependa de un alto exacto — un
  hero "un poco más alto o bajo" de lo esperado en el rebote de la barra de
  direcciones es aceptable, a diferencia del modal donde importaba evitar
  cortar el iframe/controles.
- **Footer**: los "stickers" de link (§2) en móvil deben apilarse o quedar en
  una sola fila corta — con un único sticker ("CÓDIGO EN GITHUB") no hay
  problema de wrap; si a futuro se agregan más, usar `flex flex-wrap
  justify-center gap-3`.
- **Nada más**: catálogo y modal ya tienen su propio pase responsive
  completo en CATALOG_SPEC §1 y PLAYER_SPEC §8; no se toca aquí.

---

## Resumen rápido para el agente de código

1. **Header** (`Header.astro` nuevo, sticky `top-0 z-50`, `h-16`/`h-14`,
   fondo `--ink`, borde inferior `3px solid --acid`): logo "CHICO MIGRAÑA"
   Anton `--shock-pink` `-2deg` `animate-flicker` a la izquierda + link único
   `href="#capitulos"` texto **"VER CAPÍTULOS"** (Archivo 700 UPPERCASE
   `--bone`, hover `--acid` + underline `3px`) a la derecha. Va antes de
   `<Hero />` en `index.astro`.
2. **Footer** (`Footer.astro` nuevo, mover fuera de `index.astro`): mantiene
   logo+disclaimer actuales, agrega opcionalmente un sticker cuadrado
   **"CÓDIGO EN GITHUB"** (`shadow-hard-sm`, hover presión) si hay URL de
   repo real; **sin marquee** (justificado en §2, descartado por ruido/
   complejidad/falta de copy).
3. **Hero**: agregar overlay `.halftone` tinte `--cyan-tv` opacidad ~0.08
   detrás del sticker/texto (`z` menor que `z-10` existente), único faltante
   real de DESIGN_SPEC §5; todo lo demás (glitch, sticker, scanlines, CTA) ya
   está implementado.
4. **Meta tags** en `BaseLayout.astro`: bloque OG+Twitter completo (ver
   listado §4). Title: `CHICO MIGRAÑA — El sitio no oficial`. Description:
   `La vida es un dolor de cabeza constante. 11 capítulos del dibujo animado
   de culto de MTV Latinoamérica, rescatados de la señal de cable.` Imagen:
   preferida `public/og-image.svg` (1200×630, halftone+texto Anton o fallback
   Impact, sticker magenta) servida como archivo real (no data-URI, por
   compatibilidad de crawlers); plan B más simple: usar `episodes[0].thumb`
   (thumbnail de YouTube del capítulo 1) como `og:image` si el SVG con texto
   resulta complicado de producir bien.
5. **Responsive**: header baja a `text-xs` en el link de nav bajo `sm`; Hero
   y modal no requieren cambios adicionales a los ya especificados en sus
   specs previas; footer con un solo sticker no tiene problema de wrap.
