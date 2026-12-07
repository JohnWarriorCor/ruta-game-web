import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CARD_CATALOG } from '../../../../engine/catalog/card-catalog';
import { CardCode } from '../../../../engine/models/card.model';
import { PlayerState } from '../../../../engine/models/game.model';
import { VehicleAvatarComponent } from '../../../../shared/components/vehicle-avatar/vehicle-avatar.component';

@Component({
  selector: 'app-player-panel',
  standalone: true,
  imports: [VehicleAvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .rival-card {
      background: linear-gradient(170deg, rgba(245, 235, 213, 0.96) 0%, rgba(233, 216, 181, 0.94) 100%);
      border: 2px solid var(--ruta-ink);
      border-radius: 11px;
      box-shadow: 0 3px 8px rgba(20, 17, 14, 0.34);
      color: var(--ruta-ink);
      padding: 0.45rem 0.6rem;
      min-width: 0;
      text-align: left;
      cursor: pointer;
      transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease;

      &:hover {
        transform: translateY(-2px);
      }
    }

    .rival-card--inspected {
      border-color: var(--ruta-gold);
      box-shadow:
        0 0 0 3px rgba(217, 164, 65, 0.72),
        0 6px 14px rgba(20, 17, 14, 0.45);
    }

    .rival-card--targetable {
      cursor: pointer;
      border-color: var(--ruta-red);
      box-shadow:
        0 0 0 3px rgba(189, 73, 56, 0.65),
        0 6px 14px rgba(20, 17, 14, 0.45);

      &:hover {
        transform: translateY(-2px);
      }
    }
  `,
  template: `
    <section
      class="grid gap-2"
      [class.grid-cols-1]="opponents().length === 1"
      [class.grid-cols-2]="opponents().length >= 2"
      [class.sm:grid-cols-3]="opponents().length === 3"
      [class.md:grid-cols-4]="opponents().length === 4"
      [class.lg:grid-cols-5]="opponents().length === 5"
      aria-label="Panel de pilotos competidores"
    >
      @for (rival of opponents(); track rival.id) {
        <button
          type="button"
          class="rival-card w-full"
          [class.rival-card--targetable]="isTargetable(rival.id)"
          [class.rival-card--inspected]="!isTargetable(rival.id) && inspectedPlayerId() === rival.id"
          (click)="onCardClick(rival.id)"
          [title]="isTargetable(rival.id) ? 'Atacar a ' + rival.name : 'Ver zona completa de ' + rival.name"
        >
          <div class="flex items-center justify-between gap-1.5">
            <div class="flex items-center gap-1.5 min-w-0">
              <app-vehicle-avatar [vehicle]="rival.vehicle" [size]="28" />
              <div class="min-w-0">
                <p class="font-card font-bold text-xs leading-tight truncate text-[#2B261F] m-0">
                  {{ rival.name }}
                  @if (rival.isBot) {
                    <span class="text-[10px] text-[#344E69]">(CPU)</span>
                  }
                </p>
                <p class="font-card text-[11px] font-bold text-[#253D36] m-0">
                  {{ rival.distanceKm }} km · {{ rival.score }} pts
                </p>
              </div>
            </div>

            <span
              class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#253D36] text-[#E9D8B5] font-card text-[10px] font-bold shrink-0"
              [title]="rival.hand.length + ' cartas en mano'"
            >
              <i class="fa-solid fa-layer-group text-[#D9A441]" aria-hidden="true"></i>
              {{ rival.hand.length }}
            </span>
          </div>

          <!-- Barra compacta de progreso -->
          <div class="w-full h-1.5 rounded-full bg-[#423B32]/20 overflow-hidden mt-1.5">
            <div
              class="h-full rounded-full transition-all duration-300"
              [class.bg-[#253D36]]="activePlayerId() !== rival.id"
              [class.bg-[#BD4938]]="activePlayerId() === rival.id"
              [style.width.%]="progressPercent(rival.distanceKm)"
            ></div>
          </div>

          <div class="flex flex-wrap items-center gap-1 mt-1.5">
            <span
              class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-card text-[10px] font-bold uppercase"
              [class.bg-[#253D36]]="isMoving(rival)"
              [class.text-[#E9D8B5]]="isMoving(rival)"
              [class.bg-[#BD4938]]="!isMoving(rival)"
              [class.text-[#F5EBD5]]="!isMoving(rival)"
            >
              <i
                class="fa-solid"
                [class.fa-circle-play]="isMoving(rival)"
                [class.fa-triangle-exclamation]="!isMoving(rival)"
                aria-hidden="true"
              ></i>
              {{ driveLabel(rival) }}
            </span>

            @if (rival.speedLimitActive) {
              <span
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#F5EBD5] border border-[#BD4938] text-[#BD4938] font-card text-[10px] font-bold"
              >
                <i class="fa-solid fa-gauge-high" aria-hidden="true"></i>
                LÍM 50
              </span>
            }

            @for (safety of rival.safeties; track safety.code) {
              <span
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#344E69] text-[#F5EBD5] font-card text-[10px] font-bold"
                [title]="safetyTitle(safety.code, safety.isCoupFourre)"
              >
                <i class="fa-solid fa-shield-halved text-[#D9A441]" aria-hidden="true"></i>
                {{ safetyShort(safety.code) }}
                @if (safety.isCoupFourre) {
                  <span class="text-[#D9A441]">CF</span>
                }
              </span>
            }

            @if (isTargetable(rival.id)) {
              <span class="ml-auto px-1.5 py-0.5 rounded bg-[#BD4938] text-[#F5EBD5] font-card text-[10px] font-bold uppercase">
                Atacar aquí
              </span>
            } @else if (inspectedPlayerId() === rival.id) {
              <span class="ml-auto px-1.5 py-0.5 rounded bg-[#D9A441] text-[#2B261F] font-card text-[10px] font-bold uppercase">
                <i class="fa-solid fa-eye mr-0.5" aria-hidden="true"></i>Viendo
              </span>
            } @else {
              <span class="ml-auto px-1.5 py-0.5 rounded bg-[#423B32]/15 text-[#253D36] font-card text-[10px] font-bold">
                <i class="fa-solid fa-magnifying-glass mr-0.5" aria-hidden="true"></i>Ver zona
              </span>
            }
          </div>
        </button>
      }
    </section>
  `
})
export class PlayerPanelComponent {
  readonly opponents = input.required<PlayerState[]>();
  readonly targetableIds = input<string[]>([]);
  readonly inspectedPlayerId = input<string | null>(null);
  readonly activePlayerId = input<string | null>(null);
  readonly targetKm = input<number>(1000);

  readonly targetSelected = output<string>();
  readonly inspectSelected = output<string>();

  protected isTargetable(playerId: string): boolean {
    return this.targetableIds().includes(playerId);
  }

  protected onCardClick(playerId: string): void {
    if (this.isTargetable(playerId)) {
      this.targetSelected.emit(playerId);
      return;
    }
    this.inspectSelected.emit(playerId);
  }

  protected progressPercent(distanceKm: number): number {
    const target = Math.max(1, this.targetKm());
    return Math.min(100, Math.round((distanceKm / target) * 100));
  }

  protected isMoving(player: PlayerState): boolean {
    if (!player.hasStarted) {
      return false;
    }
    if (!player.drivePileTop) {
      return true;
    }
    return CARD_CATALOG[player.drivePileTop].category !== 'hazard';
  }

  protected driveLabel(player: PlayerState): string {
    if (player.drivePileTop) {
      return CARD_CATALOG[player.drivePileTop].title;
    }
    return player.hasStarted ? 'En marcha' : 'Sin arranque';
  }

  protected safetyShort(code: CardCode): string {
    return CARD_CATALOG[code].cornerCode;
  }

  protected safetyTitle(code: CardCode, coup: boolean): string {
    const base = CARD_CATALOG[code].title;
    return coup ? `${base} (Coup Fourré horizontal)` : base;
  }
}
