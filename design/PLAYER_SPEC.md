# Chico Migraña — Design Spec (Iteración 3: Reproductor)

Complementa **DESIGN_SPEC.md** (fundación: paleta, tipografías, sombras duras,
texturas, botones) y **CATALOG_SPEC.md** (grid de capítulos, `EpisodeCard`).
No redefine tokens ni efectos base — solo los aplica a la nueva experiencia de
reproducción. Todo valor de color/sombra/tipografía referenciado aquí ya
existe en la spec base (§2–§6 de DESIGN_SPEC).

**Alcance**: reemplazar "click en card → scroll a iframe embebido más abajo"
por un **modal/lightbox** que reproduce el capítulo sin salir de la vista de
catálogo, con navegación anterior/siguiente y deep-link `?cap=N`.

**Decisión de arquitectura (para el agente de código)**: el modal es **un
único nodo reutilizable** en el DOM (no 11 modales duplicados). Al abrir o
navegar, el JS actualiza `src` del iframe, número/título del header y los
targets de prev/next contra el array de `episodes`. Esto evita cargar 11
iframes de YouTube simultáneamente y es lo que hace natural "sin cerrar el
modal" en el punto 3. Los bloques `EpisodePlayer` existentes en la página
(Iteración 2) **se mantienen en el DOM** como fallback (ver §7) pero el modal
no depende de ellos para funcionar.

---

## 1. Estructura visual del modal

**Overlay (scrim)**
- `position: fixed; inset: 0`, `z-index: 70` (por encima de la capa global
  `.grain` de DESIGN_SPEC §6, que vive en `z-index: 60` — con el modal abierto
  el grain queda detrás; el video debe leerse limpio, no con textura de fanzine
  encima. Correcto porque conceptualmente el modal es "señal correctamente
  sintonizada" vs. el resto del sitio, que es la fotocopia rota).
- Fondo: `rgba(10, 10, 11, 0.92)` (scrim sobre `--ink`, valor sugerido en el
  encargo, ya lo suficientemente opaco para aislar el contenido de fondo).
- Opcional: `.scanlines` (DESIGN_SPEC §6) a opacidad muy baja (~0.15)
  **solo en el área del scrim**, nunca superpuesto al iframe — sería ruido
  visual sobre un video que ya tiene su propia imagen. Si se usa, sin
  animación (`animate-scan` apagado) para no competir con el video.
- Click en cualquier punto del scrim (fuera del contenedor del modal) cierra
  el modal (ver §4).

**Contenedor del modal**
- `max-width: 56rem` (`max-w-4xl`), centrado horizontal y verticalmente en el
  viewport (`margin: auto` / flex-center del overlay).
- Fondo `--ink-2`, borde `3px solid var(--bone)` (mismo grosor que
  `EpisodeCard`), `box-shadow: var(--shadow-hard)` (`6px 6px 0 0 --ink`).
- **Sin rotación** (`rotate-0`), a diferencia de las cards del catálogo: el
  modal es la superficie "seria" donde ocurre la reproducción, no un recorte
  de fanzine más — mantenerlo recto ayuda a que se lea como un marco de TV
  estable en medio del caos visual del resto del sitio. El sticker `#{n}`
  dentro del header sí conserva su rotación habitual (ver §2) para no perder
  el lenguaje visual del catálogo.
- Padding interno: `1rem` (`p-4`) en móvil, `1.5rem` (`p-6`) en `≥640px`.
- Video: `aspect-video` (16:9), `width: 100%` dentro del contenedor, iframe
  `youtube-nocookie` idéntico al ya usado en `EpisodePlayer.astro` (mismos
  atributos `allow`, `referrerpolicy`, `allowfullscreen`).
- `z-index` del contenedor: el mismo stacking context que el overlay (no
  necesita valor propio si es hijo directo del overlay).

---

## 2. Header del modal

Fila superior dentro del contenedor, antes del iframe:

- **Sticker `#{n}`**: idéntico al de `EpisodeCard` (§2.2 CATALOG_SPEC) —
  fondo `--acid`, texto `--ink`, **Anton**, `rotate(-4deg)`, padding
  `0.25rem 0.5rem`. Se posiciona en línea junto al título (no flotando sobre
  el borde como en la card, aquí no hay imagen debajo que "muerda").
- **Título**: **Anton** UPPERCASE, `clamp(1.25rem, 3vw, 2rem)`, color
  `--bone`, `line-height: 0.95`. Se usa Anton (no Archivo 800 como en la
  card) para que el header del modal se sienta como un mini-titular de
  sección (mismo lenguaje que H2/H3 de DESIGN_SPEC §3), reforzando que el
  modal es una "pantalla" propia y no una repetición 1:1 de la card.
- **Botón cerrar (X)**: esquina superior derecha del header, estilo
  **secundario ghost** (DESIGN_SPEC §5): transparente, borde `2px solid
  --bone`, texto/ícono `--bone`; hover → fondo `--shock-pink`, ícono/texto
  `--ink`. Tamaño mínimo `40×40px` (`44×44px` en touch/móvil). Ícono: X
  simple (dos líneas cruzadas, SVG inline o CSS). Focus visible: `outline:
  3px solid var(--cyan-tv)`, `outline-offset: 2px`.
- Layout: `flex justify-between items-center`, sticker+título agrupados a la
  izquierda, X a la derecha. En móvil el título puede truncar a 1 línea
  (`truncate`) si no cabe junto al sticker y la X.

---

## 3. Navegación anterior / siguiente

**Decisión: deshabilitar en los extremos, no hacer loop circular.**
Razón: el catálogo es finito y conocido (11 capítulos, numerados como
"episodios rescatados de la señal de cable" según CATALOG_SPEC §3) — un loop
circular en cap. 11 → cap. 1 puede leerse como bug ("¿por qué volví al
principio?") y complica el estado de la URL (`?cap=N`) al compartir un link
que "da la vuelta". Deshabilitar los extremos comunica claramente los
límites del catálogo, coherente con el sticker `#n` que ya expone la
posición ordinal.

- **Desktop (`≥640px`)**: dos botones flotantes, semi-superpuestos al borde
  vertical del contenedor del modal (`position: absolute`, centrados
  verticalmente respecto al iframe, aprox. `-left-5` / `-right-5` para que
  "muerdan" el borde igual que el sticker muerde el de la card). Mismo
  lenguaje ghost del botón cerrar: fondo `--ink-2`, borde `2px solid --bone`,
  ícono de flecha `--bone`; hover → fondo `--acid`, ícono `--ink` (usar
  ácido en vez de magenta aquí para diferenciar la acción de navegar —
  positiva/hacia adelante— de la acción de cerrar —ghost/pink—).
  Tamaño `~44px` circular o cuadrado (consistente con el resto de botones
  ghost cuadrados del sitio; no introducir un nuevo lenguaje redondo salvo
  el botón play ya existente).
- **Móvil (`<640px`)**: los botones bajan como fila debajo del video, dentro
  del contenedor, `flex` con dos botones que ocupan `50%` cada uno,
  etiqueta con texto además de flecha (`← CAP. {n-1}` / `CAP. {n+1} →`) para
  compensar la pérdida de contexto espacial de los botones flotantes.
- **Estado deshabilitado** (cap. 1 sin anterior, cap. 11 sin siguiente):
  usar atributo nativo `disabled` en el botón (lo saca del orden de tab
  automáticamente, sin necesitar `tabindex="-1"` manual). Estilo visual:
  opacidad `0.35`, borde cambia a `--ink-3` (en vez de `--bone`), cursor
  `not-allowed`, sin hover (el color de hover no debe activarse). No
  ocultar el botón — su ausencia visual rompería la simetría del layout y
  confundiría sobre cuántos capítulos hay.
- **Teclado**: `ArrowLeft` = anterior, `ArrowRight` = siguiente, activos
  mientras el foco está en cualquier elemento del *chrome* del modal (header,
  botones, contenedor) — no se garantiza que burbujeen si el foco cayó
  dentro del iframe embebido (contenido cross-origin), lo cual es
  aceptable: los botones visibles siguen siendo la vía confiable.

---

## 4. Apertura / cierre

- **Apertura**: overlay hace fade `opacity 0→1` en `150ms ease-out`;
  contenedor hace fade+scale `opacity 0→1`, `scale(0.96→1)` en `200ms
  ease-out` (arranca ligeramente después o junto al overlay, no antes).
- **Cierre**: mismo par de transiciones en reversa, `150ms ease-in` (algo
  más rápido que la apertura — cerrar debe sentirse inmediato).
- `prefers-reduced-motion: reduce` → sin transición, `display`/`hidden`
  toggle instantáneo (ya es el patrón establecido en DESIGN_SPEC §4 para
  toda animación del sitio).
- **Triggers de cierre**: click en el scrim (fuera del contenedor), click en
  el botón X, tecla `Escape`. El click dentro del contenedor no debe
  propagar al scrim (`stopPropagation` en la implementación).
- Mientras el modal está abierto: `overflow: hidden` en `<body>` para evitar
  scroll de fondo (restaurar al cerrar).

---

## 5. Foco y accesibilidad

- Contenedor del modal: `role="dialog"`, `aria-modal="true"`,
  `aria-labelledby` apuntando al `id` del elemento de título (§2).
- **Focus trap**: mientras el modal está abierto, `Tab`/`Shift+Tab` cicla
  solo entre los elementos focoables internos (botón cerrar, prev, next; el
  iframe cuenta como una parada más ya que es focoable de forma nativa).
  El foco nunca debe escapar hacia el catálogo de fondo.
  **Nota (QA_SPEC §3):** esta garantía es *best-effort fuera del iframe*. El
  trap se implementa con un listener de `keydown` en `document`, que no
  puede interceptar `Tab` mientras el foco ya está dentro del documento del
  iframe cross-origin de youtube-nocookie.com (el evento no burbujea al
  `document` padre) — misma limitación que ya se admite arriba para
  `ArrowLeft`/`ArrowRight`. No es corregible sin control sobre el documento
  embebido; se acepta como riesgo residual.
- **Foco inicial al abrir**: el botón cerrar (X), no el iframe. Razones:
  (a) foco dentro de un iframe de terceros tiene comportamiento
  inconsistente entre navegadores/lectores de pantalla, (b) aterrizar en el
  botón cerrar da al usuario de teclado una salida obvia inmediata, patrón
  estándar de modales accesibles.
- **Retorno de foco al cerrar**: al cerrar (por cualquier trigger de §4), el
  foco vuelve al elemento que abrió el modal (la `<a>` de `EpisodeCard`
  correspondiente al capítulo actualmente mostrado — si se navegó con
  prev/next, vuelve a la card del capítulo *actual*, no la que originó la
  apertura, para que el foco quede coherente con lo que el usuario vio).
- Botones prev/next: `aria-label="Capítulo anterior"` / `"Capítulo
  siguiente"` (el texto visible en desktop es solo ícono); en estado
  `disabled` mantener el `aria-label` pero el `disabled` nativo ya comunica
  el estado a tecnologías asistivas.
- Botón cerrar: `aria-label="Cerrar reproductor"`.

---

## 6. Deep-link `?cap=N`

- **Al cargar la página**: JS lee `URLSearchParams`. Si `cap` es un entero
  entre `1` y `11` (rango válido de `episodes`), el modal de ese capítulo se
  abre automáticamente tras el render inicial, con la misma transición de
  apertura de §4 (respetando `prefers-reduced-motion`). Si `cap` no es
  válido (fuera de rango, no numérico, capítulo inexistente), se ignora
  silenciosamente — no se abre modal ni se muestra error, y el parámetro
  inválido se puede limpiar de la URL sin recargar.
- **Navegación prev/next dentro del modal**: actualizar la URL a `?cap=N`
  mediante `history.replaceState` (no `pushState`) en cada cambio de
  capítulo, sin recargar la página. Se usa `replaceState` para mantener el
  historial simple en un sitio estático — cada paso de prev/next no debería
  ensuciar el botón "atrás" del navegador con 11 entradas; compartir el link
  en cualquier momento (`?cap=N` actual) siempre funciona porque la URL
  vigente ya refleja el capítulo abierto.
- **Al cerrar el modal**: `history.replaceState` limpia el query param,
  dejando la URL en la raíz (`/`) o la ruta base del sitio, para que
  recargar o volver a compartir el link no reabra el modal accidentalmente.
- El deep-link es responsabilidad exclusiva del JS del modal — no afecta el
  fallback de §7.

---

## 7. Estado sin JS / fallback

Sitio estático: si JS falla o no corre, el catálogo debe seguir siendo
usable, no roto.

- Las cards de `EpisodeCard` **ya son** `<a href="#ep-{n}">` (implementado
  en Iteración 2) — se mantienen tal cual. El JS del modal debe
  `preventDefault()` sobre el click **solo cuando el modal está
  inicializado correctamente**; si el script no cargó, el navegador ejecuta
  el comportamiento nativo del ancla (scroll a `#ep-{n}`).
- Los bloques `EpisodePlayer` (iframe embebido inline, más abajo en la
  página) **permanecen en el DOM** sin cambios — siguen siendo el destino
  real del ancla en el escenario sin JS. No se eliminan ni se ocultan vía
  `display:none` estático (eso rompería el fallback); si se ocultan visualmente
  cuando el modal SÍ está disponible, debe ser el propio JS quien lo haga
  (p. ej. colapsarlos u ocultarlos solo tras confirmar que el modal está
  operativo), nunca vía CSS puro.
- `?cap=N` sin JS simplemente no tiene efecto (no hay error) — el usuario
  llega a la página normal y puede navegar con las anclas como siempre.

---

## 8. Mobile

- `<640px`: el modal pasa a **casi pantalla completa** — `width: 100vw`,
  `height: 100dvh` (usar `dvh` para evitar el salto de la barra de
  direcciones móvil), sin el `max-w-4xl` de desktop. Se conserva el borde
  grueso solo en los bordes internos visibles (o se reduce a `2px` en los
  bordes que coincidan con el borde del viewport, para no generar doble
  línea contra el borde de pantalla) y la sombra dura se omite en este
  breakpoint (no tiene sentido una sombra proyectada cuando el elemento
  ocupa toda la pantalla).
- Header (sticker + título + X) queda fijo arriba (`sticky top-0`) dentro
  del modal para que el botón cerrar sea siempre alcanzable sin haber que
  hacer scroll.
- Video: `aspect-video` inmediatamente debajo del header, ancho completo.
- Prev/next: fila debajo del video como se describe en §3 (dos botones al
  50% del ancho, con texto + flecha), no flotantes/superpuestos como en
  desktop — en pantallas angostas los botones flotantes reducirían
  demasiado el área táctil y competirían con los bordes del viewport.
- Overlay/scrim: mismo tratamiento que desktop (no hay "fondo" visible
  detrás en pantalla completa, pero el color de scrim importa durante la
  transición de apertura/cierre).

---

## Resumen rápido para el agente de código

- Un solo modal reutilizable en el DOM, contenido actualizado por JS contra
  `episodes` (no 11 modales).
- Overlay `rgba(10,10,11,0.92)` sobre `--ink`, `z-70` (por encima de
  `.grain` global, `z-60`); contenedor `max-w-4xl`, borde `3px solid --bone`,
  `shadow-hard`, **sin rotación**.
- Header: sticker `#{n}` (Anton/acid/-4deg, igual a card) + título Anton
  UPPERCASE `clamp(1.25rem,3vw,2rem)` + botón X ghost (borde bone, hover
  shock-pink), esquina sup. derecha.
- Prev/next: ghost, hover ácido (para diferenciarlo del cierre en pink);
  flotantes a los lados en desktop, fila debajo en móvil; **deshabilitados
  (no loop)** en cap. 1/11 vía atributo `disabled` nativo + opacidad 0.35.
  Atajos `ArrowLeft`/`ArrowRight`.
- Apertura/cierre: fade+scale 200ms/150ms ease, instantáneo bajo
  `prefers-reduced-motion`. Cierre: click en scrim, X, o `Escape`.
- A11y: `role="dialog"` `aria-modal="true"` `aria-labelledby`, focus trap,
  foco inicial en X, retorno de foco al cerrar al capítulo actualmente
  mostrado, `overflow:hidden` en body mientras está abierto.
- Deep-link `?cap=N`: abre al cargar si `1≤N≤11`; prev/next actualiza vía
  `history.replaceState` (no pushState); cerrar limpia el query param;
  valor inválido se ignora sin error.
- Fallback sin JS: cards siguen siendo `<a href="#ep-{n}">`, bloques
  `EpisodePlayer` inline permanecen en el DOM sin cambios como destino real
  de esas anclas.
- Mobile: modal casi full-screen (`100vw`/`100dvh`), header sticky, sin
  sombra dura, prev/next como fila de dos botones bajo el video.
