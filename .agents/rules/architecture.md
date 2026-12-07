---
trigger: always_on
---

# Regla: Arquitectura de Software (RUTA)

1. **Separación estricta de capas y módulos:**
   - `engine/` (motor puro TypeScript, 0 dependencias de Angular, DOM, GSAP ni servicios externos):
     - `catalog/`: catálogo de cartas e identificación de recursos asociados.
     - `rules/`: validaciones de jugadas, efectos, restricciones y condiciones de victoria.
     - `player-management/`: gestión de 2 a 6 participantes individuales (sin equipos).
     - `turn-management/`: orden horario, fases de turno, robo, jugada/descarte, turnos extra y Coup Fourré.
     - `scoring/`: cálculo de puntuación individual.
     - `game-state/` y `game-engine/`: estado inmutable y transiciones deterministas con PRNG inyectable.
   - `core/`: `AssetManagementService` (rutas reales `img/*.png` y SVGs de respaldo), persistencia local (`localStorage`) y `GameSessionService` basado en Angular Signals.
   - `features/`: `home`, `setup` (configuración individual 2–6), `table` (mesa física), `rules` y `about`.
   - `shared/`: componentes de presentación puros (`GameCardComponent`, etc.) sin lógica de negocio de reglas.
2. **Prohibido agregar infraestructura innecesaria:** No agregar Firebase, backend ni servicios externos no autorizados; conservar el stack Angular 21 existente.
3. **Cero duplicación:** No duplicar validaciones de reglas en componentes de UI; la UI consulta al motor vía `GameSessionService`.
