---
name: ruta-architecture
description: >-
  Guides architectural decisions, module boundaries, dependency compatibility checks, and Angular standalone structure for RUTA.
  Use when scaffolding Angular modules, creating services, evaluating dependencies, or reviewing architectural alignment.
---

# Skill: Arquitectura de RUTA

## Propósito
Mantener la separación limpia entre motor de juego puro (`engine/`), servicios transversales (`core/`), funcionalidades (`features/`), componentes compartidos (`shared/`) e infraestructura Firebase Spark.

## Procedimiento
1. Leer `AGENTS.md`, `docs/ARCHITECTURE.md` y `docs/DECISION_LOG.md` antes de crear carpetas, servicios o dependencias.
2. Verificar que toda nueva dependencia sea estrictamente necesaria y compatible con Node `v22.19.0` y la versión de Angular instalada.
3. Confirmar que el código de `engine/` no importe `@angular/*`, `firebase/*`, `gsap` ni APIs del DOM.
4. Confirmar que la UI utilice Standalone Components y Angular Signals, evitando estado mutable disperso o servicios duplicados.
5. Documentar cualquier cambio estructural en `docs/ARCHITECTURE.md` y toda decisión relevante en `docs/DECISION_LOG.md`.
