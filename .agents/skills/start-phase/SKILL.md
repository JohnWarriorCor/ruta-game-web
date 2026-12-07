---
name: start-phase
description: >-
  Interactive procedure to kick off a development phase in RUTA cleanly, verifying prerequisites, pending decisions, and phase acceptance criteria before coding.
  Use when the user invokes /start-phase or asks to begin a new phase from docs/ROADMAP.md.
---

# Procedimiento: Iniciar Fase (`/start-phase`)

> Nota: Implementado como Skill invocable en reemplazo del formato legado `.agents/workflows/*.md` deprecado por Antigravity.

## Pasos
1. Leer `AGENTS.md`, `docs/PROGRESS.md`, `docs/BACKLOG.md`, `docs/DECISION_LOG.md` y `docs/ROADMAP.md`.
2. Confirmar que la fase anterior esté cerrada y aprobada por el usuario. Si no hay aprobación explícita, detenerse y solicitarla.
3. Revisar los prerequisitos y bloqueadores de la fase a iniciar (por ejemplo, reglas `[PENDIENTE DE CONFIRMAR]` antes de Fase 2, o compatibilidad de versiones antes de Fase 1).
4. Presentar al usuario un plan breve de la fase: objetivo, alcance exacto, archivos previstos, pruebas planificadas y cualquier decisión abierta que requiera confirmación previa.
5. Una vez confirmado, actualizar `docs/PROGRESS.md` indicando el inicio de la fase activa y comenzar la ejecución incremental.
