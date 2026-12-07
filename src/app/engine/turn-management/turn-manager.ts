import { CardInstance } from '../models/card.model';
import { GameState, MoveHistoryEntry } from '../models/game.model';
import { RngFn, shuffleArray } from '../prng/prng';

export function nextClockwiseIndex(currentIndex: number, playerCount: number): number {
  return (currentIndex + 1) % playerCount;
}

export function drawTopFromPileWithReshuffle(
  drawPile: readonly CardInstance[],
  discardPile: readonly CardInstance[],
  rng: RngFn,
  turnNumber: number,
  actorId: string,
  actorName: string
): {
  card: CardInstance | null;
  drawPile: CardInstance[];
  discardPile: CardInstance[];
  reshuffleEntry?: MoveHistoryEntry;
} {
  let nextDraw = [...drawPile];
  let nextDiscard = [...discardPile];
  let reshuffleEntry: MoveHistoryEntry | undefined;

  if (nextDraw.length === 0 && nextDiscard.length > 0) {
    nextDraw = shuffleArray(nextDiscard, rng);
    nextDiscard = [];
    reshuffleEntry = {
      turnNumber,
      actorId,
      actorName,
      action: 'reshuffle',
      summary: 'El mazo se agotó y se rebarajó la pila de descartes.'
    };
  }

  if (nextDraw.length === 0) {
    return { card: null, drawPile: nextDraw, discardPile: nextDiscard, reshuffleEntry };
  }

  const card = nextDraw[0];
  return {
    card,
    drawPile: nextDraw.slice(1),
    discardPile: nextDiscard,
    reshuffleEntry
  };
}

export function advanceToNextTurn(state: GameState, targetIndex?: number): GameState {
  const nextIndex =
    targetIndex !== undefined
      ? targetIndex
      : nextClockwiseIndex(state.currentPlayerIndex, state.players.length);

  return {
    ...state,
    currentPlayerIndex: nextIndex,
    turnNumber: state.turnNumber + 1,
    phase: 'draw'
  };
}
