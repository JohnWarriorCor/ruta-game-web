---
trigger: model_decision
description: "Aplicar al consultar, documentar, validar o implementar mecánicas, cartas, turnos, ataques, remedios, protecciones, Coup Fourré o puntuación de RUTA."
---

# Regla: Reglamento y Fidelidad Documental del Juego

1. **Modalidad exclusivamente individual (2 a 6 jugadores):** Prohibido implementar equipos, alianzas o turnos compartidos.
2. **Fidelidad documental:**
   - Respetar el reglamento colombiano de RUTA cuando exista en el proyecto.
   - `references/mib01_rules.pdf` (Mille Bornes MIB01) sirve únicamente para identificar mecánicas compartidas base; no constituye prueba de reglas exclusivas colombianas.
   - Prohibido inventar reglas o mezclar silenciosamente reglas de otras ediciones.
3. **Transparencia ante vacíos documentales:** Toda regla no respaldada por un reglamento colombiano documentado debe quedar parametrizada en `RuleConfig` y listada explícitamente como `[PENDIENTE DE CONFIRMAR]` en `docs/GAME_RULEBOOK.md`, `docs/GAME_CARD_CATALOG.md` y en los informes de entrega.
4. **Separación de motor:** Toda lógica de preparación, reparto, robo, jugada, descarte, validación, efectos, puntuación y victoria vive en `src/app/engine/` (TypeScript puro).
