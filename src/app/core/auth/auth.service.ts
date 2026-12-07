import { Injectable, OnDestroy, inject, signal } from '@angular/core';
import {
  EmailAuthProvider,
  User,
  createUserWithEmailAndPassword,
  linkWithCredential,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import {
  Unsubscribe,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { VehicleId } from '../../engine/models/game.model';
import { FirebaseClientService } from '../firebase/firebase-client.service';

export interface PilotStats {
  gamesPlayed: number;
  gamesWon: number;
  totalKm: number;
  coupFourreCount: number;
}

export interface PilotProfile {
  uid: string;
  displayName: string;
  city: string;
  vehicle: VehicleId;
  isGuest: boolean;
  createdAt: number;
  updatedAt: number;
  stats: PilotStats;
}

export interface OnlineMatchStanding {
  uid: string;
  name: string;
  vehicle: VehicleId;
  distanceKm: number;
  score: number;
  safetiesCount: number;
  coupFourreCount: number;
}

export interface OnlineMatchHistoryEntry {
  matchId: string;
  roomCode: string;
  finishedAt: number;
  winnerUid: string;
  winnerName: string;
  playerCount: number;
  participantUids: string[];
  standings: OnlineMatchStanding[];
}

const VALID_VEHICLES: VehicleId[] = ['yellow', 'red', 'green', 'blue', 'cream', 'ink'];
const RECORDED_MATCHES_KEY = 'ruta_colombia_recorded_online_matches_v1';

export function sanitizeAlias(raw: string, fallback = 'Piloto Colombia'): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, 24);
  return cleaned.length >= 2 ? cleaned : fallback;
}

export function sanitizeCity(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 36);
}

@Injectable({ providedIn: 'root' })
export class AuthService implements OnDestroy {
  private readonly fb = inject(FirebaseClientService);

  readonly user = signal<User | null>(null);
  readonly profile = signal<PilotProfile | null>(null);
  readonly matchHistory = signal<OnlineMatchHistoryEntry[]>([]);
  readonly authReady = signal<boolean>(false);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  private authUnsub: Unsubscribe | null = null;
  private profileUnsub: Unsubscribe | null = null;
  private historyUnsub: Unsubscribe | null = null;

  constructor() {
    if (!this.fb.auth) {
      this.authReady.set(true);
      return;
    }

    this.authUnsub = onAuthStateChanged(this.fb.auth, (user) => {
      this.user.set(user);
      this.detachUserListeners();
      if (user) {
        this.attachUserListeners(user);
      } else {
        this.profile.set(null);
        this.matchHistory.set([]);
      }
      this.authReady.set(true);
    });
  }

  ngOnDestroy(): void {
    this.authUnsub?.();
    this.detachUserListeners();
  }

  get isOnlineReady(): boolean {
    return this.fb.isConfigured;
  }

  clearError(): void {
    this.error.set(null);
  }

  async signInAsGuest(
    displayName: string,
    city: string,
    vehicle: VehicleId
  ): Promise<boolean> {
    if (!this.fb.auth || !this.fb.firestore) {
      this.error.set('Firebase aún no está configurado en este entorno.');
      return false;
    }

    this.loading.set(true);
    this.error.set(null);
    try {
      const cred = await signInAnonymously(this.fb.auth);
      const cleanName = sanitizeAlias(displayName);
      await updateProfile(cred.user, { displayName: cleanName }).catch(() => undefined);
      await this.upsertUserProfile(cred.user.uid, {
        displayName: cleanName,
        city: sanitizeCity(city),
        vehicle: this.ensureVehicle(vehicle),
        isGuest: true
      });
      return true;
    } catch (err) {
      this.error.set(this.mapFirebaseError(err));
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  async registerWithEmail(
    email: string,
    password: string,
    displayName: string,
    city: string,
    vehicle: VehicleId
  ): Promise<boolean> {
    if (!this.fb.auth || !this.fb.firestore) {
      this.error.set('Firebase aún no está configurado en este entorno.');
      return false;
    }

    const cleanEmail = email.trim();
    const cleanName = sanitizeAlias(displayName);
    this.loading.set(true);
    this.error.set(null);

    try {
      const current = this.fb.auth.currentUser;
      let user: User;
      if (current && current.isAnonymous) {
        const credential = EmailAuthProvider.credential(cleanEmail, password);
        const linked = await linkWithCredential(current, credential);
        user = linked.user;
      } else {
        const created = await createUserWithEmailAndPassword(
          this.fb.auth,
          cleanEmail,
          password
        );
        user = created.user;
      }

      await updateProfile(user, { displayName: cleanName }).catch(() => undefined);
      await this.upsertUserProfile(user.uid, {
        displayName: cleanName,
        city: sanitizeCity(city),
        vehicle: this.ensureVehicle(vehicle),
        isGuest: false
      });
      return true;
    } catch (err) {
      this.error.set(this.mapFirebaseError(err));
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  async signInWithEmail(email: string, password: string): Promise<boolean> {
    if (!this.fb.auth || !this.fb.firestore) {
      this.error.set('Firebase aún no está configurado en este entorno.');
      return false;
    }

    this.loading.set(true);
    this.error.set(null);
    try {
      const res = await signInWithEmailAndPassword(
        this.fb.auth,
        email.trim(),
        password
      );
      const snap = await getDoc(doc(this.fb.firestore, 'users', res.user.uid));
      if (!snap.exists()) {
        await this.upsertUserProfile(res.user.uid, {
          displayName: sanitizeAlias(
            res.user.displayName ?? res.user.email?.split('@')[0] ?? 'Piloto'
          ),
          city: '',
          vehicle: 'yellow',
          isGuest: false
        });
      }
      return true;
    } catch (err) {
      this.error.set(this.mapFirebaseError(err));
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  async saveProfile(patch: {
    displayName: string;
    city: string;
    vehicle: VehicleId;
  }): Promise<boolean> {
    const user = this.fb.auth?.currentUser;
    if (!user || !this.fb.firestore) {
      this.error.set('Debes iniciar sesión primero para guardar tu perfil.');
      return false;
    }

    const cleanName = sanitizeAlias(patch.displayName);
    this.loading.set(true);
    this.error.set(null);
    try {
      await updateProfile(user, { displayName: cleanName }).catch(() => undefined);
      await this.upsertUserProfile(user.uid, {
        displayName: cleanName,
        city: sanitizeCity(patch.city),
        vehicle: this.ensureVehicle(patch.vehicle),
        isGuest: user.isAnonymous
      });
      return true;
    } catch (err) {
      this.error.set(this.mapFirebaseError(err));
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  async signOutUser(): Promise<void> {
    if (!this.fb.auth) {
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    try {
      await signOut(this.fb.auth);
    } catch (err) {
      this.error.set(this.mapFirebaseError(err));
    } finally {
      this.loading.set(false);
    }
  }

  async recordFinishedMatch(
    entry: OnlineMatchHistoryEntry,
    myDistanceKm: number,
    won: boolean,
    myCoupFourreCount: number,
    publishSharedHistory: boolean
  ): Promise<void> {
    const uid = this.fb.auth?.currentUser?.uid;
    const fs = this.fb.firestore;
    if (!uid || !fs) {
      return;
    }

    const recordKey = `${uid}:${entry.matchId}`;
    if (this.hasRecordedMatch(recordKey)) {
      return;
    }

    try {
      if (publishSharedHistory) {
        const matchRef = doc(fs, 'matchHistory', entry.matchId);
        const existingMatch = await getDoc(matchRef);
        if (!existingMatch.exists()) {
          await setDoc(matchRef, entry);
        }
      }

      const userRef = doc(fs, 'users', uid);
      const profileSnap = await getDoc(userRef);
      if (profileSnap.exists()) {
        const current = profileSnap.data() as PilotProfile;
        const stats = current.stats ?? {
          gamesPlayed: 0,
          gamesWon: 0,
          totalKm: 0,
          coupFourreCount: 0
        };
        await updateDoc(userRef, {
          updatedAt: Date.now(),
          stats: {
            gamesPlayed: Math.trunc((stats.gamesPlayed ?? 0) + 1),
            gamesWon: Math.trunc((stats.gamesWon ?? 0) + (won ? 1 : 0)),
            totalKm: Math.trunc((stats.totalKm ?? 0) + Math.max(0, myDistanceKm)),
            coupFourreCount: Math.trunc(
              (stats.coupFourreCount ?? 0) + Math.max(0, myCoupFourreCount)
            )
          }
        });
      }
      this.markRecordedMatch(recordKey);
    } catch {
      // No bloquear cierre de partida por métricas
    }
  }

  private async upsertUserProfile(
    uid: string,
    data: {
      displayName: string;
      city: string;
      vehicle: VehicleId;
      isGuest: boolean;
    }
  ): Promise<void> {
    if (!this.fb.firestore) {
      return;
    }
    const userRef = doc(this.fb.firestore, 'users', uid);
    const snap = await getDoc(userRef);
    const now = Date.now();
    const prev = snap.exists() ? (snap.data() as PilotProfile) : null;

    const next: PilotProfile = {
      uid,
      displayName: data.displayName,
      city: data.city,
      vehicle: data.vehicle,
      isGuest: data.isGuest,
      createdAt: prev?.createdAt ?? now,
      updatedAt: now,
      stats: prev?.stats ?? {
        gamesPlayed: 0,
        gamesWon: 0,
        totalKm: 0,
        coupFourreCount: 0
      }
    };

    await setDoc(userRef, next);
    this.profile.set(next);
  }

  private attachUserListeners(user: User): void {
    if (!this.fb.firestore) {
      return;
    }

    const userRef = doc(this.fb.firestore, 'users', user.uid);
    this.profileUnsub = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          this.profile.set(snap.data() as PilotProfile);
        } else {
          this.profile.set({
            uid: user.uid,
            displayName: sanitizeAlias(user.displayName ?? 'Piloto Colombia'),
            city: '',
            vehicle: 'yellow',
            isGuest: user.isAnonymous,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            stats: {
              gamesPlayed: 0,
              gamesWon: 0,
              totalKm: 0,
              coupFourreCount: 0
            }
          });
        }
      },
      (err) => {
        this.error.set(this.mapFirebaseError(err));
      }
    );

    const historyQuery = query(
      collection(this.fb.firestore, 'matchHistory'),
      where('participantUids', 'array-contains', user.uid),
      orderBy('finishedAt', 'desc'),
      limit(10)
    );
    this.historyUnsub = onSnapshot(
      historyQuery,
      (snap) => {
        const list: OnlineMatchHistoryEntry[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as OnlineMatchHistoryEntry);
        });
        this.matchHistory.set(list);
      },
      () => {
        this.matchHistory.set([]);
      }
    );
  }

  private detachUserListeners(): void {
    this.profileUnsub?.();
    this.profileUnsub = null;
    this.historyUnsub?.();
    this.historyUnsub = null;
  }

  private ensureVehicle(vehicle: VehicleId): VehicleId {
    return VALID_VEHICLES.includes(vehicle) ? vehicle : 'yellow';
  }

  private hasRecordedMatch(key: string): boolean {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(RECORDED_MATCHES_KEY) : null;
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      return list.includes(key);
    } catch {
      return false;
    }
  }

  private markRecordedMatch(key: string): void {
    try {
      if (typeof localStorage === 'undefined') {
        return;
      }
      const raw = localStorage.getItem(RECORDED_MATCHES_KEY);
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      if (!list.includes(key)) {
        localStorage.setItem(RECORDED_MATCHES_KEY, JSON.stringify([...list.slice(-29), key]));
      }
    } catch {
      // Ignorar
    }
  }

  private mapFirebaseError(err: unknown): string {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    const msg =
      typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message?: unknown }).message)
        : '';

    if (code.includes('email-already-in-use')) {
      return 'Ese correo ya está registrado. Inicia sesión con tu contraseña.';
    }
    if (code.includes('invalid-email')) {
      return 'El correo electrónico no tiene un formato válido.';
    }
    if (code.includes('weak-password')) {
      return 'La contraseña debe tener al menos 6 caracteres.';
    }
    if (
      code.includes('invalid-credential') ||
      code.includes('wrong-password') ||
      code.includes('user-not-found')
    ) {
      return 'Correo o contraseña incorrectos.';
    }
    if (code.includes('network-request-failed') || code.includes('unavailable')) {
      return 'Sin conexión o servicio Firebase temporalmente no disponible.';
    }
    if (code.includes('permission-denied') || msg.toLowerCase().includes('permission_denied')) {
      return 'Permiso denegado por las reglas de seguridad en Firebase.';
    }
    return `No se pudo completar la operación en Firebase${code ? ` (${code})` : ''}.`;
  }
}
