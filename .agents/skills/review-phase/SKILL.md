---
name: review-phase
description: >-
  Audits the current phase deliverables against RUTA rules, architecture boundaries, test results, and documentation synchronization before requesting user approval.
  Use when the user invokes /review-phase or when completing a phase in docs/ROADMAP.md.
---

# Procedimiento: Revisar Fase (`/review-phase`)

> Nota: Implementado como Skill invocable en reemplazo del formato legado `.agents/workflows/*.md` deprecado por Antigravity.

## Pasos
1. Consultar los criterios de aceptación de la fase actual en `docs/ROADMAP.md`.
2. Auditar el código/documentación generada frente a `.agents/rules/*.md` (arquitectura, Spark, seguridad, diseño, reglas de juego, testing).
3. Ejecutar la suite de pruebas, build y verificaciones aplicables **después** del último cambio y capturar el resultado exacto.
4. Verificar sincronización de `docs/PROGRESS.md`, `docs/BACKLOG.md`, `docs/DECISION_LOG.md` y documentos técnicos afectados.
5. Presentar el informe de revisión con evidencia verificable, problemas conocidos y solicitud explícita de aprobación para cerrar la fase (sin avanzar automáticamente a la siguiente).
