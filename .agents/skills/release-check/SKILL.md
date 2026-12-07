---
name: release-check
description: >-
  Runs the pre-release verification checklist for RUTA covering Firebase Spark compliance, Security Rules, PWA build, tests, assets, and documentation before Firebase Hosting deployment.
  Use when the user invokes /release-check or prepares RUTA for production release in Phase 6.
---

# Procedimiento: Verificación de Lanzamiento (`/release-check`)

> Nota: Implementado como Skill invocable en reemplazo del formato legado `.agents/workflows/*.md` deprecado por Antigravity.

## Pasos
1. Confirmar que todas las fases 0 a 5 estén cerradas y aprobadas en `docs/PROGRESS.md`.
2. Verificar cumplimiento estricto de Firebase Spark (`firebase.json`, ausencia de Cloud Functions/Storage, reglas Firestore y RTDB revisadas).
3. Ejecutar suite completa de pruebas (`Vitest` / tests Angular), lint/typecheck y build de producción PWA (`ng build`).
4. Comprobar assets estáticos (cartas SVG, fuentes, sonidos, manifiesto PWA e íconos) y ausencia de emojis como ilustraciones definitivas de cartas.
5. Revisar responsividad landscape-first y portrait, accesibilidad básica y consola sin errores críticos.
6. Documentar resultados en `docs/PROGRESS.md` y solicitar aprobación final antes de ejecutar `firebase deploy --only hosting,firestore:rules,database`.
