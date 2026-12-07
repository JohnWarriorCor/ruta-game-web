import { CARD_CATALOG } from '../catalog/card-catalog';
import { CardCode, CardInstance } from '../models/card.model';
import { GameState, MoveValidation, PlayerState, RuleConfig } from '../models/game.model';

export function hasActiveDriveHazard(player: PlayerState): boolean {
  if (!player.drivePileTop) {
    return false;
  }
  return CARD_CATALOG[player.drivePileTop].category === 'hazard';
}

export function hasSafety(player: PlayerState, safetyCode: CardCode): boolean {
  return player.safeties.some((s) => s.code === safetyCode);
}

export function isImmuneToHazard(player: PlayerState, hazardCode: CardCode): boolean {
  return player.safeties.some((s) => CARD_CATALOG[s.code].protectsAgainst?.includes(hazardCode));
}

export function canDrawFromDeck(state: GameState): boolean {
  return state.phase === 'draw' && (state.drawPile.length > 0 || state.discardPile.length > 0);
}

export function canDrawFromDiscard(state: GameState): boolean {
  return (
    state.phase === 'draw' &&
    state.ruleConfig.allowDrawFromDiscard &&
    state.discardPile.length > 0
  );
}

export function validateCardPlay(
  state: GameState,
  actor: PlayerState,
  card: CardInstance,
  targetPlayerId?: string
): MoveValidation {
  if (state.phase !== 'action') {
    return { valid: false, reason: 'Debes robar una carta antes de jugar.' };
  }

  const def = CARD_CATALOG[card.code];
  switch (def.category) {
    case 'distance':
      return validateDistancePlay(actor, card.code, state.ruleConfig);
    case 'remedy':
      return validateRemedyPlay(actor, card.code);
    case 'safety':
      return { valid: true };
    case 'hazard':
      return validateHazardPlay(state, actor, card.code, targetPlayerId);
  }
}

export function getValidHazardTargets(
  state: GameState,
  attackerId: string,
  hazardCode: CardCode
): string[] {
  return state.players
    .filter((candidate) => candidate.id !== attackerId)
    .filter((candidate) => checkHazardTarget(candidate, hazardCode, state.ruleConfig).valid)
    .map((candidate) => candidate.id);
}

function validateDistancePlay(
  actor: PlayerState,
  cardCode: CardCode,
  config: RuleConfig
): MoveValidation {
  const def = CARD_CATALOG[cardCode];
  const km = def.distanceKm ?? 0;

  if (!actor.hasStarted) {
    return { valid: false, reason: 'Primero debes jugar Arranque o Vehículo de Emergencia.' };
  }

  if (hasActiveDriveHazard(actor)) {
    return { valid: false, reason: 'Debes resolver tu peligro activo antes de avanzar.' };
  }

  if (actor.speedLimitActive && km > 50) {
    return { valid: false, reason: 'Con Límite de 50 km/h solo puedes jugar cartas de 25 o 50 km.' };
  }

  if (km === 200 && actor.distanceCounts[200] >= config.max200CardsPerPlayer) {
    return {
      valid: false,
      reason: `Solo se permiten ${config.max200CardsPerPlayer} cartas de 200 km por jugador.`
    };
  }

  if (config.exactTargetKm && actor.distanceKm + km > config.targetKm) {
    return {
      valid: false,
      reason: `Esta carta superaría la meta exacta de ${config.targetKm} km.`
    };
  }

  return { valid: true };
}

function validateRemedyPlay(actor: PlayerState, cardCode: CardCode): MoveValidation {
  if (cardCode === 'REM_GO') {
    if (!actor.hasStarted || actor.drivePileTop === 'HAZ_STOP') {
      return { valid: true };
    }
    return { valid: false, reason: 'Ya estás en marcha y no tienes Semáforo en Rojo activo.' };
  }

  if (cardCode === 'REM_END_LIMIT') {
    if (actor.speedLimitActive) {
      return { valid: true };
    }
    return { valid: false, reason: 'No tienes un Límite de Velocidad activo.' };
  }

  const fixes = CARD_CATALOG[cardCode].fixesHazard;
  if (fixes && actor.drivePileTop === fixes) {
    return { valid: true };
  }

  return { valid: false, reason: 'No corresponde al peligro activo en tu zona de marcha.' };
}

function validateHazardPlay(
  state: GameState,
  attacker: PlayerState,
  hazardCode: CardCode,
  targetPlayerId?: string
): MoveValidation {
  const validTargets = getValidHazardTargets(state, attacker.id, hazardCode);
  if (validTargets.length === 0) {
    return { valid: false, reason: 'Ningún rival puede recibir este peligro en este momento.' };
  }

  if (!targetPlayerId) {
    return {
      valid: false,
      requiresTarget: true,
      validTargetIds: validTargets,
      reason: 'Selecciona el piloto rival al que deseas aplicar este peligro.'
    };
  }

  const target = state.players.find((p) => p.id === targetPlayerId);
  if (!target || target.id === attacker.id) {
    return { valid: false, reason: 'Objetivo inválido.' };
  }

  const check = checkHazardTarget(target, hazardCode, state.ruleConfig);
  return check.valid ? { valid: true, validTargetIds: validTargets } : check;
}

function checkHazardTarget(
  target: PlayerState,
  hazardCode: CardCode,
  config: RuleConfig
): MoveValidation {
  if (isImmuneToHazard(target, hazardCode)) {
    return { valid: false, reason: `${target.name} cuenta con protección permanente contra este peligro.` };
  }

  if (config.requireStartBeforeHazard && !target.hasStarted) {
    return { valid: false, reason: `${target.name} aún no ha arrancado.` };
  }

  if (hazardCode === 'HAZ_SPEED_LIMIT') {
    if (target.speedLimitActive) {
      return { valid: false, reason: `${target.name} ya tiene un Límite de Velocidad activo.` };
    }
    return { valid: true };
  }

  if (hasActiveDriveHazard(target)) {
    return { valid: false, reason: `${target.name} ya tiene un peligro activo en su pila de marcha.` };
  }

  return { valid: true };
}
