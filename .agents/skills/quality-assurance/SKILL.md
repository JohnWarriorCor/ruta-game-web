---
name: quality-assurance
description: >-
  Defines verification checklists, test execution discipline, edge-case coverage, and acceptance validation for RUTA.
  Use when writing tests, verifying a completed task, or auditing phase acceptance criteria.
---

# Skill: Aseguramiento de Calidad (QA)

## Propósito
Garantizar que ninguna funcionalidad o fase se considere terminada sin pruebas ejecutadas, reproducibles y alineadas con los criterios de aceptación.

## Procedimiento
1. Revisar `.agents/rules/testing.md` y los criterios de aceptación de la fase actual en `docs/ROADMAP.md`.
2. Verificar cobertura mínima según la capa modificada:
   - `engine/`: pruebas unitarias puras con Vitest (casos válidos, inválidos y borde para 2–6 jugadores).
   - `features/` / `core/`: pruebas de componentes/servicios clave, compilación `ng build` y linting/typecheck.
   - Firebase: validación de reglas y contratos de esquema.
3. Ejecutar los comandos reales de prueba y build después de la **última** edición.
4. Registrar comandos exactos, alcance y resultados reales en `docs/PROGRESS.md` (nunca extrapolar ni omitir fallos).
