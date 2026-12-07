# Suite de Pruebas — RUTA

Esta carpeta alojará las pruebas automatizadas del proyecto a partir de la **Fase 1** y **Fase 2**, utilizando **Vitest** (o la solución oficial compatible con la versión estable de Angular elegida y documentada en `docs/DECISION_LOG.md`).

## Estructura Planificada
- `tests/engine/`: Pruebas unitarias puras del motor de reglas (`src/app/engine/`): mazo, barajado determinista, turnos, ataques, remedios, protecciones, Coup Fourré, límite de 200 km, rebaraje, puntuación y escenarios para 2–6 jugadores individuales.
- `tests/integration/`: Pruebas de integración del protocolo de sincronización, adaptadores de sesión y reglas de seguridad.
- `tests/ui/`: Pruebas de componentes clave y accesibilidad/estados visuales.

> En Fase 0 no se instalan dependencias ni se ejecuta código ejecutable.
