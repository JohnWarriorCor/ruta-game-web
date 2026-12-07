---
trigger: model_decision
description: "Aplicar al planificar, escribir o ejecutar pruebas unitarias, de integración o de verificación de reglas y componentes en RUTA."
---

# Regla: Pruebas y Verificación de Calidad

1. **Framework de pruebas:** Vitest (o solución oficialmente compatible con la versión de Angular instalada en Fase 1 y documentada en `docs/DECISION_LOG.md`).
2. **Prioridad de cobertura:**
   - El motor de reglas puro (`engine/`) debe contar con pruebas unitarias exhaustivas para cada carta, precondición, ataque, remedio, protección, Coup Fourré, rebaraje, límite de cartas de 200 km, condición de victoria y puntuación.
   - Cobertura explícita de escenarios para 2, 3, 4, 5 y 6 jugadores individuales.
3. **Disciplina de verificación:**
   - Ejecutar la suite pertinente después de cada cambio relevante.
   - Corregir fallos antes de declarar una tarea terminada.
   - Prohibido reportar pruebas como pasadas si no se ejecutaron después de la última edición o si hubo casos omitidos/relajados sin declararlo explícitamente.
4. **Ubicación:** Pruebas del motor y de integración organizadas bajo `tests/` (y/o specs acoplados según convención aprobada en Fase 1).
