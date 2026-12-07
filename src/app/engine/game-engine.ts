import { CARD_CATALOG, findMatchingSafetyForHazard } from './catalog/card-catalog';
import { CardCode, CardInstance } from './models/card.model';
import { GameState, MoveHistoryEntry, PlayerState } from './models/game.model';
import { RngFn } from './prng/prng';
import {
  canDrawFromDeck,
  canDrawFromDiscard,
  getValidHazardTargets,
  validateCardPlay
} from './rules/rule-validator';
import { calculatePlayerScore, rankIndividualPlayers } from './scoring/scoring-system';
import { advanceToNextTurn, drawTopFromPileWithReshuffle } from './turn-management/turn-manager';

export interface EngineActionResult {
  state: GameState;
  error?: string;
}

export function drawCard(
  state: GameState,
  source: 'deck' | 'discard',
  rng: RngFn = Math.random
): EngineActionResult {
  if (state.phase !== 'draw') {
    return { state, error: 'No es el momento de robar carta.' };
  }

  const actor = state.players[state.currentPlayerIndex];
  const history = [...state.history];

  if (source === 'discard') {
    if (!canDrawFromDiscard(state)) {
      return { state, error: 'No hay carta disponible en la pila de descartes.' };
    }
    const drawn = state.discardPile[0];
    const players = state.players.map((p, idx) =>
      idx === state.currentPlayerIndex ? { ...p, hand: [...p.hand, drawn] } : p
    );
    history.unshift({
      turnNumber: state.turnNumber,
      actorId: actor.id,
      actorName: actor.name,
      action: 'draw_discard',
      cardCode: drawn.code,
      summary: `${actor.name} tomó ${CARD_CATALOG[drawn.code].title} del descarte.`
    });
    return {
      state: {
        ...state,
        players,
        discardPile: state.discardPile.slice(1),
        phase: 'action',
        history: history.slice(0, 40)
      }
    };
  }

  if (!canDrawFromDeck(state)) {
    if (actor.hand.length === 0) {
      return handleExhaustedPlayerDraw(state);
    }
    return { state: { ...state, phase: 'action' } };
  }

  const drawRes = drawTopFromPileWithReshuffle(
    state.drawPile,
    state.discardPile,
    rng,
    state.turnNumber,
    actor.id,
    actor.name
  );

  if (drawRes.reshuffleEntry) {
    history.unshift(drawRes.reshuffleEntry);
  }

  if (!drawRes.card) {
    if (actor.hand.length === 0) {
      return handleExhaustedPlayerDraw({
        ...state,
        drawPile: drawRes.drawPile,
        discardPile: drawRes.discardPile,
        history: history.slice(0, 40)
      });
    }
    return {
      state: {
        ...state,
        drawPile: drawRes.drawPile,
        discardPile: drawRes.discardPile,
        phase: 'action',
        history: history.slice(0, 40)
      }
    };
  }

  const players = state.players.map((p, idx) =>
    idx === state.currentPlayerIndex ? { ...p, hand: [...p.hand, drawRes.card!] } : p
  );

  history.unshift({
    turnNumber: state.turnNumber,
    actorId: actor.id,
    actorName: actor.name,
    action: 'draw_deck',
    summary: `${actor.name} robó una carta del mazo.`
  });

  return {
    state: {
      ...state,
      players,
      drawPile: drawRes.drawPile,
      discardPile: drawRes.discardPile,
      phase: 'action',
      history: history.slice(0, 40)
    }
  };
}

export function playCard(
  state: GameState,
  cardId: string,
  targetPlayerId?: string
): EngineActionResult {
  const actor = state.players[state.currentPlayerIndex];
  const card = actor.hand.find((c) => c.id === cardId);
  if (!card) {
    return { state, error: 'La carta seleccionada no está en la mano activa.' };
  }

  const validation = validateCardPlay(state, actor, card, targetPlayerId);
  if (!validation.valid) {
    return { state, error: validation.reason ?? 'Jugada inválida.' };
  }

  const def = CARD_CATALOG[card.code];
  const removeFromActorHand = (p: PlayerState): CardInstance[] =>
    p.hand.filter((c) => c.id !== card.id);

  if (def.category === 'hazard') {
    const targetIndex = state.players.findIndex((p) => p.id === targetPlayerId);
    const target = state.players[targetIndex];
    const matchingSafety = findMatchingSafetyForHazard(card.code);
    const targetHasSafety =
      matchingSafety !== null && target.hand.some((c) => c.code === matchingSafety);

    const playersWithoutCard = state.players.map((p, idx) =>
      idx === state.currentPlayerIndex ? { ...p, hand: removeFromActorHand(p) } : p
    );

    if (targetHasSafety && matchingSafety) {
      return {
        state: {
          ...state,
          players: playersWithoutCard,
          consecutiveDiscards: 0,
          phase: 'reaction',
          pendingCoupFourre: {
            attackerId: actor.id,
            targetPlayerId: target.id,
            hazardCard: card,
            safetyCode: matchingSafety
          },
          history: prependHistory(state.history, {
            turnNumber: state.turnNumber,
            actorId: actor.id,
            actorName: actor.name,
            action: 'play',
            cardCode: card.code,
            targetPlayerId: target.id,
            targetPlayerName: target.name,
            summary: `${actor.name} lanzó ${def.title} contra ${target.name} (¡posible Coup Fourré!).`
          })
        }
      };
    }

    const updatedPlayers = applyHazardToPlayerList(playersWithoutCard, targetIndex, card.code);
    const nextState: GameState = {
      ...state,
      players: updatedPlayers,
      consecutiveDiscards: 0,
      history: prependHistory(state.history, {
        turnNumber: state.turnNumber,
        actorId: actor.id,
        actorName: actor.name,
        action: 'play',
        cardCode: card.code,
        targetPlayerId: target.id,
        targetPlayerName: target.name,
        summary: `${actor.name} aplicó ${def.title} a ${target.name}.`
      })
    };
    return { state: advanceToNextTurn(nextState) };
  }

  if (def.category === 'distance') {
    const km = def.distanceKm as 25 | 50 | 75 | 100 | 200;
    const nextKm = actor.distanceKm + km;
    const updatedActor: PlayerState = {
      ...actor,
      hand: removeFromActorHand(actor),
      distanceKm: nextKm,
      distanceCounts: {
        ...actor.distanceCounts,
        [km]: actor.distanceCounts[km] + 1
      }
    };
    updatedActor.score = calculatePlayerScore(updatedActor);

    const players = state.players.map((p, idx) =>
      idx === state.currentPlayerIndex ? updatedActor : p
    );

    const hasWon = state.ruleConfig.exactTargetKm
      ? nextKm === state.ruleConfig.targetKm
      : nextKm >= state.ruleConfig.targetKm;

    const history = [
      {
        turnNumber: state.turnNumber,
        actorId: actor.id,
        actorName: actor.name,
        action: hasWon ? ('win' as const) : ('play' as const),
        cardCode: card.code,
        summary: hasWon
          ? `¡${actor.name} completó ${nextKm} km y ganó la carrera!`
          : `${actor.name} avanzó ${km} km (total ${nextKm} km).`
      },
      ...state.history
    ].slice(0, 40);

    if (hasWon) {
      const scoredPlayers = players.map((p) => ({
        ...p,
        score: calculatePlayerScore(p, true, state.ruleConfig.targetKm)
      }));
      return {
        state: {
          ...state,
          players: scoredPlayers,
          consecutiveDiscards: 0,
          phase: 'finished',
          winnerId: actor.id,
          history
        }
      };
    }

    return { state: advanceToNextTurn({ ...state, players, consecutiveDiscards: 0, history }) };
  }

  if (def.category === 'remedy') {
    const updatedActor: PlayerState = {
      ...actor,
      hand: removeFromActorHand(actor),
      hasStarted: card.code === 'REM_GO' ? true : actor.hasStarted,
      drivePileTop: card.code === 'REM_END_LIMIT' ? actor.drivePileTop : card.code,
      speedLimitActive: card.code === 'REM_END_LIMIT' ? false : actor.speedLimitActive
    };
    const players = state.players.map((p, idx) =>
      idx === state.currentPlayerIndex ? updatedActor : p
    );
    const history = [
      {
        turnNumber: state.turnNumber,
        actorId: actor.id,
        actorName: actor.name,
        action: 'play' as const,
        cardCode: card.code,
        summary: `${actor.name} jugó ${def.title}.`
      },
      ...state.history
    ].slice(0, 40);

    return { state: advanceToNextTurn({ ...state, players, consecutiveDiscards: 0, history }) };
  }

  // Protección (Safety): inmunidad, cancelación de peligro activo y turno extra inmediato
  const updatedActor = applySafetyToPlayer(
    { ...actor, hand: removeFromActorHand(actor) },
    card.code,
    false
  );
  const players = state.players.map((p, idx) =>
    idx === state.currentPlayerIndex ? updatedActor : p
  );

  return {
    state: {
      ...state,
      players,
      consecutiveDiscards: 0,
      phase: 'draw',
      turnNumber: state.turnNumber + 1,
      history: prependHistory(state.history, {
        turnNumber: state.turnNumber,
        actorId: actor.id,
        actorName: actor.name,
        action: 'play',
        cardCode: card.code,
        summary: `${actor.name} activó protección ${def.title} (+${def.safetyPoints ?? 100} pts) y juega de nuevo.`
      })
    }
  };
}

export function resolveCoupFourre(
  state: GameState,
  accept: boolean,
  rng: RngFn = Math.random
): EngineActionResult {
  if (state.phase !== 'reaction' || !state.pendingCoupFourre) {
    return { state, error: 'No hay jugada de Coup Fourré pendiente.' };
  }

  const offer = state.pendingCoupFourre;
  const targetIndex = state.players.findIndex((p) => p.id === offer.targetPlayerId);
  const target = state.players[targetIndex];

  if (!accept) {
    const players = applyHazardToPlayerList(state.players, targetIndex, offer.hazardCard.code);
    const hazardDef = CARD_CATALOG[offer.hazardCard.code];
    const nextState: GameState = {
      ...state,
      players,
      pendingCoupFourre: null,
      history: prependHistory(state.history, {
        turnNumber: state.turnNumber,
        actorId: target.id,
        actorName: target.name,
        action: 'play',
        cardCode: offer.hazardCard.code,
        summary: `${target.name} recibió ${hazardDef.title} (no respondió Coup Fourré).`
      })
    };
    return { state: advanceToNextTurn(nextState) };
  }

  const safetyCardIndex = target.hand.findIndex((c) => c.code === offer.safetyCode);
  if (safetyCardIndex === -1) {
    return { state, error: 'La protección para Coup Fourré ya no está en la mano.' };
  }

  const handWithoutSafety = target.hand.filter((_, idx) => idx !== safetyCardIndex);
  let nextTarget = applySafetyToPlayer(
    { ...target, hand: handWithoutSafety },
    offer.safetyCode,
    true
  );

  // El ataque cancelado va al descarte y luego se repone 1 carta (MIB01 pág. 7)
  let nextDiscard = [offer.hazardCard, ...state.discardPile];
  const refill = drawTopFromPileWithReshuffle(
    state.drawPile,
    nextDiscard,
    rng,
    state.turnNumber,
    target.id,
    target.name
  );

  if (refill.card) {
    nextTarget = { ...nextTarget, hand: [...nextTarget.hand, refill.card] };
  }

  const players = state.players.map((p, idx) => (idx === targetIndex ? nextTarget : p));
  const safetyDef = CARD_CATALOG[offer.safetyCode];
  const history = [...state.history];
  if (refill.reshuffleEntry) {
    history.unshift(refill.reshuffleEntry);
  }
  history.unshift({
    turnNumber: state.turnNumber,
    actorId: target.id,
    actorName: target.name,
    action: 'coup_fourre',
    cardCode: offer.safetyCode,
    summary: `¡COUP FOURRÉ! ${target.name} anuló el ataque con ${safetyDef.title} (+${safetyDef.coupFourrePoints ?? 200} pts) y toma el turno.`
  });

  return {
    state: {
      ...state,
      players,
      drawPile: refill.drawPile,
      discardPile: refill.discardPile,
      consecutiveDiscards: 0,
      pendingCoupFourre: null,
      currentPlayerIndex: targetIndex,
      turnNumber: state.turnNumber + 1,
      phase: 'draw',
      history: history.slice(0, 40)
    }
  };
}

export function discardCard(state: GameState, cardId: string): EngineActionResult {
  if (state.phase !== 'action') {
    return { state, error: 'Solo puedes descartar después de robar.' };
  }

  const actor = state.players[state.currentPlayerIndex];
  const card = actor.hand.find((c) => c.id === cardId);
  if (!card) {
    return { state, error: 'Carta no encontrada en mano.' };
  }

  const players = state.players.map((p, idx) =>
    idx === state.currentPlayerIndex
      ? { ...p, hand: p.hand.filter((c) => c.id !== card.id) }
      : p
  );

  const nextDiscardPile = [card, ...state.discardPile];
  const nextConsecutive = state.consecutiveDiscards + 1;
  const history = prependHistory(state.history, {
    turnNumber: state.turnNumber,
    actorId: actor.id,
    actorName: actor.name,
    action: 'discard',
    cardCode: card.code,
    summary: `${actor.name} descartó ${CARD_CATALOG[card.code].title}.`
  });

  // Cierre limpio si se completan 2 rondas completas de solo descartes tras agotar el mazo
  if (state.drawPile.length === 0 && nextConsecutive >= state.players.length * 2) {
    const ranked = rankIndividualPlayers(players);
    const leader = ranked[0];
    return {
      state: {
        ...state,
        players,
        discardPile: nextDiscardPile,
        consecutiveDiscards: nextConsecutive,
        phase: 'finished',
        winnerId: leader?.id ?? null,
        history: prependHistory(history, {
          turnNumber: state.turnNumber,
          actorId: leader?.id ?? actor.id,
          actorName: leader?.name ?? actor.name,
          action: 'win',
          summary: `Sin jugadas disponibles tras agotar el mazo. Lidera ${leader?.name} con ${leader?.distanceKm} km (${leader?.score} pts).`
        })
      }
    };
  }

  return {
    state: advanceToNextTurn({
      ...state,
      players,
      discardPile: nextDiscardPile,
      consecutiveDiscards: nextConsecutive,
      history
    })
  };
}

export function chooseBotAction(state: GameState): {
  type: 'draw_deck' | 'draw_discard' | 'play' | 'discard' | 'coup_fourre';
  cardId?: string;
  targetPlayerId?: string;
} {
  if (state.phase === 'reaction' && state.pendingCoupFourre) {
    return { type: 'coup_fourre' };
  }

  const actor = state.players[state.currentPlayerIndex];
  if (state.phase === 'draw') {
    if (canDrawFromDiscard(state)) {
      const topDiscard = state.discardPile[0];
      const checkIfDrawn = validateCardPlay(
        { ...state, phase: 'action' },
        actor,
        topDiscard
      );
      if (checkIfDrawn.valid && CARD_CATALOG[topDiscard.code].category !== 'hazard') {
        return { type: 'draw_discard' };
      }
    }
    return { type: 'draw_deck' };
  }

  // Prioridad: Protecciones -> Remedio -> Mayor Distancia -> Peligro al líder -> Descarte
  for (const card of actor.hand) {
    if (CARD_CATALOG[card.code].category === 'safety' && validateCardPlay(state, actor, card).valid) {
      return { type: 'play', cardId: card.id };
    }
  }

  for (const card of actor.hand) {
    if (CARD_CATALOG[card.code].category === 'remedy' && validateCardPlay(state, actor, card).valid) {
      return { type: 'play', cardId: card.id };
    }
  }

  const validDistances = actor.hand
    .filter(
      (c) =>
        CARD_CATALOG[c.code].category === 'distance' && validateCardPlay(state, actor, c).valid
    )
    .sort((a, b) => (CARD_CATALOG[b.code].distanceKm ?? 0) - (CARD_CATALOG[a.code].distanceKm ?? 0));
  if (validDistances.length > 0) {
    return { type: 'play', cardId: validDistances[0].id };
  }

  const opponentsByDistance = [...state.players]
    .filter((p) => p.id !== actor.id)
    .sort((a, b) => b.distanceKm - a.distanceKm);

  for (const card of actor.hand) {
    if (CARD_CATALOG[card.code].category !== 'hazard') {
      continue;
    }
    const validTargetIds = getValidHazardTargets(state, actor.id, card.code);
    const leaderTarget = opponentsByDistance.find((opp) => validTargetIds.includes(opp.id));
    if (leaderTarget) {
      return { type: 'play', cardId: card.id, targetPlayerId: leaderTarget.id };
    }
  }

  const discardCandidate = pickSmartBotDiscard(actor.hand);
  return { type: 'discard', cardId: discardCandidate.id };
}

function handleExhaustedPlayerDraw(state: GameState): EngineActionResult {
  const nextWithCards = state.players.findIndex(
    (p, idx) => idx !== state.currentPlayerIndex && p.hand.length > 0
  );
  if (nextWithCards === -1) {
    const ranked = rankIndividualPlayers(state.players);
    const winner = ranked[0];
    return {
      state: {
        ...state,
        phase: 'finished',
        winnerId: winner?.id ?? null,
        history: prependHistory(state.history, {
          turnNumber: state.turnNumber,
          actorId: winner?.id ?? state.players[0].id,
          actorName: winner?.name ?? state.players[0].name,
          action: 'win',
          summary: `Mazo y manos agotados. Gana ${winner?.name} con ${winner?.distanceKm} km (${winner?.score} pts).`
        })
      }
    };
  }

  // Buscar el siguiente jugador en orden horario que aún tenga cartas
  const count = state.players.length;
  let targetIdx = (state.currentPlayerIndex + 1) % count;
  for (let step = 0; step < count; step++) {
    const idx = (state.currentPlayerIndex + 1 + step) % count;
    if (state.players[idx].hand.length > 0) {
      targetIdx = idx;
      break;
    }
  }
  return { state: advanceToNextTurn(state, targetIdx) };
}

function pickSmartBotDiscard(hand: readonly CardInstance[]): CardInstance {
  const hazard = hand.find((c) => CARD_CATALOG[c.code].category === 'hazard');
  if (hazard) {
    return hazard;
  }
  const smallDist = [...hand]
    .filter((c) => CARD_CATALOG[c.code].category === 'distance')
    .sort((a, b) => (CARD_CATALOG[a.code].distanceKm ?? 0) - (CARD_CATALOG[b.code].distanceKm ?? 0))[0];
  return smallDist ?? hand[0];
}

function applyHazardToPlayerList(
  players: readonly PlayerState[],
  targetIndex: number,
  hazardCode: CardCode
): PlayerState[] {
  return players.map((p, idx) => {
    if (idx !== targetIndex) {
      return p;
    }
    if (hazardCode === 'HAZ_SPEED_LIMIT') {
      return { ...p, speedLimitActive: true };
    }
    return { ...p, drivePileTop: hazardCode };
  });
}

function applySafetyToPlayer(
  player: PlayerState,
  safetyCode: CardCode,
  isCoupFourre: boolean
): PlayerState {
  const def = CARD_CATALOG[safetyCode];
  const cancelsDrive =
    player.drivePileTop !== null && Boolean(def.protectsAgainst?.includes(player.drivePileTop));
  const cancelsLimit =
    player.speedLimitActive && Boolean(def.protectsAgainst?.includes('HAZ_SPEED_LIMIT'));

  const nextPlayer: PlayerState = {
    ...player,
    hasStarted: safetyCode === 'SAF_EMERGENCY' ? true : player.hasStarted,
    drivePileTop: cancelsDrive ? null : player.drivePileTop,
    speedLimitActive: cancelsLimit ? false : player.speedLimitActive,
    safeties: [...player.safeties, { code: safetyCode, isCoupFourre }]
  };
  nextPlayer.score = calculatePlayerScore(nextPlayer);
  return nextPlayer;
}

function prependHistory(
  history: readonly MoveHistoryEntry[],
  entry: MoveHistoryEntry
): MoveHistoryEntry[] {
  return [entry, ...history].slice(0, 40);
}
