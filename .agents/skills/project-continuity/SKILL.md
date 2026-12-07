---
name: project-continuity
description: >-
  Maintains permanent project memory across sessions by updating PROGRESS.md, BACKLOG.md, and DECISION_LOG.md accurately.
  Use at the start or end of any task, phase, or architectural decision.
---

# Skill: Continuidad y Memoria del Proyecto

## Propósito
Asegurar que cualquier agente en una sesión futura pueda retomar RUTA exactamente donde quedó sin depender del historial del chat.

## Procedimiento
1. **Al iniciar cualquier sesión/tarea:**
   - Leer `AGENTS.md`.
   - Leer `docs/PROGRESS.md`, `docs/BACKLOG.md` y `docs/DECISION_LOG.md`.
2. **Durante el trabajo:**
   - Respetar el alcance de la fase activa; registrar ideas o hallazgos fuera de alcance en `docs/BACKLOG.md` sin implementarlos prematuramente.
3. **Al cerrar una tarea o fase:**
   - Actualizar `docs/PROGRESS.md` (fase actual, fecha, terminado, archivos tocados, pruebas ejecutadas, resultado, problemas conocidos, próximo paso).
   - Actualizar `docs/BACKLOG.md` (estado, prioridades, dependencias, nuevos pendientes o errores detectados).
   - Añadir nuevas entradas en `docs/DECISION_LOG.md` con ID incremental (`DEC-XXX`), sin borrar ni alterar decisiones históricas.
