import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { Router } from '@angular/router';
import gsap from 'gsap';
import { AssetManagementService } from '../../core/assets/asset-management.service';
import { SoundEffectsService } from '../../core/audio/sound-effects.service';
import { AuthService } from '../../core/auth/auth.service';
import { OnlineRoomService } from '../../core/realtime/online-room.service';
import { GameSessionService } from '../../core/session/game-session.service';
import { AboutDialogComponent } from '../../shared/components/about-dialog/about-dialog.component';
import { RulesDialogComponent } from '../../shared/components/rules-dialog/rules-dialog.component';
import { prefersReducedMotion } from '../../shared/utils/motion.util';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RulesDialogComponent, AboutDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .home-stage {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 0.85rem 1rem 0.75rem;
    }

    .cover-frame {
      position: relative;
      width: 100%;
      max-width: 780px;
      margin: 0 auto;
      padding: 8px;
      border-radius: 16px;
      background: linear-gradient(145deg, #d9a441 0%, #e9d8b5 50%, #b38025 100%);
      border: 3px solid var(--ruta-ink-deep);
      box-shadow:
        0 18px 40px rgba(15, 22, 20, 0.55),
        inset 0 1px 0 rgba(255, 255, 255, 0.5);
    }

    .cover-img {
      width: 100%;
      aspect-ratio: 3 / 2;
      object-fit: contain;
      display: block;
      border-radius: 10px;
      background-color: #253d36;
    }
  `,
  template: `
    <main class="home-stage ruta-felt-surface">
      <div class="max-w-5xl w-full mx-auto flex-1 flex flex-col items-center justify-center gap-4">
        <!-- Portada principal original del usuario (sin redibujar ni recortar) -->
        <figure #coverBox class="cover-frame m-0">
          <img
            class="cover-img"
            [src]="assets.coverImagePath"
            alt="Portada oficial RUTA ¡Colombia sobre ruedas! 2 a 6 jugadores"
            loading="eager"
            decoding="async"
          />
        </figure>

        <!-- Opciones principales requeridas bajo la portada -->
        <nav
          class="w-full max-w-4xl flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
          aria-label="Opciones principales de RUTA"
        >
          <button
            type="button"
            class="ruta-btn ruta-btn-primary text-sm sm:text-base px-5 py-3"
            (click)="goToOnline()"
          >
            <i class="fa-solid fa-earth-americas" aria-hidden="true"></i>
            JUGAR ONLINE
          </button>

          <button
            type="button"
            class="ruta-btn ruta-btn-green text-sm sm:text-base px-5 py-3"
            (click)="goToNewGame()"
          >
            <i class="fa-solid fa-flag-checkered" aria-hidden="true"></i>
            NUEVA PARTIDA
          </button>

          @if (onlineRooms.myReconnectableRooms().length > 0) {
            <button
              type="button"
              class="ruta-btn ruta-btn-green text-sm sm:text-base px-5 py-3"
              (click)="reconnectFirstRoom()"
            >
              <i class="fa-solid fa-plug-circle-check" aria-hidden="true"></i>
              RECONECTAR ({{ onlineRooms.myReconnectableRooms()[0].code }})
            </button>
          }

          @if (session.gameState() && session.gameState()!.phase !== 'finished') {
            <button
              type="button"
              class="ruta-btn ruta-btn-cream text-sm sm:text-base px-5 py-3"
              (click)="continueSavedMatch()"
            >
              <i class="fa-solid fa-play" aria-hidden="true"></i>
              CONTINUAR PARTIDA
            </button>
          }

          <button
            type="button"
            class="ruta-btn ruta-btn-cream text-sm sm:text-base px-4 py-3"
            (click)="goToProfile()"
          >
            <i class="fa-solid fa-id-card" aria-hidden="true"></i>
            {{ auth.profile()?.displayName || 'MI PERFIL' }}
          </button>

          <button
            type="button"
            class="ruta-btn ruta-btn-cream text-sm sm:text-base px-4 py-3"
            (click)="rulesOpen.set(true)"
          >
            <i class="fa-solid fa-book-open" aria-hidden="true"></i>
            REGLAS DEL JUEGO
          </button>

          <button
            type="button"
            class="ruta-btn ruta-btn-blue text-sm sm:text-base px-4 py-3"
            (click)="aboutOpen.set(true)"
          >
            <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
            ACERCA DE RUTA
          </button>
        </nav>

        <div class="flex flex-wrap items-center justify-center gap-2">
          <span class="ruta-ticket-badge text-[11px]">
            <i class="fa-solid fa-user text-[#BD4938]" aria-hidden="true"></i>
            Modalidad exclusivamente individual
          </span>
          <span class="ruta-ticket-badge text-[11px]">
            <i class="fa-solid fa-users text-[#253D36]" aria-hidden="true"></i>
            2 a 6 participantes · Meta 1.000 km
          </span>
          <button
            type="button"
            class="ruta-btn text-[11px] py-1 px-3"
            [class.ruta-btn-green]="sounds.musicEnabled()"
            [class.ruta-btn-cream]="!sounds.musicEnabled()"
            (click)="sounds.toggleMusic()"
            [attr.aria-pressed]="sounds.musicEnabled()"
            title="Activar o desactivar música de fondo"
          >
            <i class="fa-solid" [class.fa-music]="sounds.musicEnabled()" [class.fa-volume-xmark]="!sounds.musicEnabled()" aria-hidden="true"></i>
            {{ sounds.musicEnabled() ? 'Música ON' : 'Música OFF' }}
          </button>
        </div>
      </div>

      <footer class="text-center text-xs text-[#E9D8B5]/75 pt-2 font-card tracking-wide">
        RUTA · ¡Colombia sobre ruedas! · Estética retro de juego de mesa
      </footer>
    </main>

    <app-rules-dialog [(visible)]="rulesOpen" />
    <app-about-dialog [(visible)]="aboutOpen" />
  `
})
export class HomeComponent implements AfterViewInit {
  protected readonly assets = inject(AssetManagementService);
  protected readonly session = inject(GameSessionService);
  protected readonly sounds = inject(SoundEffectsService);
  protected readonly auth = inject(AuthService);
  protected readonly onlineRooms = inject(OnlineRoomService);
  private readonly router = inject(Router);

  private readonly coverBox = viewChild<ElementRef<HTMLElement>>('coverBox');

  protected readonly rulesOpen = signal(false);
  protected readonly aboutOpen = signal(false);

  ngAfterViewInit(): void {
    if (prefersReducedMotion()) {
      return;
    }
    const el = this.coverBox()?.nativeElement;
    if (el) {
      gsap.fromTo(
        el,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out', clearProps: 'y,opacity' }
      );
    }
  }

  protected goToNewGame(): void {
    void this.router.navigate(['/lobby']);
  }

  protected goToOnline(): void {
    void this.router.navigate(['/online']);
  }

  protected goToProfile(): void {
    void this.router.navigate(['/profile']);
  }

  protected continueSavedMatch(): void {
    void this.onlineRooms.restoreLastRoomIfAny().finally(() => {
      void this.router.navigate(['/table']);
    });
  }

  protected async reconnectFirstRoom(): Promise<void> {
    const first = this.onlineRooms.myReconnectableRooms()[0];
    if (!first) {
      return;
    }
    const ok = await this.onlineRooms.reconnectToRoom(first.code);
    if (ok) {
      void this.router.navigate([first.status === 'playing' ? '/table' : '/online']);
    }
  }
}
