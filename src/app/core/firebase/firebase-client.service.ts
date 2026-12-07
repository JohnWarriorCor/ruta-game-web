import { Injectable, isDevMode } from '@angular/core';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { environment } from '../../../environments/environment';

/**
 * Inicializa Firebase Web SDK (app y Analytics en navegadores soportados) dentro del plan Spark.
 */
@Injectable({ providedIn: 'root' })
export class FirebaseClientService {
  readonly app: FirebaseApp | null;

  constructor() {
    if (typeof window === 'undefined') {
      this.app = null;
      return;
    }

    const cfg = environment.firebase;
    if (!cfg?.apiKey || cfg.apiKey.startsWith('REEMPLAZAR_') || !cfg.projectId || cfg.projectId === 'tu-proyecto') {
      this.app = null;
      return;
    }

    const existing = getApps();
    this.app = existing.length > 0 ? existing[0] : initializeApp(cfg);

    if (!isDevMode()) {
      void isSupported()
        .then((supported: boolean) => {
          if (supported && this.app) {
            getAnalytics(this.app);
          }
        })
        .catch(() => undefined);
    }
  }
}
