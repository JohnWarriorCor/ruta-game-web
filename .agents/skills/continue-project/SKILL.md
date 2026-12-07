---
name: continue-project
description: >-
  Resumes RUTA development in a fresh session without relying on chat history by loading permanent context, inspecting workspace state, and aligning on the next step.
  Use when the user invokes /continue-project or starts a new session on the repository.
---

# Procedimiento: Continuar Proyecto (`/continue-project`)

> Nota: Implementado como Skill invocable en reemplazo del formato legado `.agents/workflows/*.md` deprecado por Antigravity.

## Pasos
1. Leer `AGENTS.md` y las reglas en `.agents/rules/`.
2. Leer `docs/PROGRESS.md`, `docs/BACKLOG.md` y las entradas recientes de `docs/DECISION_LOG.md`.
3. Inspeccionar el estado actual del workspace (`git status` cuando exista repositorio Git, árbol de archivos relevantes y estado de dependencias).
4. Verificar que no existan inconsistencias entre la documentación y el código/archivos presentes.
5. Resumir brevemente al usuario: fase actual, último hito completado, bloqueadores/pendientes críticos y propuesta concreta del siguiente paso autorizado.
