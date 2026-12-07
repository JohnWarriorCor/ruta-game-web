---
name: game-engine
description: >-
  Guides the rule verification, card catalog modeling, and pure TypeScript state machine implementation for RUTA.
  Use when reviewing Mille Bornes reference rules, resolving pending rule decisions, or designing/implementing game engine logic.
---

# Skill: Motor de Reglas de RUTA

## Propósito
Garantizar que el motor de RUTA sea fiel al reglamento verificado, determinista, libre de reglas inventadas y completamente bloqueado ante ambigüedades críticas hasta su aprobación.

## Procedimiento
1. Consultar `references/reference-notes.md`, `docs/GAME_RULEBOOK.md` y `docs/GAME_CARD_CATALOG.md`.
2. Verificar si existen ítems `[PENDIENTE DE CONFIRMAR]` que afecten la mecánica solicitada.
   - Si afectan el motor definitivo de Fase 2, **detener la implementación**, explicar la ambigüedad al usuario y proponer opciones para aprobación.
3. Modelar transiciones mediante funciones puras `(state, action) => { nextState, events } | ValidationError`.
4. Separar claramente en el estado de cada jugador:
   - `drivePile` (arranque, ataques y remedios de circulación)
   - `speedLimitPile` (límite 50 y fin de límite)
   - `distanceCards` (ordenadas/agrupadas por valor, controlando máximo 2 cartas de 200 km)
   - `safetyArea` (protecciones normales vs. `coupFourre` marcadas horizontalmente)
5. Cubrir cada nueva regla con pruebas unitarias deterministas en `tests/` antes de integrarla con la UI o Firebase.
