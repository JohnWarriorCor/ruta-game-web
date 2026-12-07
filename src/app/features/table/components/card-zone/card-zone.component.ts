import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CardCode } from '../../../../engine/models/card.model';
import { PlayerState } from '../../../../engine/models/game.model';
import { GameCardComponent } from '../../../../shared/components/game-card/game-card.component';

interface DistanceStackView {
  value: 25 | 50 | 75 | 100 | 200;
  code: CardCode;
  count: number;
}

@Component({
  selector: 'app-card-zone',
  standalone: true,
  imports: [GameCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .driving-zone {
      background: rgba(26, 44, 39, 0.72);
      border: 2px dashed rgba(217, 164, 65, 0.55);
      border-radius: 14px;
      padding: 0.55rem 0.75rem;
      box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.35);
    }

    .zone-slot {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      min-width: 68px;
      --card-width: 64px;
    }

    @media (min-width: 1280px) {
      .zone-slot {
        min-width: 76px;
        --card-width: 70px;
      }
    }

    .zone-slot__label {
      font-family: var(--font-card);
      font-size: 0.65rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--ruta-cream);
    }

    .zone-empty {
      width: var(--card-width, 64px);
      aspect-ratio: 2 / 3;
      border-radius: 8px;
      border: 1.5px dashed rgba(233, 216, 181, 0.4);
      background: rgba(233, 216, 181, 0.06);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 4px;
      font-family: var(--font-card);
      font-size: 0.62rem;
      color: rgba(233, 216, 181, 0.78);
    }
  `,
  template: `
    <section
      class="driving-zone"
      [class.border-[#344E69]]="isViewingOther()"
      aria-label="Zona de juego inspeccionada"
    >
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="font-display text-sm sm:text-base text-[#E9D8B5]">
            Zona de {{ player().name }}
          </span>
          @if (isViewingOther()) {
            <button
              type="button"
              class="px-2 py-0.5 rounded-full bg-[#D9A441] text-[#2B261F] font-card text-[11px] font-bold hover:brightness-105 cursor-pointer"
              (click)="returnToMine.emit()"
            >
              <i class="fa-solid fa-rotate-left mr-1" aria-hidden="true"></i>
              Volver a mi zona
            </button>
          }
          <span class="px-2 py-0.5 rounded bg-[#D9A441] text-[#2B261F] font-card text-xs font-bold">
            {{ player().distanceKm }} / {{ targetKm() }} KM
          </span>
          <span class="px-2 py-0.5 rounded bg-[#344E69] text-[#F5EBD5] font-card text-xs font-bold">
            {{ player().score }} PTS
          </span>
        </div>

        <span class="font-card text-[11px] uppercase tracking-wider text-[#E9D8B5]/90">
          @if (player().speedLimitActive) {
            <i class="fa-solid fa-gauge-high text-[#BD4938] mr-1" aria-hidden="true"></i>
            Límite activo: máx. 50 km/h
          } @else {
            <i class="fa-solid fa-circle-check text-[#D9A441] mr-1" aria-hidden="true"></i>
            Velocidad libre en carretera
          }
        </span>
      </div>

      <div class="grid grid-cols-2 lg:flex lg:flex-nowrap items-start gap-3">
        <!-- Pila de Marcha -->
        <div class="zone-slot">
          <span class="zone-slot__label">Marcha</span>
          @if (player().drivePileTop; as driveCard) {
            <app-game-card [code]="driveCard" [compact]="true" [interactive]="false" />
          } @else if (player().hasStarted) {
            <div class="zone-empty border-[#D9A441]/70 text-[#D9A441]">
              <i class="fa-solid fa-shield-halved text-sm mb-1" aria-hidden="true"></i>
              En marcha
            </div>
          } @else {
            <div class="zone-empty">Requiere Arranque</div>
          }
        </div>

        <!-- Pila de Límite de Velocidad -->
        <div class="zone-slot">
          <span class="zone-slot__label">Límite</span>
          @if (player().speedLimitActive) {
            <app-game-card code="HAZ_SPEED_LIMIT" [compact]="true" [interactive]="false" />
          } @else {
            <div class="zone-empty">
              <i class="fa-solid fa-road text-sm mb-1 opacity-60" aria-hidden="true"></i>
              Sin límite
            </div>
          }
        </div>

        <!-- Zona de Protecciones -->
        <div class="zone-slot col-span-2 lg:flex-1 lg:items-start">
          <span class="zone-slot__label">Protecciones (horizontal = Coup Fourré)</span>
          <div class="flex flex-wrap items-center justify-center lg:justify-start gap-2 min-h-[98px]">
            @for (safety of player().safeties; track safety.code) {
              <div class="flex flex-col items-center gap-1">
                <app-game-card
                  [code]="safety.code"
                  [compact]="true"
                  [rotated]="safety.isCoupFourre"
                  [interactive]="false"
                />
                @if (safety.isCoupFourre) {
                  <span class="font-card text-[9px] uppercase px-1.5 py-0.5 rounded bg-[#D9A441] text-[#2B261F] font-bold">
                    Coup Fourré
                  </span>
                }
              </div>
            } @empty {
              <div class="zone-empty">Sin escudos</div>
            }
          </div>
        </div>

        <!-- Pilas de Distancia agrupadas por valor -->
        <div class="zone-slot col-span-2 lg:items-end">
          <span class="zone-slot__label">Kilómetros recorridos</span>
          <div class="flex flex-wrap lg:flex-nowrap items-center justify-center lg:justify-end gap-1">
            @for (stack of distanceStacks(); track stack.value) {
              <div class="relative inline-flex flex-col items-center">
                <app-game-card [code]="stack.code" [compact]="true" [interactive]="false" />
                <span
                  class="-mt-2 z-[3] px-1.5 py-0.5 rounded-full bg-[#423B32] border border-[#D9A441] text-[#F5EBD5] font-card text-[10px] font-bold"
                >
                  ×{{ stack.count }}
                </span>
              </div>
            } @empty {
              <div class="zone-empty">0 km</div>
            }
          </div>
        </div>
      </div>
    </section>
  `
})
export class CardZoneComponent {
  readonly player = input.required<PlayerState>();
  readonly targetKm = input<number>(1000);
  readonly isViewingOther = input<boolean>(false);

  readonly returnToMine = output<void>();

  protected readonly distanceStacks = computed<DistanceStackView[]>(() => {
    const counts = this.player().distanceCounts;
    const mapping: Array<{ value: 25 | 50 | 75 | 100 | 200; code: CardCode }> = [
      { value: 200, code: 'DIST_200' },
      { value: 100, code: 'DIST_100' },
      { value: 75, code: 'DIST_75' },
      { value: 50, code: 'DIST_50' },
      { value: 25, code: 'DIST_25' }
    ];
    return mapping
      .filter((item) => counts[item.value] > 0)
      .map((item) => ({ ...item, count: counts[item.value] }));
  });
}
