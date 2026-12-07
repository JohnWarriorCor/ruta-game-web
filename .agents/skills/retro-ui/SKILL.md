---
name: retro-ui
description: >-
  Guides the creation of RUTA's 1950s travel-poster retro UI, SVG card assets, SCSS/Tailwind tokens, PrimeNG integration, GSAP choreography, and landscape-first responsive layouts.
  Use when designing screens, cards, table layouts, animations, or responsive CSS.
---

# Skill: Identidad Visual Retro y UX/UI de RUTA

## Propósito
Construir una interfaz táctil de juego de mesa retro años 50 (*¡Colombia sobre ruedas!*) con la paleta oficial, tipografías aprobadas, cartas SVG coherentes y prioridad de diseño horizontal (landscape).

## Procedimiento
1. Consultar `docs/DESIGN_SYSTEM.md` y `.agents/rules/design-system.md`.
2. Usar exclusivamente los tokens de color oficiales (`#253D36`, `#E9D8B5`, `#BD4938`, `#D9A441`, `#344E69`, `#423B32`) y sus variantes tonales derivadas documentadas.
3. Aplicar las tipografías asignadas: `Bree Serif` (títulos), `Roboto Condensed` (cartas/datos), `Nunito Sans` (UI).
4. Diseñar cartas con proporciones uniformes, marcos retro, textura sutil de papel e ilustraciones SVG/estáticas originales; **nunca** usar emojis como arte definitivo de cartas.
5. Diseñar primero para **landscape** (tablero legible con zonas propias y de hasta 5 rivales, pila de robo/descarte y mano inferior) y verificar la adaptación a **portrait** en móviles.
6. Usar CSS para micro-transiciones y GSAP para animaciones coreografiadas de cartas, respetando `prefers-reduced-motion`.
