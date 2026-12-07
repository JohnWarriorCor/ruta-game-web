import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { CARD_CATALOG } from '../../engine/catalog/card-catalog';
import {
  chooseBotAction,
  discardCard,
  drawCard,
  playCard,
  resolveCoupFourre
} from '../../engine/game-engine';
import { createInitialGameState, DEFAULT_RULE_CONFIG } from '../../engine/game-state/game-state';
import { CardCode, CardInstance } from '../../engine/models/card.model';
import {
  GameState,
  MoveValidation,
  PlayerSetupInput,
  PlayerState,
  RuleConfig,
  VehicleId
} from '../../engine/models/game.model';
import { MAX_PLAYERS, MIN_PLAYERS } from '../../engine/player-management/player-manager';
import { validateCardPlay } from '../../engine/rules/rule-validator';
import { rankIndividualPlayers } from '../../engine/scoring/scoring-system';
import { SoundEffectsService } from '../audio/sound-effects.service';
import { AuthService } from '../auth/auth.service';
import { OnlineRoomService } from '../realtime/online-room.service';

export interface SavedMatchSummary {
  id: string;
  finishedAt: number;
  winnerName: string;
  winnerKm: number;
  winnerScore: number;
  playerCount: number;
  standings: Array<{ name: string; distanceKm: number; score: number }>;
}

const STORAGE_KEYS = {
  setup: 'ruta_colombia_setup_v1',
  activeGame: 'ruta_colombia_active_game_v1',
  history: 'ruta_colombia_match_history_v1',
  privacyCurtain: 'ruta_colombia_privacy_curtain_v1'
} as const;

const DEFAULT_PLAYER_SETUP: PlayerSetupInput[] = [
  { id: 'player-1', name: 'Mateo (Bogotá)', vehicle: 'yellow', isBot: false },
  { id: 'player-2', name: 'Camila (Medellín)', vehicle: 'red', isBot: false },
  { id: 'player-3', name: 'Sebastián (Armenia)', vehicle: 'green', isBot: false },
  { id: 'player-4', name: 'Valentina (Cali)', vehicle: 'blue', isBot: false }
];

@Injectable({ providedIn: 'root' })
export class GameSessionService {
  private readonly onlineRooms = inject(OnlineRoomService);
  private readonly auth = inject(AuthService);
  private readonly sounds = inject(SoundEffectsService);

  readonly playerSetup = signal<PlayerSetupInput[]>(this.loadSetup());
  readonly ruleConfig = signal<RuleConfig>({ ...DEFAULT_RULE_CONFIG });
  private readonly localGameState = signal<GameState | null>(this.loadActiveGame());
  readonly matchHistory = signal<SavedMatchSummary[]>(this.loadMatchHistory());
  readonly usePrivacyCurtain = signal<boolean>(this.loadPrivacySetting());

  readonly handRevealed = signal<boolean>(true);
  readonly selectedCardId = signal<string | null>(null);
  readonly targetSelectionCardId = signal<string | null>(null);
  readonly lastActionError = signal<string | null>(null);

  private botTimer: ReturnType<typeof setTimeout> | null = null;

  readonly isOnlineMatch = computed<boolean>(() =>
    Boolean(this.onlineRooms.isInRoom() && this.onlineRooms.gameStateView())
  );

  readonly gameState = computed<GameState | null>(() =>
    this.isOnlineMatch() ? this.onlineRooms.gameStateView() : this.localGameState()
  );

  readonly activePlayer = computed<PlayerState | null>(() => {
    const state = this.gameState();
    if (!state) {
      return null;
    }
    return state.players[state.currentPlayerIndex] ?? null;
  });

  /**
   * En modo online siempre corresponde al jugador autenticado local; en modo local, al jugador en turno.
   */
  readonly myPlayer = computed<PlayerState | null>(() => {
    const state = this.gameState();
    if (!state) {
      return null;
    }
    if (this.isOnlineMatch()) {
      const uid = this.auth.user()?.uid;
      return state.players.find((p) => p.id === uid) ?? null;
    }
    return this.activePlayer();
  });

  readonly canActInCurrentTurn = computed<boolean>(() => {
    const state = this.gameState();
    const active = this.activePlayer();
    if (!state || !active || state.phase === 'finished') {
      return false;
    }
    if (this.isOnlineMatch()) {
      const uid = this.auth.user()?.uid;
      return Boolean(uid && active.id === uid);
    }
    return !active.isBot;
  });

  readonly canRespondCoupFourre = computed<boolean>(() => {
    const state = this.gameState();
    if (!state || state.phase !== 'reaction' || !state.pendingCoupFourre) {
      return false;
    }
    const targetId = state.pendingCoupFourre.targetPlayerId;
    if (this.isOnlineMatch()) {
      return this.auth.user()?.uid === targetId;
    }
    const target = state.players.find((p) => p.id === targetId);
    return Boolean(target && !target.isBot);
  });

  readonly rankedPlayers = computed<PlayerState[]>(() => {
    const state = this.gameState();
    return state ? rankIndividualPlayers(state.players) : [];
  });

  readonly selectedCard = computed<CardInstance | null>(() => {
    const owner = this.myPlayer();
    const id = this.selectedCardId();
    if (!owner || !id) {
      return null;
    }
    return owner.hand.find((c) => c.id === id) ?? null;
  });

  readonly handValidations = computed<Record<string, MoveValidation>>(() => {
    const state = this.gameState();
    const owner = this.myPlayer();
    if (!state || !owner) {
      return {};
    }
    const map: Record<string, MoveValidation> = {};
    for (const card of owner.hand) {
      map[card.id] = validateCardPlay(state, owner, card);
    }
    return map;
  });

  readonly targetSelectionValidIds = computed<string[]>(() => {
    const cardId = this.targetSelectionCardId();
    if (!cardId) {
      return [];
    }
    return this.handValidations()[cardId]?.validTargetIds ?? [];
  });

  constructor() {
    effect(() => {
      this.saveJson(STORAGE_KEYS.setup, this.playerSetup());
    });
    effect(() => {
      this.saveJson(STORAGE_KEYS.activeGame, this.localGameState());
    });
    effect(() => {
      this.saveJson(STORAGE_KEYS.history, this.matchHistory());
    });
    effect(() => {
      this.saveJson(STORAGE_KEYS.privacyCurtain, this.usePrivacyCurtain());
    });

    const existing = this.localGameState();
    if (existing && existing.phase !== 'finished') {
      this.scheduleBotIfNeeded(existing);
    }
  }

  setPlayerCount(count: number): void {
    const clamped = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, count));
    const presets: PlayerSetupInput[] = [
      { id: 'player-1', name: 'Mateo (Bogotá)', vehicle: 'yellow', isBot: false },
      { id: 'player-2', name: 'Camila (Medellín)', vehicle: 'red', isBot: false },
      { id: 'player-3', name: 'Sebastián (Armenia)', vehicle: 'green', isBot: false },
      { id: 'player-4', name: 'Valentina (Cali)', vehicle: 'blue', isBot: false },
      { id: 'player-5', name: 'Julián (Tunja)', vehicle: 'cream', isBot: false },
      { id: 'player-6', name: 'Lucía (Bucaramanga)', vehicle: 'ink', isBot: false }
    ];

    this.playerSetup.update((current) => {
      const next: PlayerSetupInput[] = [];
      for (let i = 0; i < clamped; i++) {
        next.push(current[i] ?? presets[i]);
      }
      return next;
    });
  }

  updatePlayerSetup(index: number, patch: Partial<PlayerSetupInput>): void {
    this.playerSetup.update((list) =>
      list.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  }

  assignVehicle(index: number, vehicle: VehicleId): void {
    this.playerSetup.update((list) => {
      const currentOwnerIdx = list.findIndex((p, i) => i !== index && p.vehicle === vehicle);
      const previousVehicle = list[index].vehicle;
      return list.map((item, idx) => {
        if (idx === index) {
          return { ...item, vehicle };
        }
        if (idx === currentOwnerIdx) {
          return { ...item, vehicle: previousVehicle };
        }
        return item;
      });
    });
  }

  updateRuleFlag<K extends keyof RuleConfig>(key: K, value: RuleConfig[K]): void {
    this.ruleConfig.update((cfg) => ({ ...cfg, [key]: value }));
  }

  startNewMatch(): void {
    if (this.isOnlineMatch()) {
      if (this.onlineRooms.isHost()) {
        this.selectedCardId.set(null);
        this.targetSelectionCardId.set(null);
        this.lastActionError.set(null);
        void this.onlineRooms.startOnlineMatch();
      }
      return;
    }

    this.clearBotTimer();
    const state = createInitialGameState(this.playerSetup(), this.ruleConfig());
    this.localGameState.set(state);
    this.selectedCardId.set(null);
    this.targetSelectionCardId.set(null);
    this.lastActionError.set(null);
    this.handRevealed.set(!this.usePrivacyCurtain() || state.players[0].isBot);
    this.scheduleBotIfNeeded(state);
  }

  revealActiveHand(): void {
    this.handRevealed.set(true);
  }

  togglePrivacyCurtain(enabled: boolean): void {
    this.usePrivacyCurtain.set(enabled);
    if (!enabled) {
      this.handRevealed.set(true);
    }
  }

  selectCard(cardId: string): void {
    this.lastActionError.set(null);
    this.targetSelectionCardId.set(null);
    this.selectedCardId.update((curr) => (curr === cardId ? null : cardId));
  }

  drawFrom(source: 'deck' | 'discard'): void {
    const current = this.gameState();
    if (!current) {
      return;
    }

    if (this.isOnlineMatch()) {
      if (!this.canActInCurrentTurn() || current.phase !== 'draw') {
        this.lastActionError.set('Espera tu turno para robar carta.');
        return;
      }
      this.sounds.play('draw');
      this.selectedCardId.set(null);
      this.targetSelectionCardId.set(null);
      this.lastActionError.set(null);
      void this.onlineRooms.submitDraw(source);
      return;
    }

    const res = drawCard(current, source);
    if (res.error) {
      this.lastActionError.set(res.error);
      return;
    }
    this.sounds.play('draw');
    this.applyStateTransition(res.state, false);
  }

  attemptPlayCard(cardId: string, targetPlayerId?: string): void {
    const current = this.gameState();
    if (!current) {
      return;
    }

    if (this.isOnlineMatch()) {
      if (!this.canActInCurrentTurn() || current.phase !== 'action') {
        this.lastActionError.set('Solo puedes jugar cartas durante tu turno.');
        return;
      }
      const actor = this.myPlayer();
      const card = actor?.hand.find((c) => c.id === cardId);
      if (!actor || !card) {
        return;
      }
      const validation = validateCardPlay(current, actor, card, targetPlayerId);
      if (!validation.valid) {
        if (validation.requiresTarget) {
          this.targetSelectionCardId.set(cardId);
          this.lastActionError.set(null);
          return;
        }
        this.lastActionError.set(validation.reason ?? 'Jugada no permitida.');
        return;
      }
      this.selectedCardId.set(null);
      this.targetSelectionCardId.set(null);
      this.lastActionError.set(null);
      void this.onlineRooms.submitPlay(cardId, targetPlayerId);
      return;
    }

    const actor = current.players[current.currentPlayerIndex];
    const card = actor.hand.find((c) => c.id === cardId);
    if (!card) {
      return;
    }

    const validation = validateCardPlay(current, actor, card, targetPlayerId);
    if (!validation.valid) {
      if (validation.requiresTarget) {
        this.targetSelectionCardId.set(cardId);
        this.lastActionError.set(null);
        return;
      }
      this.lastActionError.set(validation.reason ?? 'Jugada no permitida.');
      return;
    }

    const prevTurnPlayer = current.currentPlayerIndex;
    const res = playCard(current, cardId, targetPlayerId);
    if (res.error) {
      this.lastActionError.set(res.error);
      return;
    }

    const cat = CARD_CATALOG[card.code].category;
    if (res.state.phase === 'finished') {
      this.sounds.play('victory');
    } else if (cat === 'hazard') {
      this.sounds.play('hazard');
    } else if (cat === 'remedy') {
      this.sounds.play('remedy');
    } else if (cat === 'safety') {
      this.sounds.play('safety');
    } else {
      this.sounds.play('play');
    }

    const turnChanged = res.state.currentPlayerIndex !== prevTurnPlayer;
    this.applyStateTransition(res.state, turnChanged);
  }

  discardSelectedCard(cardId: string): void {
    const current = this.gameState();
    if (!current) {
      return;
    }

    if (this.isOnlineMatch()) {
      if (!this.canActInCurrentTurn() || current.phase !== 'action') {
        this.lastActionError.set('Solo puedes descartar durante tu turno.');
        return;
      }
      this.sounds.play('draw');
      this.selectedCardId.set(null);
      this.targetSelectionCardId.set(null);
      this.lastActionError.set(null);
      void this.onlineRooms.submitDiscard(cardId);
      return;
    }

    const prevPlayer = current.currentPlayerIndex;
    const res = discardCard(current, cardId);
    if (res.error) {
      this.lastActionError.set(res.error);
      return;
    }
    this.sounds.play('draw');
    this.applyStateTransition(res.state, res.state.currentPlayerIndex !== prevPlayer);
  }

  respondCoupFourre(accept: boolean): void {
    const current = this.gameState();
    if (!current) {
      return;
    }

    if (this.isOnlineMatch()) {
      if (!this.canRespondCoupFourre()) {
        return;
      }
      this.sounds.play(accept ? 'coup_fourre' : 'hazard');
      void this.onlineRooms.submitCoupFourre(accept);
      return;
    }

    const prevPlayer = current.currentPlayerIndex;
    const res = resolveCoupFourre(current, accept);
    if (res.error) {
      this.lastActionError.set(res.error);
      return;
    }
    this.sounds.play(accept ? 'coup_fourre' : 'hazard');
    this.applyStateTransition(res.state, res.state.currentPlayerIndex !== prevPlayer || accept);
  }

  getCardDescription(code: CardCode): string {
    return CARD_CATALOG[code].description;
  }

  clearActiveMatch(): void {
    this.clearBotTimer();
    this.localGameState.set(null);
    this.selectedCardId.set(null);
    this.targetSelectionCardId.set(null);
    this.lastActionError.set(null);
  }

  private applyStateTransition(nextState: GameState, playerChanged: boolean): void {
    this.localGameState.set(nextState);
    this.selectedCardId.set(null);
    this.targetSelectionCardId.set(null);
    this.lastActionError.set(null);

    if (nextState.phase === 'finished' && nextState.winnerId) {
      this.recordFinishedMatch(nextState);
      this.handRevealed.set(true);
      this.clearBotTimer();
      return;
    }

    const active = nextState.players[nextState.currentPlayerIndex];
    if (playerChanged && this.usePrivacyCurtain() && !active.isBot && nextState.phase === 'draw') {
      this.handRevealed.set(false);
    }

    this.scheduleBotIfNeeded(nextState);
  }

  private scheduleBotIfNeeded(state: GameState): void {
    this.clearBotTimer();
    if (this.isOnlineMatch() || state.phase === 'finished') {
      return;
    }

    if (state.phase === 'reaction' && state.pendingCoupFourre) {
      const target = state.players.find((p) => p.id === state.pendingCoupFourre?.targetPlayerId);
      if (target?.isBot) {
        this.botTimer = setTimeout(() => {
          this.respondCoupFourre(true);
        }, 700);
      }
      return;
    }

    const active = state.players[state.currentPlayerIndex];
    if (!active?.isBot) {
      return;
    }

    this.botTimer = setTimeout(() => {
      const latest = this.localGameState();
      if (!latest || latest.phase === 'finished') {
        return;
      }
      const action = chooseBotAction(latest);
      if (action.type === 'draw_deck') {
        this.drawFrom('deck');
      } else if (action.type === 'draw_discard') {
        this.drawFrom('discard');
      } else if (action.type === 'play' && action.cardId) {
        this.attemptPlayCard(action.cardId, action.targetPlayerId);
      } else if (action.type === 'discard' && action.cardId) {
        this.discardSelectedCard(action.cardId);
      }
    }, 650);
  }

  private clearBotTimer(): void {
    if (this.botTimer !== null) {
      clearTimeout(this.botTimer);
      this.botTimer = null;
    }
  }

  private recordFinishedMatch(state: GameState): void {
    const ranked = rankIndividualPlayers(state.players);
    const winner = ranked[0];
    if (!winner) {
      return;
    }
    this.matchHistory.update((history) => {
      if (history.some((h) => h.id === state.id)) {
        return history;
      }
      const summary: SavedMatchSummary = {
        id: state.id,
        finishedAt: Date.now(),
        winnerName: winner.name,
        winnerKm: winner.distanceKm,
        winnerScore: winner.score,
        playerCount: state.players.length,
        standings: ranked.map((p) => ({
          name: p.name,
          distanceKm: p.distanceKm,
          score: p.score
        }))
      };
      return [summary, ...history].slice(0, 15);
    });
  }

  private loadSetup(): PlayerSetupInput[] {
    const saved = this.readJson<PlayerSetupInput[]>(STORAGE_KEYS.setup);
    if (Array.isArray(saved) && saved.length >= MIN_PLAYERS && saved.length <= MAX_PLAYERS) {
      return saved;
    }
    return DEFAULT_PLAYER_SETUP;
  }

  private loadActiveGame(): GameState | null {
    const saved = this.readJson<GameState>(STORAGE_KEYS.activeGame);
    if (!saved) {
      return null;
    }
    return {
      ...saved,
      consecutiveDiscards: saved.consecutiveDiscards ?? 0
    };
  }

  private loadMatchHistory(): SavedMatchSummary[] {
    return this.readJson<SavedMatchSummary[]>(STORAGE_KEYS.history) ?? [];
  }

  private loadPrivacySetting(): boolean {
    const saved = this.readJson<boolean>(STORAGE_KEYS.privacyCurtain);
    return typeof saved === 'boolean' ? saved : false;
  }

  private readJson<T>(key: string): T | null {
    try {
      if (typeof localStorage === 'undefined') {
        return null;
      }
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  private saveJson(key: string, value: unknown): void {
    try {
      if (typeof localStorage === 'undefined') {
        return;
      }
      if (value === null) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch {
      // Ignorar si almacenamiento está bloqueado
    }
  }
}
