import { DEFAULT_DECK_COUNTS } from '../catalog/card-catalog';
import { GameState, PlayerSetupInput, RuleConfig } from '../models/game.model';
import { createDeck } from '../catalog/card-catalog';
import { INITIAL_HAND_SIZE, createIndividualPlayers } from '../player-management/player-manager';
import { RngFn } from '../prng/prng';

export const DEFAULT_RULE_CONFIG: RuleConfig = {
  targetKm: 1000,
  max200CardsPerPlayer: 2,
  exactTargetKm: false,
  allowDrawFromDiscard: false,
  requireStartBeforeHazard: false,
  deckCounts: DEFAULT_DECK_COUNTS
};

export function createInitialGameState(
  playerInputs: readonly PlayerSetupInput[],
  ruleOverrides: Partial<RuleConfig> = {},
  rng: RngFn = Math.random,
  gameId = `ruta-${Date.now()}`
): GameState {
  const ruleConfig: RuleConfig = {
    ...DEFAULT_RULE_CONFIG,
    ...ruleOverrides,
    deckCounts: ruleOverrides.deckCounts ?? DEFAULT_RULE_CONFIG.deckCounts
  };

  const players = createIndividualPlayers(playerInputs);
  const deck = createDeck(ruleConfig.deckCounts, rng);

  let cursor = 0;
  const dealtPlayers = players.map((player) => {
    const hand = deck.slice(cursor, cursor + INITIAL_HAND_SIZE);
    cursor += INITIAL_HAND_SIZE;
    return { ...player, hand };
  });

  const drawPile = deck.slice(cursor);

  return {
    id: gameId,
    createdAt: Date.now(),
    ruleConfig,
    players: dealtPlayers,
    currentPlayerIndex: 0,
    turnNumber: 1,
    phase: 'draw',
    drawPile,
    discardPile: [],
    consecutiveDiscards: 0,
    pendingCoupFourre: null,
    winnerId: null,
    history: [
      {
        turnNumber: 1,
        actorId: dealtPlayers[0].id,
        actorName: dealtPlayers[0].name,
        action: 'play',
        summary: `Partida individual iniciada con ${dealtPlayers.length} pilotos (meta ${ruleConfig.targetKm} km).`
      }
    ]
  };
}
