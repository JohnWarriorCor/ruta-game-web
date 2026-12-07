import { CardCode, CardDeckCounts, CardInstance } from './card.model';

export type VehicleId = 'yellow' | 'red' | 'green' | 'blue' | 'cream' | 'ink';

export interface PlayerSetupInput {
  id?: string;
  name: string;
  vehicle: VehicleId;
  isBot?: boolean;
}

export interface SafetyPlacement {
  code: CardCode;
  isCoupFourre: boolean;
}

export interface PlayerState {
  id: string;
  name: string;
  vehicle: VehicleId;
  isBot: boolean;
  seatIndex: number;
  hand: CardInstance[];
  distanceKm: number;
  distanceCounts: Record<25 | 50 | 75 | 100 | 200, number>;
  hasStarted: boolean;
  drivePileTop: CardCode | null;
  speedLimitActive: boolean;
  safeties: SafetyPlacement[];
  score: number;
}

export interface RuleConfig {
  /** Meta de recorrido en kilómetros (verificada en 1000). */
  targetKm: number;
  /** Máximo de cartas de 200 km por jugador (MIB01 pág. 3 y 5: 2). */
  max200CardsPerPlayer: number;
  /**
   * [PENDIENTE DE CONFIRMAR COL-REG-03]
   * false = gana al alcanzar >= 1000 km (MIB01 pág. 4).
   * true = exige aterrizar exactamente en 1000 km.
   */
  exactTargetKm: boolean;
  /**
   * [PENDIENTE DE CONFIRMAR COL-REG-05]
   * true = permite robar la carta superior del descarte (MIB01 pág. 4).
   */
  allowDrawFromDiscard: boolean;
  /**
   * [PENDIENTE DE CONFIRMAR COL-REG-08]
   * false = se puede atacar antes de que el rival juegue su SIGA inicial.
   */
  requireStartBeforeHazard: boolean;
  /**
   * [PENDIENTE DE CONFIRMAR COL-REG-02]
   * Distribución paramétrica de copias por carta.
   */
  deckCounts: CardDeckCounts;
}

export type GamePhase = 'draw' | 'action' | 'reaction' | 'finished';

export interface CoupFourreOpportunity {
  attackerId: string;
  targetPlayerId: string;
  hazardCard: CardInstance;
  safetyCode: CardCode;
}

export interface MoveHistoryEntry {
  turnNumber: number;
  actorId: string;
  actorName: string;
  action: 'draw_deck' | 'draw_discard' | 'play' | 'discard' | 'coup_fourre' | 'reshuffle' | 'win';
  cardCode?: CardCode;
  targetPlayerId?: string;
  targetPlayerName?: string;
  summary: string;
}

export interface GameState {
  id: string;
  createdAt: number;
  ruleConfig: RuleConfig;
  players: PlayerState[];
  currentPlayerIndex: number;
  turnNumber: number;
  phase: GamePhase;
  drawPile: CardInstance[];
  discardPile: CardInstance[];
  consecutiveDiscards: number;
  pendingCoupFourre: CoupFourreOpportunity | null;
  winnerId: string | null;
  history: MoveHistoryEntry[];
}

export interface MoveValidation {
  valid: boolean;
  reason?: string;
  requiresTarget?: boolean;
  validTargetIds?: string[];
}
