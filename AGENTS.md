# AGENTS.md — Contexto Permanente del Proyecto RUTA

## 1. Qué es RUTA
**RUTA** (*¡Colombia sobre ruedas!*) es un videojuego web estratégico de cartas inspirado en la cultura, geografía, carreteras, señalización vial, paisajes andinos y vehículos clásicos de **Colombia**, con estética retro de juego de mesa tradicional.

- **Modalidad exclusiva:** Individual (sin equipos, sin alianzas, sin turnos compartidos) para **2 a 6 participantes**.
- **Orientación principal:** **landscape** (escritorio y tablet primero, adaptable a móviles).
- **Instalable como PWA** y con persistencia local de partidas y configuraciones.

## 2. Reglas Permanentes del Proyecto (Obligatorias)
1. **Identidad colombiana auténtica:** RUTA representa un juego colombiano (carreteras, señalización vial, cordilleras, destinos y vehículos característicos de Colombia), sin ser una caricatura turística ni un juego genérico extranjero.
2. **Modalidad exclusivamente individual:** Prohibido implementar equipos, alianzas o turnos compartidos.
3. **Participantes permitidos:** Mínimo **2** y máximo **6** jugadores individuales; cada uno con sus cartas, progreso, puntuación y zona de juego propia.
4. **Prioridad absoluta a los recursos gráficos originales del usuario:** Usar siempre los archivos reales existentes en `img/` (`img/portada.png`, cartas prediseñadas en `img/*.png`).
5. **Portada principal original:** `img/portada.png` es el elemento visual principal de la pantalla de inicio, conservando proporción original (`3:2`), sin redibujar, sustituir ni recortar información importante.
6. **Prohibido reemplazar imágenes originales** por recursos genéricos, fotos de stock, emojis o imágenes generadas.
7. **Fidelidad documental de reglas:** No inventar reglas ni mezclar silenciosamente reglas de otras ediciones. Consultar `references/mib01_rules.pdf` solo como referencia mecánica compartida, nunca como prueba de un reglamento colombiano no documentado; documentar y consultar al usuario ante cualquier regla faltante.
8. **Sin modalidades por equipos:** Ni en reglas, ni en UI, ni en motor.
9. **Estética retro de juego de mesa:** Papel sutil, bordes decorativos, paleta oficial (`#253D36`, `#E9D8B5`, `#BD4938`, `#D9A441`, `#344E69`, `#423B32`) y tipografías `Bree Serif`, `Roboto Condensed`, `Nunito Sans`.
10. **Prioridad landscape:** Diseñar la mesa primero para horizontal (escritorio y tablet) y adaptar limpiamente a móvil.
11. **Estabilidad arquitectónica:** Conservar Angular 21 (Standalone + Signals + Router), TypeScript estricto, SCSS, Tailwind CSS, PrimeNG, Font Awesome, GSAP y Vitest. No reconstruir desde cero ni agregar Firebase, backend ni servicios externos innecesarios sin autorización expresa.
12. **Coherencia visual y funcional:** Mantener separación estricta entre motor puro (`engine/`), estado de partida, gestión de jugadores/turnos/puntuación, gestión de assets y UI.

## 3. Arquitectura de Módulos
- `src/app/engine/`: Motor puro en TypeScript (`models`, `catalog`, `rules`, `player-management`, `turn-management`, `scoring`, `game-state`, `game-engine`), 0 dependencias de Angular/DOM/GSAP.
- `src/app/core/`: Gestión de assets (`AssetManagementService`), persistencia local (`LocalStorage`) y adaptador reactivo de sesión (`GameSessionService` con Angular Signals).
- `src/app/features/`: Pantallas (`home`, `setup`, `table`, `rules`, `about`) con carga diferida.
- `src/app/shared/`: Componentes UI reutilizables (`GameCardComponent`, `CardArtworkComponent`, `VehicleAvatarComponent`, etc.) sin lógica de reglas.
- `img/`: Recursos gráficos originales del usuario servidos directamente en `/img/`.

## 4. Documentación y Memoria Permanente
- Visión y requisitos: `docs/PROJECT_OVERVIEW.md`, `docs/PRODUCT_REQUIREMENTS.md`
- Reglas y cartas: `references/reference-notes.md`, `docs/GAME_RULEBOOK.md`, `docs/GAME_CARD_CATALOG.md`
- Arquitectura y diseño: `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`
- Continuidad: `docs/ROADMAP.md`, `docs/DECISION_LOG.md`, `docs/PROGRESS.md`, `docs/BACKLOG.md`

## 5. Reglas de Trabajo del Agente
1. Leer `AGENTS.md`, `.agents/rules/`, `docs/PROGRESS.md`, `docs/BACKLOG.md` y `docs/DECISION_LOG.md` al iniciar.
2. Inspeccionar el código y los recursos gráficos existentes antes de modificar.
3. No duplicar lógica ni reemplazar recursos originales del usuario.
4. Ejecutar pruebas unitarias (`npx ng test --watch=false`) y compilación (`npx ng build`) tras cambios relevantes, corrigiendo fallos antes de informar cierre.
5. Mantener `PROGRESS.md`, `BACKLOG.md` y `DECISION_LOG.md` sincronizados con la realidad verificada.
