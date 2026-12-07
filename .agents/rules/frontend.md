---
trigger: model_decision
description: "Aplicar al trabajar en componentes Angular, routing, Signals, estilos SCSS/Tailwind/PrimeNG, animaciones GSAP/CSS, Font Awesome o configuración PWA."
---

# Regla: Frontend Angular, Estilos, Animaciones y PWA

1. **Angular moderno obligatorio:**
   - Usar Angular (versión estable más reciente compatible), TypeScript estricto, **Standalone Components**, **Angular Signals** (`signal`, `computed`, `effect`) y **Angular Router** con carga diferida (`loadComponent`/`loadChildren`).
   - Evitar NgModules innecesarios y patrones obsoletos.
2. **Estilos y librerías UI:**
   - Usar **SCSS** y **Tailwind CSS** de forma coherente con los tokens de `docs/DESIGN_SYSTEM.md`.
   - Usar **PrimeNG** únicamente cuando aporte valor real (modales complejos, diálogos accesibles, selectores, toasts), nunca para forzar estética genérica que rompa la identidad retro de RUTA.
   - Usar **Font Awesome** para iconografía de interfaz.
3. **Animaciones:**
   - **GSAP** para animaciones complejas o coreografiadas (reparto, robo, desplazamiento de cartas hacia pilas, Coup Fourré, celebración de meta).
   - **CSS** para transiciones simples (hover, focus, elevación, estados de botones).
   - Prohibido incorporar Phaser o PixiJS en la versión 1.
4. **PWA y Responsividad:**
   - Configurar Angular Service Worker para instalabilidad PWA y caché segura de assets estáticos (cuidando no cachear indebidamente datos vivos de Firebase).
   - Diseñar **landscape-first** y adaptar limpiamente a pantallas verticales en móviles sin ocultar acciones esenciales de turno.
