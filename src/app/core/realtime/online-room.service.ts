import { Injectable, OnDestroy, computed, effect, inject, signal } from '@angular/core';
import {
  Unsubscribe as RtdbUnsubscribe,
  get as rtdbGet,
  limitToLast,
  onChildAdded,
  onDisconnect,
  onValue,
  push,
  query as rtdbQuery,
  ref,
  remove,
  set,
  update
} from 'firebase/database';
import {
  Unsubscribe as FsUnsubscribe,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query as fsQuery,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { CARD_CATALOG } from '../../engine/catalog/card-catalog';
import {
  chooseBotAction,
  discardCard,
  drawCard,
  playCard,
  resolveCoupFourre
} from '../../engine/game-engine';
import { createInitialGameState, DEFAULT_RULE_CONFIG } from '../../engine/game-state/game-state';
import { CardInstance } from '../../engine/models/card.model';
import {
  CoupFourreOpportunity,
  GamePhase,
  GameState,
  MoveHistoryEntry,
  PlayerSetupInput,
  PlayerState,
  RuleConfig,
  VehicleId
} from '../../engine/models/game.model';
import { MAX_PLAYERS, MIN_PLAYERS } from '../../engine/player-management/player-manager';
import { rankIndividualPlayers } from '../../engine/scoring/scoring-system';
import { AuthService, OnlineMatchHistoryEntry, sanitizeAlias } from '../auth/auth.service';
import { SoundEffectsService } from '../audio/sound-effects.service';
import { FirebaseClientService } from '../firebase/firebase-client.service';

export type RoomStatus = 'waiting' | 'playing' | 'finished';

export interface RoomCodeSummary {
  code: string;
  roomId: string;
  name: string;
  hostUid: string;
  hostName: string;
  status: RoomStatus;
  maxPlayers: number;
  playerCount: number;
  isPublic: boolean;
  participantUids: string[];
  createdAt: number;
  updatedAt: number;
}

export interface OnlineRoomMeta {
  code: string;
  roomId: string;
  name: string;
  hostUid: string;
  status: RoomStatus;
  maxPlayers: number;
  isPublic: boolean;
  createdAt: number;
  rulesConfig: RuleConfig;
}

export interface OnlineRoomPlayer {
  uid: string;
  displayName: string;
  city: string;
  vehicle: VehicleId;
  seatIndex: number;
  ready: boolean;
  isBot: boolean;
  connected: boolean;
  lastSeen: number;
}

export interface ChatMessage {
  id: string;
  uid: string;
  senderName: string;
  vehicle: VehicleId;
  text: string;
  createdAt: number;
}

export interface PublicPlayerState {
  id: string;
  name: string;
  vehicle: VehicleId;
  isBot: boolean;
  seatIndex: number;
  hasStarted: boolean;
  speedLimitActive: boolean;
  drivePileTop: PlayerState['drivePileTop'];
  distanceCounts: Record<25 | 50 | 75 | 100 | 200, number>;
  safeties: PlayerState['safeties'];
  distanceKm: number;
  score: number;
  handCount: number;
}

export interface PublicGameState {
  id: string;
  createdAt: number;
  version: number;
  roomId: string;
  roomCode: string;
  turnNumber: number;
  currentPlayerIndex: number;
  phase: GamePhase;
  drawPileCount: number;
  discardPileTop: CardInstance | null;
  discardCount: number;
  consecutiveDiscards: number;
  winnerId: string | null;
  pendingCoupFourre: CoupFourreOpportunity | null;
  ruleConfig: RuleConfig;
  history: MoveHistoryEntry[];
  players: PublicPlayerState[];
}

export interface GameActionRequest {
  id: string;
  actorUid: string;
  type: 'draw' | 'play' | 'discard' | 'coup_fourre';
  source?: 'deck' | 'discard';
  cardId?: string;
  targetPlayerId?: string;
  accept?: boolean;
  createdAt: number;
}

interface HostSecretPayload {
  drawPile: CardInstance[];
  discardPile: CardInstance[];
  allHands: Record<string, CardInstance[]>;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ALL_VEHICLES: VehicleId[] = ['yellow', 'red', 'green', 'blue', 'cream', 'ink'];
const ACTIVE_ROOM_STORAGE_KEY = 'ruta_colombia_active_online_room_v1';

@Injectable({ providedIn: 'root' })
export class OnlineRoomService implements OnDestroy {
  private readonly fb = inject(FirebaseClientService);
  private readonly auth = inject(AuthService);
  private readonly sounds = inject(SoundEffectsService);

  readonly publicRooms = signal<RoomCodeSummary[]>([]);
  readonly myActiveRooms = signal<RoomCodeSummary[]>([]);
  readonly activeRoomId = signal<string | null>(null);
  readonly roomMeta = signal<OnlineRoomMeta | null>(null);
  readonly roomPlayers = signal<OnlineRoomPlayer[]>([]);
  readonly publicGame = signal<PublicGameState | null>(null);
  readonly myHand = signal<CardInstance[]>([]);
  readonly chatMessages = signal<ChatMessage[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly notice = signal<string | null>(null);

  private readonly feedRequested = signal<boolean>(false);
  private publicRoomsUnsub: FsUnsubscribe | null = null;
  private myRoomsUnsub: FsUnsubscribe | null = null;
  private roomMetaUnsub: RtdbUnsubscribe | null = null;
  private roomPlayersUnsub: RtdbUnsubscribe | null = null;
  private publicGameUnsub: RtdbUnsubscribe | null = null;
  private myHandUnsub: RtdbUnsubscribe | null = null;
  private chatUnsub: RtdbUnsubscribe | null = null;
  private actionReqUnsub: RtdbUnsubscribe | null = null;
  private presenceConnectedUnsub: RtdbUnsubscribe | null = null;
  private hostSecretUnsub: RtdbUnsubscribe | null = null;

  private hostAuthoritativeState: GameState | null = null;
  private hostStateVersion = 0;
  private hostMutationChain: Promise<void> = Promise.resolve();
  private readonly processedRequests = new Set<string>();
  private botTimer: ReturnType<typeof setTimeout> | null = null;
  private lastRecordedMatchKey: string | null = null;
  private lastNotifiedTurnKey: string | null = null;

  readonly isInRoom = computed(() => Boolean(this.activeRoomId() && this.roomMeta()));

  readonly isHost = computed(() => {
    const uid = this.auth.user()?.uid;
    const meta = this.roomMeta();
    return Boolean(uid && meta && meta.hostUid === uid);
  });

  readonly seatedPlayers = computed<OnlineRoomPlayer[]>(() =>
    [...this.roomPlayers()].sort((a, b) => a.seatIndex - b.seatIndex)
  );

  readonly myReconnectableRooms = computed<RoomCodeSummary[]>(() => {
    const activeId = this.activeRoomId();
    return this.myActiveRooms().filter(
      (r) => r.roomId !== activeId && r.status !== 'finished' && r.playerCount > 0
    );
  });

  readonly gameStateView = computed<GameState | null>(() => {
    const pub = this.publicGame();
    const myUid = this.auth.user()?.uid;
    if (!pub) {
      return null;
    }

    const myCards = this.myHand();
    const players: PlayerState[] = (pub.players ?? []).map((p, idx) => {
      const isMe = Boolean(myUid && p.id === myUid);
      const hand: CardInstance[] = isMe
        ? myCards
        : Array.from({ length: Math.max(0, p.handCount ?? 0) }, (_, i): CardInstance => ({
            id: `hidden-${p.id}-${i}`,
            code: 'DIST_25'
          }));
      return {
        id: p.id,
        name: p.name,
        vehicle: p.vehicle,
        isBot: Boolean(p.isBot),
        seatIndex: p.seatIndex ?? idx,
        hand,
        hasStarted: Boolean(p.hasStarted),
        speedLimitActive: Boolean(p.speedLimitActive),
        drivePileTop: p.drivePileTop ?? null,
        distanceCounts: normalizeDistanceCounts(p.distanceCounts),
        safeties: p.safeties ?? [],
        distanceKm: p.distanceKm ?? 0,
        score: p.score ?? 0
      };
    });

    const drawPile: CardInstance[] = Array.from(
      { length: Math.max(0, pub.drawPileCount ?? 0) },
      (_, i): CardInstance => ({ id: `deck-${i}`, code: 'DIST_25' })
    );
    const discardPile: CardInstance[] = pub.discardPileTop
      ? [
          pub.discardPileTop,
          ...Array.from(
            { length: Math.max(0, (pub.discardCount ?? 1) - 1) },
            (_, i): CardInstance => ({ id: `discard-${i}`, code: 'DIST_25' })
          )
        ]
      : [];

    return {
      id: pub.id ?? pub.roomId,
      createdAt: pub.createdAt ?? Date.now(),
      players,
      currentPlayerIndex: pub.currentPlayerIndex ?? 0,
      phase: pub.phase,
      drawPile,
      discardPile,
      consecutiveDiscards: pub.consecutiveDiscards ?? 0,
      turnNumber: pub.turnNumber ?? 1,
      winnerId: pub.winnerId ?? null,
      pendingCoupFourre: pub.pendingCoupFourre ?? null,
      ruleConfig: pub.ruleConfig ?? { ...DEFAULT_RULE_CONFIG },
      history: pub.history ?? []
    };
  });

  constructor() {
    effect(() => {
      const wantsFeed = this.feedRequested();
      const user = this.auth.user();
      const fs = this.fb.firestore;
      if (!wantsFeed || !user || !fs) {
        this.detachPublicRoomsFeed();
        return;
      }
      this.attachPublicRoomsFeed();
    });

    effect(() => {
      const ready = this.auth.authReady();
      const user = this.auth.user();
      const fs = this.fb.firestore;
      if (!ready) {
        return;
      }
      if (!user || !fs) {
        this.detachMyRoomsFeed();
        this.myActiveRooms.set([]);
        return;
      }
      this.attachMyRoomsFeed(user.uid);
      if (!this.activeRoomId()) {
        const saved = this.loadSavedRoomId();
        if (saved) {
          void this.attachToExistingRoom(saved);
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.stopPublicRoomsFeed();
    this.detachMyRoomsFeed();
    this.detachRoomListeners();
  }

  clearError(): void {
    this.error.set(null);
  }

  clearNotice(): void {
    this.notice.set(null);
  }

  startPublicRoomsFeed(): void {
    this.feedRequested.set(true);
  }

  stopPublicRoomsFeed(): void {
    this.feedRequested.set(false);
    this.detachPublicRoomsFeed();
  }

  async restoreLastRoomIfAny(): Promise<boolean> {
    if (this.activeRoomId()) {
      return true;
    }
    const saved = this.loadSavedRoomId();
    if (!saved) {
      return false;
    }
    return this.attachToExistingRoom(saved);
  }

  async createRoom(options: {
    name: string;
    maxPlayers: number;
    isPublic: boolean;
    rulesConfig?: RuleConfig;
  }): Promise<string | null> {
    const db = this.fb.database;
    const fs = this.fb.firestore;
    const user = this.auth.user();
    const profile = this.auth.profile();

    if (!db || !fs || !user || !profile) {
      this.error.set('Crea o inicia tu perfil de piloto antes de abrir una sala.');
      return null;
    }

    this.loading.set(true);
    this.error.set(null);
    try {
      const code = await this.generateUniqueRoomCode();
      const roomId = `room_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const cleanName = sanitizeRoomName(options.name, `Ruta de ${profile.displayName}`);
      const maxPlayers = Math.trunc(Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, options.maxPlayers)));
      const now = Date.now();

      const meta: OnlineRoomMeta = {
        code,
        roomId,
        name: cleanName,
        hostUid: user.uid,
        status: 'waiting',
        maxPlayers,
        isPublic: options.isPublic,
        createdAt: now,
        rulesConfig: options.rulesConfig ?? { ...DEFAULT_RULE_CONFIG }
      };

      const hostSeat: OnlineRoomPlayer = {
        uid: user.uid,
        displayName: profile.displayName,
        city: profile.city,
        vehicle: profile.vehicle,
        seatIndex: 0,
        ready: true,
        isBot: false,
        connected: true,
        lastSeen: now
      };

      const codeEntry: RoomCodeSummary = {
        code,
        roomId,
        name: cleanName,
        hostUid: user.uid,
        hostName: profile.displayName,
        status: 'waiting',
        maxPlayers,
        playerCount: 1,
        isPublic: options.isPublic,
        participantUids: [user.uid],
        createdAt: now,
        updatedAt: now
      };

      await set(ref(db, `rooms/${roomId}/meta`), meta);
      await set(ref(db, `rooms/${roomId}/players/${user.uid}`), hostSeat);
      await setDoc(doc(fs, 'roomCodes', code), codeEntry);

      this.attachToRoom(roomId);
      return code;
    } catch (err) {
      this.error.set(this.mapError(err));
      return null;
    } finally {
      this.loading.set(false);
    }
  }

  async joinRoomByCode(rawCode: string): Promise<boolean> {
    const db = this.fb.database;
    const fs = this.fb.firestore;
    const user = this.auth.user();
    const profile = this.auth.profile();

    if (!db || !fs || !user || !profile) {
      this.error.set('Crea o inicia tu perfil de piloto antes de unirte a una sala.');
      return false;
    }

    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (code.length !== 6) {
      this.error.set('Ingresa un código de sala válido de 6 caracteres.');
      return false;
    }

    this.loading.set(true);
    this.error.set(null);
    try {
      const codeSnap = await getDoc(doc(fs, 'roomCodes', code));
      if (!codeSnap.exists()) {
        this.error.set(`No existe ninguna sala con el código ${code}.`);
        return false;
      }

      const codeData = codeSnap.data() as RoomCodeSummary;
      const roomId = codeData.roomId;

      const metaSnap = await rtdbGet(ref(db, `rooms/${roomId}/meta`));
      if (!metaSnap.exists()) {
        this.error.set('La sala ya no está disponible.');
        return false;
      }
      const meta = metaSnap.val() as OnlineRoomMeta;

      const playersSnap = await rtdbGet(ref(db, `rooms/${roomId}/players`));
      const existingPlayers: OnlineRoomPlayer[] = [];
      playersSnap.forEach((c) => {
        existingPlayers.push(c.val() as OnlineRoomPlayer);
      });

      const alreadySeated = existingPlayers.find((p) => p.uid === user.uid);
      if (alreadySeated) {
        await update(ref(db, `rooms/${roomId}/players/${user.uid}`), {
          displayName: profile.displayName,
          city: profile.city,
          connected: true,
          lastSeen: Date.now()
        });
        this.attachToRoom(roomId);
        return true;
      }

      if (meta.status !== 'waiting') {
        this.error.set('Esta carrera ya comenzó y no admite nuevos ingresos.');
        return false;
      }

      if (existingPlayers.length >= meta.maxPlayers) {
        this.error.set('La sala ya completó su cupo máximo de pilotos.');
        return false;
      }

      const takenSeats = new Set(existingPlayers.map((p) => p.seatIndex));
      let freeSeat = 0;
      while (takenSeats.has(freeSeat) && freeSeat < meta.maxPlayers) {
        freeSeat++;
      }

      const takenVehicles = new Set(existingPlayers.map((p) => p.vehicle));
      const vehicle = takenVehicles.has(profile.vehicle)
        ? ALL_VEHICLES.find((v) => !takenVehicles.has(v)) ?? profile.vehicle
        : profile.vehicle;

      const seat: OnlineRoomPlayer = {
        uid: user.uid,
        displayName: profile.displayName,
        city: profile.city,
        vehicle,
        seatIndex: freeSeat,
        ready: false,
        isBot: false,
        connected: true,
        lastSeen: Date.now()
      };

      await set(ref(db, `rooms/${roomId}/players/${user.uid}`), seat);
      await updateDoc(doc(fs, 'roomCodes', code), {
        participantUids: arrayUnion(user.uid),
        playerCount: Math.trunc(existingPlayers.length + 1),
        updatedAt: Date.now()
      });

      this.attachToRoom(roomId);
      return true;
    } catch (err) {
      this.error.set(this.mapError(err));
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  async attachToExistingRoom(roomId: string): Promise<boolean> {
    const db = this.fb.database;
    const uid = this.auth.user()?.uid;
    if (!db || !uid) {
      return false;
    }
    try {
      const playerSnap = await rtdbGet(ref(db, `rooms/${roomId}/players/${uid}`));
      if (!playerSnap.exists()) {
        this.saveRoomId(null);
        return false;
      }
      this.attachToRoom(roomId);
      return true;
    } catch {
      return false;
    }
  }

  async toggleReady(): Promise<void> {
    const db = this.fb.database;
    const roomId = this.activeRoomId();
    const uid = this.auth.user()?.uid;
    const me = this.roomPlayers().find((p) => p.uid === uid);
    if (!db || !roomId || !uid || !me) {
      return;
    }
    await update(ref(db, `rooms/${roomId}/players/${uid}`), {
      ready: !me.ready,
      lastSeen: Date.now()
    });
  }

  async selectSeatVehicle(vehicle: VehicleId): Promise<void> {
    const db = this.fb.database;
    const roomId = this.activeRoomId();
    const uid = this.auth.user()?.uid;
    if (!db || !roomId || !uid) {
      return;
    }
    const takenBy = this.roomPlayers().find((p) => p.vehicle === vehicle && p.uid !== uid);
    if (takenBy) {
      this.error.set(`Ese vehículo ya lo conduce ${takenBy.displayName}.`);
      return;
    }
    this.error.set(null);
    await update(ref(db, `rooms/${roomId}/players/${uid}`), {
      vehicle,
      lastSeen: Date.now()
    });
  }

  async addBotToRoom(): Promise<void> {
    const db = this.fb.database;
    const fs = this.fb.firestore;
    const roomId = this.activeRoomId();
    const meta = this.roomMeta();
    if (!db || !fs || !roomId || !meta || !this.isHost() || meta.status !== 'waiting') {
      return;
    }

    const current = this.seatedPlayers();
    if (current.length >= meta.maxPlayers) {
      return;
    }

    const takenSeats = new Set(current.map((p) => p.seatIndex));
    let seatIndex = 0;
    while (takenSeats.has(seatIndex) && seatIndex < meta.maxPlayers) {
      seatIndex++;
    }

    const takenVehicles = new Set(current.map((p) => p.vehicle));
    const vehicle = ALL_VEHICLES.find((v) => !takenVehicles.has(v)) ?? 'cream';
    const botIndex = current.filter((p) => p.isBot).length + 1;
    const botNames = ['CPU Medellín', 'CPU Tunja', 'CPU Cali', 'CPU Bucaramanga', 'CPU Pasto'];
    const botId = `bot-${Date.now().toString(36)}-${botIndex}`;

    const botSeat: OnlineRoomPlayer = {
      uid: botId,
      displayName: botNames[(botIndex - 1) % botNames.length],
      city: 'Piloto automático',
      vehicle,
      seatIndex,
      ready: true,
      isBot: true,
      connected: true,
      lastSeen: Date.now()
    };

    await set(ref(db, `rooms/${roomId}/players/${botId}`), botSeat);
    await updateDoc(doc(fs, 'roomCodes', meta.code), {
      playerCount: Math.trunc(current.length + 1),
      updatedAt: Date.now()
    });
  }

  async removeBotFromRoom(botUid: string): Promise<void> {
    const db = this.fb.database;
    const fs = this.fb.firestore;
    const roomId = this.activeRoomId();
    const meta = this.roomMeta();
    if (!db || !fs || !roomId || !meta || !this.isHost() || meta.status !== 'waiting') {
      return;
    }
    const target = this.roomPlayers().find((p) => p.uid === botUid && p.isBot);
    if (!target) {
      return;
    }
    await remove(ref(db, `rooms/${roomId}/players/${botUid}`));
    await updateDoc(doc(fs, 'roomCodes', meta.code), {
      playerCount: Math.trunc(Math.max(1, this.roomPlayers().length - 1)),
      updatedAt: Date.now()
    });
  }

  async updateRoomRules(rulesConfig: RuleConfig): Promise<void> {
    const db = this.fb.database;
    const roomId = this.activeRoomId();
    if (!db || !roomId || !this.isHost()) {
      return;
    }
    await update(ref(db, `rooms/${roomId}/meta`), { rulesConfig });
  }

  async startOnlineMatch(): Promise<boolean> {
    const db = this.fb.database;
    const fs = this.fb.firestore;
    const roomId = this.activeRoomId();
    const meta = this.roomMeta();
    if (!db || !fs || !roomId || !meta || !this.isHost()) {
      return false;
    }

    const seated = this.seatedPlayers();
    if (seated.length < MIN_PLAYERS || seated.length > MAX_PLAYERS) {
      this.error.set('Se requieren entre 2 y 6 participantes para iniciar la carrera.');
      return false;
    }

    this.loading.set(true);
    this.error.set(null);
    try {
      const setup: PlayerSetupInput[] = seated.map((p) => ({
        id: p.uid,
        name: p.displayName,
        vehicle: p.vehicle,
        isBot: p.isBot
      }));

      const initialState = createInitialGameState(setup, meta.rulesConfig);
      this.hostAuthoritativeState = initialState;
      this.hostStateVersion = (this.publicGame()?.version ?? 0) + 1;
      this.processedRequests.clear();

      await this.publishHostGameState(roomId, meta.code, initialState, this.hostStateVersion);
      await update(ref(db, `rooms/${roomId}/meta`), { status: 'playing' });
      await updateDoc(doc(fs, 'roomCodes', meta.code), {
        status: 'playing',
        playerCount: Math.trunc(seated.length),
        updatedAt: Date.now()
      });

      this.scheduleOnlineBotIfNeeded(initialState);
      return true;
    } catch (err) {
      this.error.set(this.mapError(err));
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  async leaveRoom(): Promise<void> {
    const db = this.fb.database;
    const fs = this.fb.firestore;
    const roomId = this.activeRoomId();
    const meta = this.roomMeta();
    const uid = this.auth.user()?.uid;
    const snapshotPlayers = [...this.roomPlayers()];

    this.clearLocalRoomState();

    if (!db || !fs || !roomId || !uid || !meta) {
      return;
    }

    try {
      const remaining = snapshotPlayers.filter((p) => p.uid !== uid);
      if (meta.status === 'waiting') {
        const nextHuman = remaining.find((p) => !p.isBot && p.connected);
        if (meta.hostUid === uid && nextHuman) {
          await update(ref(db, `rooms/${roomId}/meta`), { hostUid: nextHuman.uid });
          await updateDoc(doc(fs, 'roomCodes', meta.code), {
            hostUid: nextHuman.uid,
            hostName: nextHuman.displayName,
            participantUids: arrayRemove(uid),
            playerCount: Math.trunc(Math.max(1, remaining.length)),
            updatedAt: Date.now()
          });
        } else if (meta.hostUid === uid) {
          await update(ref(db, `rooms/${roomId}/meta`), { status: 'finished' });
          await updateDoc(doc(fs, 'roomCodes', meta.code), {
            status: 'finished',
            participantUids: arrayRemove(uid),
            playerCount: 0,
            updatedAt: Date.now()
          });
        } else {
          await updateDoc(doc(fs, 'roomCodes', meta.code), {
            participantUids: arrayRemove(uid),
            playerCount: Math.trunc(Math.max(1, remaining.length)),
            updatedAt: Date.now()
          });
        }
        await remove(ref(db, `rooms/${roomId}/players/${uid}`));
      } else {
        await update(ref(db, `rooms/${roomId}/players/${uid}`), {
          connected: false,
          lastSeen: Date.now()
        });
        if (meta.status === 'playing') {
          this.notice.set(
            `Saliste temporalmente de la sala ${meta.code}. Tu asiento sigue reservado para volver a conectarte.`
          );
        }
      }
      await remove(ref(db, `rooms/${roomId}/presence/${uid}`));
    } catch {
      // Limpieza silenciosa
    }
  }

  async reconnectToRoom(code: string): Promise<boolean> {
    this.notice.set(null);
    return this.joinRoomByCode(code);
  }

  async deleteRoom(targetRoomId?: string, targetCode?: string): Promise<boolean> {
    const db = this.fb.database;
    const fs = this.fb.firestore;
    const uid = this.auth.user()?.uid;
    const roomId = targetRoomId ?? this.activeRoomId();
    const code = targetCode ?? this.roomMeta()?.code;

    if (!db || !fs || !uid || !roomId || !code) {
      return false;
    }

    this.loading.set(true);
    this.error.set(null);
    this.notice.set(null);
    try {
      const codeSnap = await getDoc(doc(fs, 'roomCodes', code));
      if (codeSnap.exists()) {
        const data = codeSnap.data() as RoomCodeSummary;
        if (data.hostUid !== uid) {
          this.error.set('Solo el anfitrión puede eliminar la sala.');
          return false;
        }
      }

      if (this.activeRoomId() === roomId) {
        this.clearLocalRoomState();
      }

      // Eliminar hijos antes de eliminar `meta` (las reglas de RTDB validan contra `meta/hostUid`)
      await remove(ref(db, `chats/${roomId}`)).catch(() => undefined);
      await remove(ref(db, `games/${roomId}`)).catch(() => undefined);
      await remove(ref(db, `rooms/${roomId}/players`)).catch(() => undefined);
      await remove(ref(db, `rooms/${roomId}/presence`)).catch(() => undefined);
      await remove(ref(db, `rooms/${roomId}/meta`));
      await deleteDoc(doc(fs, 'roomCodes', code));

      this.notice.set(`Sala ${code} eliminada correctamente.`);
      return true;
    } catch (err) {
      this.error.set(this.mapError(err));
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  async sendChatMessage(rawText: string): Promise<boolean> {
    const db = this.fb.database;
    const roomId = this.activeRoomId();
    const uid = this.auth.user()?.uid;
    const profile = this.auth.profile();
    const text = rawText.replace(/\s+/g, ' ').trim().slice(0, 240);

    if (!db || !roomId || !uid || !profile || text.length === 0) {
      return false;
    }

    const seat = this.roomPlayers().find((p) => p.uid === uid);
    const msgRef = push(ref(db, `chats/${roomId}`));
    const payload: ChatMessage = {
      id: msgRef.key ?? `msg_${Date.now()}`,
      uid,
      senderName: seat?.displayName ?? sanitizeAlias(profile.displayName),
      vehicle: seat?.vehicle ?? profile.vehicle,
      text,
      createdAt: Date.now()
    };

    try {
      await set(msgRef, payload);
      return true;
    } catch (err) {
      this.error.set(this.mapError(err));
      return false;
    }
  }

  async submitDraw(source: 'deck' | 'discard'): Promise<void> {
    await this.dispatchAction({ type: 'draw', source });
  }

  async submitPlay(cardId: string, targetPlayerId?: string): Promise<void> {
    await this.dispatchAction({ type: 'play', cardId, targetPlayerId });
  }

  async submitDiscard(cardId: string): Promise<void> {
    await this.dispatchAction({ type: 'discard', cardId });
  }

  async submitCoupFourre(accept: boolean): Promise<void> {
    await this.dispatchAction({ type: 'coup_fourre', accept });
  }

  private attachPublicRoomsFeed(): void {
    const fs = this.fb.firestore;
    if (!fs || this.publicRoomsUnsub) {
      return;
    }

    const roomsQ = fsQuery(
      collection(fs, 'roomCodes'),
      where('status', '==', 'waiting'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc'),
      limit(25)
    );

    this.publicRoomsUnsub = onSnapshot(
      roomsQ,
      (snap) => {
        const items: RoomCodeSummary[] = [];
        snap.forEach((docSnap) => {
          const val = docSnap.data() as RoomCodeSummary;
          if (val.playerCount > 0) {
            items.push(val);
          }
        });
        this.publicRooms.set(items);
      },
      () => {
        this.publicRooms.set([]);
      }
    );
  }

  private detachPublicRoomsFeed(): void {
    this.publicRoomsUnsub?.();
    this.publicRoomsUnsub = null;
  }

  private attachMyRoomsFeed(uid: string): void {
    const fs = this.fb.firestore;
    if (!fs || this.myRoomsUnsub) {
      return;
    }

    const myQ = fsQuery(
      collection(fs, 'roomCodes'),
      where('participantUids', 'array-contains', uid)
    );

    this.myRoomsUnsub = onSnapshot(
      myQ,
      (snap) => {
        const items: RoomCodeSummary[] = [];
        snap.forEach((docSnap) => {
          items.push(docSnap.data() as RoomCodeSummary);
        });
        items.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
        this.myActiveRooms.set(items);
      },
      () => {
        this.myActiveRooms.set([]);
      }
    );
  }

  private detachMyRoomsFeed(): void {
    this.myRoomsUnsub?.();
    this.myRoomsUnsub = null;
  }

  private clearLocalRoomState(): void {
    this.detachRoomListeners();
    this.activeRoomId.set(null);
    this.roomMeta.set(null);
    this.roomPlayers.set([]);
    this.publicGame.set(null);
    this.myHand.set([]);
    this.chatMessages.set([]);
    this.hostAuthoritativeState = null;
    this.saveRoomId(null);
  }

  private async dispatchAction(
    partial: Omit<GameActionRequest, 'id' | 'actorUid' | 'createdAt'>
  ): Promise<void> {
    const db = this.fb.database;
    const roomId = this.activeRoomId();
    const uid = this.auth.user()?.uid;
    if (!db || !roomId || !uid) {
      return;
    }

    if (this.isHost() && this.hostAuthoritativeState) {
      const req: GameActionRequest = {
        ...partial,
        id: `host_${Date.now()}`,
        actorUid: uid,
        createdAt: Date.now()
      };
      this.enqueueHostAction(req);
      return;
    }

    const reqRef = push(ref(db, `games/${roomId}/actionRequests`));
    const req: GameActionRequest = {
      ...partial,
      id: reqRef.key ?? `req_${Date.now()}`,
      actorUid: uid,
      createdAt: Date.now()
    };
    try {
      await set(reqRef, req);
    } catch (err) {
      this.error.set(this.mapError(err));
    }
  }

  private attachToRoom(roomId: string): void {
    const db = this.fb.database;
    const uid = this.auth.user()?.uid;
    if (!db || !uid) {
      return;
    }

    this.detachRoomListeners();
    this.activeRoomId.set(roomId);
    this.saveRoomId(roomId);
    this.processedRequests.clear();
    this.lastRecordedMatchKey = null;

    let hadMeta = false;
    this.roomMetaUnsub = onValue(ref(db, `rooms/${roomId}/meta`), (snap) => {
      if (!snap.exists()) {
        if (hadMeta) {
          this.clearLocalRoomState();
          this.notice.set('El anfitrión cerró y eliminó la sala.');
        } else {
          this.roomMeta.set(null);
        }
        return;
      }
      hadMeta = true;
      const meta = snap.val() as OnlineRoomMeta;
      this.roomMeta.set(meta);
      if (meta.hostUid === uid) {
        this.attachHostListeners(roomId);
      } else {
        this.detachHostListeners();
      }
    });

    this.roomPlayersUnsub = onValue(ref(db, `rooms/${roomId}/players`), (snap) => {
      const list: OnlineRoomPlayer[] = [];
      snap.forEach((child) => {
        list.push(child.val() as OnlineRoomPlayer);
      });
      this.roomPlayers.set(list);
    });

    this.publicGameUnsub = onValue(ref(db, `games/${roomId}/publicState`), (snap) => {
      if (!snap.exists()) {
        this.publicGame.set(null);
        return;
      }
      const pub = snap.val() as PublicGameState;
      this.publicGame.set(pub);
      this.handlePublicStateAudioAndFinish(pub);
    });

    this.myHandUnsub = onValue(ref(db, `games/${roomId}/hands/${uid}/cards`), (snap) => {
      if (!snap.exists()) {
        this.myHand.set([]);
        return;
      }
      this.myHand.set((snap.val() as CardInstance[]) ?? []);
    });

    const chatQ = rtdbQuery(ref(db, `chats/${roomId}`), limitToLast(60));
    this.chatUnsub = onValue(chatQ, (snap) => {
      if (!snap.exists()) {
        this.chatMessages.set([]);
        return;
      }
      const msgs: ChatMessage[] = [];
      snap.forEach((child) => {
        msgs.push(child.val() as ChatMessage);
      });
      msgs.sort((a, b) => a.createdAt - b.createdAt);
      this.chatMessages.set(msgs);
    });

    this.attachPresence(roomId, uid);
  }

  private attachPresence(roomId: string, uid: string): void {
    const db = this.fb.database;
    if (!db) {
      return;
    }
    const connRef = ref(db, '.info/connected');
    const presenceRef = ref(db, `rooms/${roomId}/presence/${uid}`);
    const playerConnRef = ref(db, `rooms/${roomId}/players/${uid}/connected`);
    const playerSeenRef = ref(db, `rooms/${roomId}/players/${uid}/lastSeen`);

    this.presenceConnectedUnsub = onValue(connRef, (snap) => {
      if (snap.val() === true) {
        void onDisconnect(presenceRef).set(false);
        void onDisconnect(playerConnRef).set(false);
        void set(presenceRef, true);
        void set(playerConnRef, true);
        void set(playerSeenRef, Date.now());
      }
    });
  }

  private attachHostListeners(roomId: string): void {
    const db = this.fb.database;
    if (!db || this.actionReqUnsub) {
      return;
    }

    this.hostSecretUnsub = onValue(ref(db, `games/${roomId}/hostSecret`), (snap) => {
      if (!this.hostAuthoritativeState && snap.exists() && this.publicGame()) {
        const pub = this.publicGame()!;
        const secret = snap.val() as HostSecretPayload;
        const players: PlayerState[] = (pub.players ?? []).map((p, idx) => ({
          id: p.id,
          name: p.name,
          vehicle: p.vehicle,
          isBot: Boolean(p.isBot),
          seatIndex: p.seatIndex ?? idx,
          hand: secret.allHands?.[p.id] ?? [],
          hasStarted: Boolean(p.hasStarted),
          speedLimitActive: Boolean(p.speedLimitActive),
          drivePileTop: p.drivePileTop ?? null,
          distanceCounts: normalizeDistanceCounts(p.distanceCounts),
          safeties: p.safeties ?? [],
          distanceKm: p.distanceKm ?? 0,
          score: p.score ?? 0
        }));
        this.hostAuthoritativeState = {
          id: pub.id ?? roomId,
          createdAt: pub.createdAt ?? Date.now(),
          players,
          currentPlayerIndex: pub.currentPlayerIndex ?? 0,
          phase: pub.phase,
          drawPile: secret.drawPile ?? [],
          discardPile: secret.discardPile ?? [],
          consecutiveDiscards: pub.consecutiveDiscards ?? 0,
          turnNumber: pub.turnNumber ?? 1,
          winnerId: pub.winnerId ?? null,
          pendingCoupFourre: pub.pendingCoupFourre ?? null,
          ruleConfig: pub.ruleConfig ?? { ...DEFAULT_RULE_CONFIG },
          history: pub.history ?? []
        };
        this.hostStateVersion = pub.version ?? 1;
        this.scheduleOnlineBotIfNeeded(this.hostAuthoritativeState);
      }
    });

    this.actionReqUnsub = onChildAdded(
      ref(db, `games/${roomId}/actionRequests`),
      (snap) => {
        if (!snap.exists()) {
          return;
        }
        const key = snap.key;
        const req = snap.val() as GameActionRequest;
        if (!key || this.processedRequests.has(key)) {
          return;
        }
        this.processedRequests.add(key);
        this.enqueueHostAction({ ...req, id: key }, key);
      }
    );
  }

  private detachHostListeners(): void {
    this.actionReqUnsub?.();
    this.actionReqUnsub = null;
    this.hostSecretUnsub?.();
    this.hostSecretUnsub = null;
    if (this.botTimer) {
      clearTimeout(this.botTimer);
      this.botTimer = null;
    }
  }

  private detachRoomListeners(): void {
    this.roomMetaUnsub?.();
    this.roomMetaUnsub = null;
    this.roomPlayersUnsub?.();
    this.roomPlayersUnsub = null;
    this.publicGameUnsub?.();
    this.publicGameUnsub = null;
    this.myHandUnsub?.();
    this.myHandUnsub = null;
    this.chatUnsub?.();
    this.chatUnsub = null;
    this.presenceConnectedUnsub?.();
    this.presenceConnectedUnsub = null;
    this.detachHostListeners();
  }

  private enqueueHostAction(req: GameActionRequest, requestKeyToDelete?: string): void {
    this.hostMutationChain = this.hostMutationChain
      .then(() => this.processHostAction(req, requestKeyToDelete))
      .catch(() => undefined);
  }

  private async processHostAction(
    req: GameActionRequest,
    requestKeyToDelete?: string
  ): Promise<void> {
    const db = this.fb.database;
    const fs = this.fb.firestore;
    const roomId = this.activeRoomId();
    const meta = this.roomMeta();
    const state = this.hostAuthoritativeState;
    if (!db || !roomId || !meta || !state) {
      return;
    }

    if (requestKeyToDelete) {
      await remove(ref(db, `games/${roomId}/actionRequests/${requestKeyToDelete}`)).catch(
        () => undefined
      );
    }

    if (state.phase === 'finished') {
      return;
    }

    const active = state.players[state.currentPlayerIndex];
    let nextState: GameState | null = null;

    if (req.type === 'coup_fourre') {
      if (state.phase !== 'reaction' || state.pendingCoupFourre?.targetPlayerId !== req.actorUid) {
        return;
      }
      const res = resolveCoupFourre(state, Boolean(req.accept));
      if (res.error) {
        return;
      }
      nextState = res.state;
    } else {
      if (!active || active.id !== req.actorUid) {
        return;
      }
      if (req.type === 'draw') {
        const res = drawCard(state, req.source ?? 'deck');
        if (res.error) {
          if (req.actorUid === this.auth.user()?.uid) {
            this.error.set(res.error);
          }
          return;
        }
        nextState = res.state;
      } else if (req.type === 'play' && req.cardId) {
        const res = playCard(state, req.cardId, req.targetPlayerId);
        if (res.error) {
          if (req.actorUid === this.auth.user()?.uid) {
            this.error.set(res.error);
          }
          return;
        }
        nextState = res.state;
      } else if (req.type === 'discard' && req.cardId) {
        const res = discardCard(state, req.cardId);
        if (res.error) {
          if (req.actorUid === this.auth.user()?.uid) {
            this.error.set(res.error);
          }
          return;
        }
        nextState = res.state;
      }
    }

    if (!nextState) {
      return;
    }

    this.hostAuthoritativeState = nextState;
    this.hostStateVersion += 1;
    await this.publishHostGameState(roomId, meta.code, nextState, this.hostStateVersion);

    if (nextState.phase === 'finished') {
      await update(ref(db, `rooms/${roomId}/meta`), { status: 'finished' }).catch(() => undefined);
      if (fs) {
        await updateDoc(doc(fs, 'roomCodes', meta.code), {
          status: 'finished',
          updatedAt: Date.now()
        }).catch(() => undefined);
      }
    } else {
      this.scheduleOnlineBotIfNeeded(nextState);
    }
  }

  private scheduleOnlineBotIfNeeded(state: GameState): void {
    if (this.botTimer) {
      clearTimeout(this.botTimer);
      this.botTimer = null;
    }
    if (!this.isHost() || state.phase === 'finished') {
      return;
    }

    if (state.phase === 'reaction' && state.pendingCoupFourre) {
      const target = state.players.find((p) => p.id === state.pendingCoupFourre!.targetPlayerId);
      if (target?.isBot) {
        this.botTimer = setTimeout(() => {
          this.enqueueHostAction({
            id: `bot_cf_${Date.now()}`,
            actorUid: target.id,
            type: 'coup_fourre',
            accept: true,
            createdAt: Date.now()
          });
        }, 650);
      }
      return;
    }

    const active = state.players[state.currentPlayerIndex];
    if (!active?.isBot) {
      return;
    }

    this.botTimer = setTimeout(() => {
      if (state.phase === 'draw') {
        this.enqueueHostAction({
          id: `bot_draw_${Date.now()}`,
          actorUid: active.id,
          type: 'draw',
          source: 'deck',
          createdAt: Date.now()
        });
      } else if (state.phase === 'action') {
        const decision = chooseBotAction(state);
        if (decision.type === 'play' && decision.cardId) {
          this.enqueueHostAction({
            id: `bot_play_${Date.now()}`,
            actorUid: active.id,
            type: 'play',
            cardId: decision.cardId,
            targetPlayerId: decision.targetPlayerId,
            createdAt: Date.now()
          });
        } else if (decision.cardId) {
          this.enqueueHostAction({
            id: `bot_disc_${Date.now()}`,
            actorUid: active.id,
            type: 'discard',
            cardId: decision.cardId,
            createdAt: Date.now()
          });
        }
      }
    }, 650);
  }

  private async publishHostGameState(
    roomId: string,
    roomCode: string,
    state: GameState,
    version: number
  ): Promise<void> {
    const db = this.fb.database;
    if (!db) {
      return;
    }

    const allHands: Record<string, CardInstance[]> = {};
    const publicPlayers: PublicPlayerState[] = state.players.map((p) => {
      allHands[p.id] = p.hand;
      return {
        id: p.id,
        name: p.name,
        vehicle: p.vehicle,
        isBot: p.isBot,
        seatIndex: p.seatIndex,
        hasStarted: p.hasStarted,
        speedLimitActive: p.speedLimitActive,
        drivePileTop: p.drivePileTop,
        distanceCounts: p.distanceCounts,
        safeties: p.safeties,
        distanceKm: p.distanceKm,
        score: p.score,
        handCount: p.hand.length
      };
    });

    const publicPayload: PublicGameState = {
      id: state.id,
      createdAt: state.createdAt,
      version,
      roomId,
      roomCode,
      turnNumber: state.turnNumber,
      currentPlayerIndex: state.currentPlayerIndex,
      phase: state.phase,
      drawPileCount: state.drawPile.length,
      discardPileTop: state.discardPile[0] ?? null,
      discardCount: state.discardPile.length,
      consecutiveDiscards: state.consecutiveDiscards,
      winnerId: state.winnerId,
      pendingCoupFourre: state.pendingCoupFourre,
      ruleConfig: state.ruleConfig,
      history: state.history.slice(0, 15),
      players: publicPlayers
    };

    const secretPayload: HostSecretPayload = {
      drawPile: state.drawPile,
      discardPile: state.discardPile,
      allHands
    };

    await set(ref(db, `games/${roomId}/hostSecret`), secretPayload);
    for (const p of state.players) {
      if (!p.isBot) {
        await set(ref(db, `games/${roomId}/hands/${p.id}`), { cards: p.hand });
      }
    }
    await set(ref(db, `games/${roomId}/publicState`), publicPayload);
  }

  private handlePublicStateAudioAndFinish(pub: PublicGameState): void {
    const turnKey = `${pub.version}:${pub.turnNumber}:${pub.phase}`;
    if (this.lastNotifiedTurnKey && this.lastNotifiedTurnKey !== turnKey) {
      if (pub.phase === 'finished') {
        this.sounds.play('victory');
      } else if (pub.phase === 'reaction') {
        this.sounds.play('hazard');
      } else if (pub.phase === 'action') {
        this.sounds.play('draw');
      } else {
        const latest = pub.history?.[0];
        if (latest?.cardCode) {
          const cat = CARD_CATALOG[latest.cardCode]?.category;
          if (cat === 'hazard') {
            this.sounds.play('hazard');
          } else if (cat === 'safety') {
            this.sounds.play('safety');
          } else {
            this.sounds.play('play');
          }
        }
      }
    }
    this.lastNotifiedTurnKey = turnKey;

    if (pub.phase === 'finished') {
      const matchKey = `${pub.roomId}:${pub.version}`;
      if (this.lastRecordedMatchKey !== matchKey) {
        this.lastRecordedMatchKey = matchKey;
        const view = this.gameStateView();
        const myUid = this.auth.user()?.uid;
        if (view && myUid) {
          const ranked = rankIndividualPlayers(view.players);
          const winner = ranked[0];
          const me = ranked.find((p) => p.id === myUid);
          if (winner && me) {
            const participantUids = ranked.filter((p) => !p.isBot).map((p) => p.id);
            const entry: OnlineMatchHistoryEntry = {
              matchId: `${pub.roomId}_v${pub.version}`,
              roomCode: pub.roomCode,
              finishedAt: Date.now(),
              winnerUid: winner.id,
              winnerName: winner.name,
              playerCount: Math.trunc(ranked.length),
              participantUids,
              standings: ranked.map((p) => ({
                uid: p.id,
                name: p.name,
                vehicle: p.vehicle,
                distanceKm: Math.trunc(p.distanceKm),
                score: Math.trunc(p.score),
                safetiesCount: Math.trunc(p.safeties.length),
                coupFourreCount: Math.trunc(p.safeties.filter((s) => s.isCoupFourre).length)
              }))
            };
            const myCf = me.safeties.filter((s) => s.isCoupFourre).length;
            void this.auth.recordFinishedMatch(
              entry,
              me.distanceKm,
              winner.id === myUid,
              myCf,
              this.isHost()
            );
          }
        }
      }
    }
  }

  private async generateUniqueRoomCode(): Promise<string> {
    const fs = this.fb.firestore!;
    for (let attempt = 0; attempt < 8; attempt++) {
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
      }
      const existing = await getDoc(doc(fs, 'roomCodes', code));
      if (!existing.exists()) {
        return code;
      }
    }
    return `RT${Date.now().toString(36).toUpperCase().slice(-4)}`;
  }

  private loadSavedRoomId(): string | null {
    try {
      return typeof localStorage !== 'undefined'
        ? localStorage.getItem(ACTIVE_ROOM_STORAGE_KEY)
        : null;
    } catch {
      return null;
    }
  }

  private saveRoomId(roomId: string | null): void {
    try {
      if (typeof localStorage === 'undefined') {
        return;
      }
      if (roomId) {
        localStorage.setItem(ACTIVE_ROOM_STORAGE_KEY, roomId);
      } else {
        localStorage.removeItem(ACTIVE_ROOM_STORAGE_KEY);
      }
    } catch {
      // Ignorar
    }
  }

  private mapError(err: unknown): string {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    const msg =
      typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message?: unknown }).message)
        : '';
    const lower = msg.toLowerCase();
    if (
      code.includes('permission-denied') ||
      lower.includes('permission_denied') ||
      lower.includes('permission denied')
    ) {
      return 'Permiso denegado por las reglas de seguridad de Firebase.';
    }
    return `Error de conexión con Firebase${code ? ` (${code})` : msg ? ` (${msg.slice(0, 80)})` : ''}.`;
  }
}

function sanitizeRoomName(raw: string, fallback: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, 40);
  return cleaned.length >= 2 ? cleaned : fallback.slice(0, 40);
}

function normalizeDistanceCounts(
  raw?: Partial<Record<25 | 50 | 75 | 100 | 200, number>>
): Record<25 | 50 | 75 | 100 | 200, number> {
  return {
    25: raw?.[25] ?? 0,
    50: raw?.[50] ?? 0,
    75: raw?.[75] ?? 0,
    100: raw?.[100] ?? 0,
    200: raw?.[200] ?? 0
  };
}
