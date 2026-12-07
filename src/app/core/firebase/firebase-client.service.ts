import { Injectable, isDevMode } from '@angular/core';
import { Analytics, getAnalytics, isSupported } from 'firebase/analytics';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Database, getDatabase } from 'firebase/database';
import { Firestore, getFirestore } from 'firebase/firestore';
import { environment } from '../../../environments/environment';

/**
 * Inicializa Firebase Web SDK (App, Auth, Firestore, Realtime Database y Analytics) dentro del plan Spark.
 * Si el repositorio fue clonado con la plantilla `environment.example.ts` sin credenciales,
 * deja los clientes en `null` para permitir juego local sin errores.
 */
@Injectable({ providedIn: 'root' })
export class FirebaseClientService {
  readonly app: FirebaseApp | null;
  readonly auth: Auth | null;
  readonly firestore: Firestore | null;
  readonly database: Database | null;
  readonly isConfigured: boolean;
  private analytics: Analytics | null = null;

  constructor() {
    if (typeof window === 'undefined') {
      this.app = null;
      this.auth = null;
      this.firestore = null;
      this.database = null;
      this.isConfigured = false;
      return;
    }

    const cfg = environment.firebase;
    if (
      !cfg?.apiKey ||
      cfg.apiKey.startsWith('REEMPLAZAR_') ||
      !cfg.projectId ||
      cfg.projectId === 'tu-proyecto'
    ) {
      this.app = null;
      this.auth = null;
      this.firestore = null;
      this.database = null;
      this.isConfigured = false;
      return;
    }

    const existing = getApps();
    this.app = existing.length > 0 ? existing[0] : initializeApp(cfg);
    this.auth = getAuth(this.app);
    this.firestore = getFirestore(this.app);

    let db: Database | null = null;
    if (cfg.databaseURL && !cfg.databaseURL.includes('tu-proyecto')) {
      try {
        db = getDatabase(this.app);
      } catch {
        db = null;
      }
    }
    this.database = db;
    this.isConfigured = Boolean(this.app && this.auth && this.firestore && this.database);

    if (!isDevMode()) {
      void isSupported()
        .then((supported: boolean) => {
          if (supported && this.app && !this.analytics) {
            this.analytics = getAnalytics(this.app);
          }
        })
        .catch(() => undefined);
    }
  }
}
