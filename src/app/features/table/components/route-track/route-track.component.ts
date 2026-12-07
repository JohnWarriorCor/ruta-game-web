import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PlayerState } from '../../../../engine/models/game.model';
import { VehicleAvatarComponent } from '../../../../shared/components/vehicle-avatar/vehicle-avatar.component';

@Component({
  selector: 'app-route-track',
  standalone: true,
  imports: [VehicleAvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .route-track {
      position: relative;
      background: linear-gradient(180deg, #423b32 0%, #2f2a24 100%);
      border: 2px solid var(--ruta-ink-deep);
      box-shadow:
        inset 0 2px 6px rgba(0, 0, 0, 0.45),
        0 2px 0 rgba(233, 216, 181, 0.25);
      border-radius: 12px;
      padding: 0.4rem 0.85rem 0.38rem;
    }

    .route-track__road {
      position: relative;
      height: 36px;
      border-radius: 8px;
      background: repeating-linear-gradient(
        90deg,
        rgba(233, 216, 181, 0.04) 0,
        rgba(233, 216, 181, 0.04) 14px,
        transparent 14px,
        transparent 28px
      );
      border-top: 2px solid rgba(233, 216, 181, 0.28);
      border-bottom: 2px solid rgba(233, 216, 181, 0.28);
    }

    .route-track__centerline {
      position: absolute;
      left: 1%;
      right: 2%;
      top: 50%;
      height: 4px;
      transform: translateY(-50%);
      border-top: 1.5px dashed var(--ruta-yellow);
      border-bottom: 1.5px dashed var(--ruta-yellow);
      opacity: 0.9;
    }

    .route-track__marker {
      position: absolute;
      top: 50%;
      transform: translate(-50%, -50%);
      transition: left 0.35s ease;
      z-index: 3;
    }

    .route-track__marker--active {
      z-index: 6;
      filter: drop-shadow(0 0 7px rgba(217, 164, 65, 0.95));
    }

    .route-track__milestones {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.22rem;
      font-family: var(--font-card);
      font-size: 0.66rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--ruta-cream);
    }
  `,
  template: `
    <section class="route-track" aria-label="Recorrido nacional de 1.000 kilómetros">
      <div class="flex items-center justify-between gap-2 mb-1">
        <span class="font-card text-[11px] uppercase tracking-wider text-[#E9D8B5] flex items-center gap-1.5">
          <i class="fa-solid fa-road text-[#D9A441]" aria-hidden="true"></i>
          Ruta Nacional · Meta {{ targetKm() }} km
        </span>
        <span class="font-card text-[11px] text-[#D9A441] font-bold">
          Líder: {{ leaderLabel() }}
        </span>
      </div>

      <div class="route-track__road">
        <div class="route-track__centerline"></div>

        <div
          class="absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center w-6 h-6 rounded bg-[#E9D8B5] border border-[#423B32] z-[2]"
          title="Meta 1.000 km"
        >
          <i class="fa-solid fa-flag-checkered text-[#423B32] text-xs" aria-hidden="true"></i>
        </div>

        @for (player of players(); track player.id) {
          <div
            class="route-track__marker"
            [class.route-track__marker--active]="player.id === activePlayerId()"
            [style.left.%]="clampPercent(player.distanceKm)"
            [title]="player.name + ': ' + player.distanceKm + ' km (' + player.score + ' pts)'"
          >
            <app-vehicle-avatar
              [vehicle]="player.vehicle"
              [size]="player.id === activePlayerId() ? 30 : 24"
            />
          </div>
        }
      </div>

      <div class="route-track__milestones">
        <span>0 KM · SALIDA</span>
        <span class="hidden sm:inline">250 KM · CORDILLERA</span>
        <span class="sm:hidden">250</span>
        <span class="hidden sm:inline">500 KM · VALLE</span>
        <span class="sm:hidden">500</span>
        <span class="hidden sm:inline">750 KM · ALTIPLANO</span>
        <span class="sm:hidden">750</span>
        <span class="text-[#D9A441]">1.000 KM · META</span>
      </div>
    </section>
  `
})
export class RouteTrackComponent {
  readonly players = input.required<PlayerState[]>();
  readonly activePlayerId = input<string | null>(null);
  readonly targetKm = input<number>(1000);

  protected clampPercent(km: number): number {
    const pct = Math.max(0, Math.min(this.targetKm(), km)) / (this.targetKm() / 100);
    return 3 + pct * 0.92;
  }

  protected leaderLabel(): string {
    const list = this.players();
    if (!list.length) {
      return '0 km';
    }
    const leader = [...list].sort((a, b) => b.distanceKm - a.distanceKm || b.score - a.score)[0];
    return `${leader.name} (${leader.distanceKm} km)`;
  }
}
