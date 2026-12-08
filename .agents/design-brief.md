# Design & Frontend Engineering Brief — Parley Navidad (Landing Promo Animalitos)

> Guía operativa obligatoria para todos los workers de UI del swarm.
> Compilada desde: `design-taste-frontend` (`Leonxlnx/taste-skill` v2.5.1), `emilkowalski/skills` (`emil-design-eng`, `animation-performance`, `ui-cheatsheet`, `performance-cheatsheet`), `ui-ux-pro-max-cli` (instalado en `.agents/skills/ui-ux-pro-max/`), `nextlevelbuilder/skillx`, `sickn33/agentic-awesome-skills` (`better-ui`, `better-accessibility`) y `vercel-labs/skills` (`find-skills`).

---

## 1. Sistema Visual de Parley Navidad (`christmas` | `evergreen`)

### 1.1 Tokens de Color Semánticos (Prohibido hardcodear hex ad-hoc en componentes)

| Rol Semántico | Token CSS | Modo `christmas` (default) | Modo `evergreen` | Contraste / Uso |
|---|---|---|---|---|
| Canvas profundo (tapete) | `--bg-canvas` | `#06140e` | `#06140e` | Fondo global de página |
| Superficie primaria | `--bg-surface` | `#08241a` | `#08241a` | Secciones alternas, paneles |
| Superficie elevada | `--bg-elevated` | `#0e3526` | `#0e3526` | Cards, modales, ruleta/tabla |
| Carmesí marca / CTA | `--accent-crimson` | `#d6192b` | `#d6192b` | CTA principal (texto `#ffffff`, contraste > 5.2:1) |
| Carmesí hover / vivo | `--accent-crimson-hi` | `#e3172c` | `#e3172c` | Hover de CTA, badges urgentes |
| Oro premio / VIP | `--accent-gold` | `#f6c453` | `#f6c453` | Acentos de premio, bordes VIP, foco |
| Oro brillante | `--accent-gold-hi` | `#ffd83d` | `#ffd83d` | Highlight activo, cifras ganadoras (texto `#06140e` > 12:1) |
| Texto principal | `--text-primary` | `#f8fafc` | `#f8fafc` | Cuerpo y titulares (> 14:1 sobre `#06140e`) |
| Texto secundario | `--text-muted` | `#b8d1c5` | `#b8d1c5` | Subtítulos, metadata (>= 8:1 sobre `#08241a`, nunca gris apagado < 4.5:1) |
| Borde estructural | `--border-subtle` | `rgba(246, 196, 83, 0.18)` | `rgba(255, 255, 255, 0.12)` | Separadores, tablas, inputs (>= 3:1 en inputs activos) |
| Anillo de foco | `--focus-ring` | `#ffd83d` | `#ffd83d` | `:focus-visible` (`2px solid`, `outline-offset: 2px`) |

### 1.2 Luces Multicolor y Conmutación de Tema (`data-theme="christmas" | "evergreen"`)

- **Luces multicolor festivas** (ej. rojo `#e3172c`, oro `#ffd83d`, esmeralda `#22c55e`, hielo `#38bdf8`):
  - **Solo activas en `data-theme="christmas"`** y estrictamente decorativas (`aria-hidden="true"`, `pointer-events: none`).
  - Nunca compiten con el titular `<h1>` ni con el CTA principal; opacidad controlada y brillo GPU (`opacity`), sin `box-shadow` animado por frame.
- **Modo `evergreen`**:
  - Mantiene intacta la identidad de mesa verde (`#06140e` / `#08241a` / `#0e3526`), oro (`#f6c453` / `#ffd83d`) y carmesí (`#d6192b` / `#e3172c`).
  - Oculta guirnaldas/luces/nieve navideña mediante CSS `[data-theme="evergreen"] .christmas-only { display: none; }` sin causar layout shift (CLS = 0).
- **Supresión de transiciones al cambiar tema (`better-ui`)**:
  - Al alternar `christmas` ↔ `evergreen`, inyectar temporalmente una clase `.theme-switching * { transition: none !important; }`, forzar reflow (`getComputedStyle(document.documentElement).color`), cambiar `data-theme` y retirar la clase en el siguiente `requestAnimationFrame`. Evita el "embadurnado" simultáneo de colores.

### 1.3 Tipografía (`Barlow` 400–900 + Italic)

- **Familia única de marca**: `'Barlow', system-ui, -apple-system, sans-serif` (cargar solo pesos necesarios, máx. 4 archivos woff2, `font-display: swap`, preload de Regular/Bold-Italic).
- **Display / Titulares (`h1`, `h2`, cifras hero)**: `font-weight: 800` o `900`, `font-style: italic` para energía deportiva/parley, `text-transform: uppercase`, `letter-spacing: -0.02em`, `text-wrap: balance`.
- **Números y premios**: `font-variant-numeric: tabular-nums` **obligatorio** en montos, multiplicadores, conteos regresivos y números de animalitos para evitar saltos horizontales al actualizar.
- **Cuerpo de texto**: mínimo `16px` (`1rem`), `line-height: 1.55–1.625`, medida máxima `max-width: 65ch` en párrafos largos. Inputs de formulario `>= 16px` para evitar auto-zoom en iOS.

---

## 2. Principios Anti-Genérico y Composición (`design-taste-frontend`)

1. **Cero estética genérica / "AI slop"**: nada de tarjetas grises repetitivas, gradientes violetas aleatorios ni placeholders vacíos. Cada sección debe sentirse construida a medida para Parley Animalitos sobre tapete de casino festivo.
2. **Alineación y bordes iguales**: todos los contenedores principales comparten el mismo `max-width` (ej. `1200px` / `75rem`) y gutters responsivos consistentes (`16px` móvil, `24px` tablet, `32px` desktop) con bordes izquierdo y derecho perfectamente alineados.
3. **Ritmo visual (una idea por pantalla)**:
   - El **Hero** domina el primer viewport con propuesta de valor concreta, cifra/beneficio verificable y **una acción principal clara** (verbo + objeto, ej. *"Activar Bono Navideño"*).
   - No repetir la misma estructura de layout en secciones consecutivas; alternar composiciones (hero focal -> grid de animalitos/ruleta -> pasos numerados -> beneficios/reglas -> FAQ/cierre).
4. **Cero fondos vacíos**: todo bloque visual (ilustración, animalito, icono de premio) debe renderizar completo en `1440px`, `1024px`, `768px` y `360px` sin cajas vacías ni pies de foto innecesarios debajo de gráficos decorativos.
5. **Iconografía profesional (cero emojis estructurales)**:
   - Nunca usar emojis (`🎄`, `🎁`, `🔥`) como iconos de navegación, botones o controles del sistema.
   - Usar iconos **SVG vectoriales** con `currentColor`, grosor de trazo coherente (`1.75px–2px`), tamaño por tokens (`16px`/`20px`/`24px`), `flex-shrink: 0` y `aria-hidden="true"` cuando acompañan texto visible.
6. **Superficies y profundidad (`better-ui`)**:
   - **Radios concéntricos**: cuando un contenedor con padding envuelve una tarjeta interna (hasta `24px` de padding), `radius_exterior = radius_interior + padding`.
   - **Sombras para elevación, bordes para estructura**: usar `box-shadow` en capas sutiles para profundidad y `border: 1px solid` para estructura/inputs/estados seleccionados (y añadir `border: 1px solid transparent` bajo anillos de sombra para modo `forced-colors`).
   - **Gradientes suavizados**: en fades y fondos de tapete, usar paradas intermedias (eased gradients) para eliminar cortes duros visibles.

---

## 3. Micro-Interacciones, Curvas y Rendimiento de Animación (`emilkowalski/skills` + `better-ui`)

### 3.1 Curvas y Duraciones Obligatorias

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);       /* Entradas, salidas, UI */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* Desplazamientos en pantalla */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* Drawers y modales */
}
```

- **Prohibido `ease-in`** en UI (se siente lento). Usar siempre `--ease-out` para respuestas inmediatas.
- **Prohibido `transition: all`**. Declarar explícitamente las propiedades que cambian (ej. `transition: transform 150ms var(--ease-out), background-color 150ms ease;`).
- **Presupuesto de tiempos**:
  - Presión de botón (`:active`): `100–160ms`
  - Hover de card / enlace: `150–200ms`
  - Tooltips / popovers / tabs: `125–200ms` (salidas más cortas que entradas: `150ms` exit vs `250–300ms` enter)
  - Modales / drawers: `200–350ms` (máx. `500ms`)
  - Stagger en entrada inicial de hero/tarjetas: `60–100ms` entre bloques semánticos (nunca en interacciones frecuentes).

### 3.2 Estados Interactivos y Reglas Físicas

- **Respuesta táctil de botones**: todo botón/CTA habilitado aplica `transform: scale(0.96)` en `:not(:disabled):active` (sobre `150ms var(--ease-out)`). Un botón `:disabled` jamás escala.
- **Hover seguro para táctil**: envolver efectos `:hover` (elevación `translateY(-2px)`, zoom de imagen `scale(1.02–1.03)`) dentro de `@media (hover: hover) and (pointer: fine)` para que en móviles no quede un estado hover "pegado" tras tocar. Usar `-webkit-tap-highlight-color: transparent` en controles con estado `:active` propio.
- **Nunca animar desde `scale(0)`**: elementos que aparecen (modales, badges, popovers) parten de `transform: scale(0.95); opacity: 0;` hacia `scale(1); opacity: 1;`.
- **Transiciones vs Keyframes**: usar **transiciones CSS** (o springs interrumpibles) para estados interactivos (hover, open/close, tabs) porque se revierten fluidamente a mitad de vuelo; reservar `@keyframes` únicamente para secuencias de una sola vez o bucles ambientales no bloqueantes.
- **Popovers con origen real**: `transform-origin` anclado al disparador; los modales centrados mantienen `transform-origin: center`.

### 3.3 Pipeline GPU (60/120fps) y `prefers-reduced-motion`

- **Solo propiedades compositadas**: animar únicamente `transform` y `opacity` (y `filter: blur()` solo `< 20px`). **Nunca animar** `width`, `height`, `top`, `left`, `margin`, `padding` ni `box-shadow` por frame.
- **`will-change` solo bajo diagnóstico**: no añadir `will-change` preventivamente ni usar `will-change: all`. Si un elemento vibra `1px` al iniciar animación, usar `will-change: transform` solo en ese nodo.
- **Sin re-renders por frame**: en componentes interactivos/ruleta, animar con CSS/WAAPI o escribir directo a `el.style.transform`, nunca mediante actualizaciones de estado por frame ni variables CSS heredadas en contenedores con muchos hijos.
- **`prefers-reduced-motion` obligatorio (Bloqueante)**:
  - Opt-in mediante `@media (prefers-reduced-motion: no-preference)` para traslaciones, escalados, parallax y luces parpadeantes.
  - Bajo `prefers-reduced-motion: reduce`: detener luces/partículas/marquee, desactivar parallax y sustituir entradas con desplazamiento por un cross-fade suave de `opacity` (o estado inmediato).

---

## 4. Accesibilidad WCAG 2.2 AA, Mobile-First `360px` y Rendimiento Astro (`ui-ux-pro-max` + `skillx` + `better-accessibility`)

### 4.1 Arquitectura Astro y Presupuesto de Rendimiento (`< 2.5s` LCP/FCP, CLS `< 0.1`)

- **Astro Islands Architecture**: renderizar HTML + CSS estático por defecto. Cero JS innecesario en secciones informativas.
  - `client:load` solo si un control crítico above-the-fold lo exige.
  - `client:visible` para módulos interactivos bajo el pliegue (simulador/ruleta, calculadora, etc.).
  - `client:idle` para controles secundarios (selector de tema si requiere hidratación, aunque se prefiere `<script>` inline mínimo sin framework para evitar flash de tema).
- **Imágenes y medios**:
  - Usar `astro:assets` (`<Image />` / `<Picture />`) o `width` + `height` + `aspect-ratio` explícitos en cada `<img>` para garantizar **CLS < 0.1**.
  - Hero: `loading="eager"` y `fetchpriority="high"`.
  - Bajo el pliegue: `loading="lazy"` y `decoding="async"`.
  - Formatos WebP/AVIF, hero `< 350 KiB`, imágenes secundarias `< 200 KiB`, transferencia total contenida.

### 4.2 Mobile-First `360px` y Reflow (`320px`)

- Diseñar base en `360px` (y verificar cero scroll horizontal hasta `320px`, WCAG 1.4.10).
- Contenedores de texto con `min-height` (nunca `height` fijo) para soportar zoom de texto al `200%` (WCAG 1.4.4).
- Nunca bloquear zoom en viewport (`user-scalable=no` / `maximum-scale=1` prohibidos).
- **Áreas táctiles**: mínimo `44×44px` en móvil (piso WCAG 2.5.8 AA: `24×24px`), mínimo `8px` de separación (`gap-2`) entre botones adyacentes, `touch-action: manipulation`.
- **Contención de scroll**: `overscroll-behavior: contain` en modales, drawers y listas desplazables.

### 4.3 Accesibilidad WCAG 2.2 AA (Criterios Bloqueantes)

- **Semántica nativa primero**: `<button type="button">` para acciones, `<a href>` para navegación, `<main>`, `<header>`, `<nav>`, `<footer>`. Jamás `<div onClick>`.
- **Enlace de salto y landmarks**: incluir enlace *"Saltar al contenido"* como primer elemento enfocable y `scroll-margin-block-start` en secciones con ancla para que el header sticky no tape el foco (WCAG 2.4.11).
- **Foco visible siempre**: estilizar `:focus-visible` con `outline: 2px solid var(--focus-ring); outline-offset: 2px;`. Prohibido `outline: none` sin reemplazo con contraste `>= 3:1`.
- **Teclado completo y modales**: preferir `<dialog>` nativo con `showModal()` (maneja Escape, inert del fondo y trampa de foco) y devolver el foco al botón disparador al cerrar.
- **Nombres accesibles y estados**: botones solo-icono llevan `aria-label` claro; acordeones/tabs/toggles exponen `aria-expanded`, `aria-pressed` o `aria-selected`; anuncios dinámicos (resultado de ruleta, copiado de código) usan una región persistente `role="status"` (cortés) o `role="alert"` (errores urgentes).
- **Color nunca como único indicador**: todo estado (activo, premio, error, tema) combina color + texto/icono/borde (WCAG 1.4.1).
- **Temporizadores y movimiento automático**: cualquier animación continua > 5s (luces, ticker, carrusel) debe pausarse con `prefers-reduced-motion` o control visible (WCAG 2.2.2).

---

## 5. Checklist Pre-Entrega para Workers de UI

Antes de reportar `[done]`, cada worker de UI debe verificar:

- [ ] **Tokens y tema**: 0 colores hardcodeados fuera de variables semánticas; ambos modos `christmas` y `evergreen` funcionan sin flash, sin smearing y sin layout shift.
- [ ] **Tipografía**: `Barlow` aplicada con jerarquía clara, `tabular-nums` en cifras/premios, cuerpo `>= 16px`, headings con tracking `-0.02em`.
- [ ] **Micro-interacciones**: 0 `transition: all`, 0 `ease-in`, 0 `scale(0)`, `:active` con `scale(0.96)` (excluido `:disabled`), `:hover` dentro de `@media (hover: hover)`.
- [ ] **GPU y Reduced Motion**: animaciones solo en `transform`/`opacity`; `@media (prefers-reduced-motion: reduce)` desactiva movimiento y luces parpadeantes.
- [ ] **Mobile 360px y A11y**: 0 overflow horizontal en `360px`/`320px`; targets táctiles `>= 44×44px` con `>= 8px` gap; `:focus-visible` visible (`>= 3:1`); contraste texto `>= 4.5:1`; 0 emojis como iconos estructurales.
- [ ] **Rendimiento**: `width`/`height` en toda imagen, lazy below-the-fold, Astro islands mínimos (`client:visible`/`client:idle`).

---

## 6. Recursos Instalados Disponibles para Consulta

- CLI global instalada: `uipro` (`ui-ux-pro-max-cli`).
- Base de conocimiento local instalada en `.agents/skills/ui-ux-pro-max/` (consultable con `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <ux|style|color|typography|landing> --stack astro`).
- Skills de apoyo instaladas en `.agents/skills/`: `ui-ux-pro-max`, `design-system`, `ui-styling`, `brand`, `banner-design`, `design`, `slides`.
