import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { AssetManagementService } from '../../../core/assets/asset-management.service';
import { CARD_CATALOG } from '../../../engine/catalog/card-catalog';
import { CardCode } from '../../../engine/models/card.model';

@Component({
  selector: 'app-game-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './game-card.component.scss',
  template: `
    <button
      type="button"
      class="ruta-card ruta-card--original-img"
      [class.ruta-card--face-down]="faceDown()"
      [class.ruta-card--selected]="selected()"
      [class.ruta-card--rotated]="rotated()"
      [class.ruta-card--compact]="compact()"
      [class.ruta-card--interactive]="interactive()"
      [class.ruta-card--valid]="validityState() === 'valid'"
      [class.ruta-card--invalid]="validityState() === 'invalid'"
      [class.ruta-card--played]="justPlayed()"
      [class.ruta-card--disabled]="disabled()"
      [attr.data-category]="cardDef().category"
      [attr.aria-label]="ariaText()"
      [attr.aria-pressed]="interactive() ? selected() : null"
      [attr.title]="faceDown() ? 'Mazo de cartas RUTA' : cardDef().title + ' — ' + cardDef().description"
      [disabled]="disabled()"
      (click)="onSelect()"
    >
      @if (faceDown()) {
        <img
          class="ruta-card__original-art"
          [src]="assets.cardBackImagePath"
          alt="Reverso oficial de las cartas RUTA"
          loading="eager"
          decoding="sync"
        />
      } @else {
        <img
          class="ruta-card__original-art"
          [src]="originalImageUrl()"
          [alt]="cardDef().title"
          loading="eager"
          decoding="sync"
        />
        @if (validityState() === 'valid') {
          <span class="ruta-card__badge ruta-card__badge--valid" aria-label="Jugada válida">
            <i class="fa-solid fa-check" aria-hidden="true"></i>
          </span>
        } @else if (validityState() === 'invalid') {
          <span class="ruta-card__badge ruta-card__badge--invalid" aria-label="Jugada no disponible">
            <i class="fa-solid fa-ban" aria-hidden="true"></i>
          </span>
        }
      }
    </button>
  `
})
export class GameCardComponent {
  protected readonly assets = inject(AssetManagementService);

  readonly code = input<CardCode>('DIST_25');
  readonly faceDown = input<boolean>(false);
  readonly selected = input<boolean>(false);
  readonly rotated = input<boolean>(false);
  readonly compact = input<boolean>(false);
  readonly interactive = input<boolean>(true);
  readonly disabled = input<boolean>(false);
  readonly justPlayed = input<boolean>(false);
  readonly validityState = input<'neutral' | 'valid' | 'invalid'>('neutral');

  readonly cardClick = output<CardCode>();

  protected readonly cardDef = computed(() => CARD_CATALOG[this.code()]);
  protected readonly originalImageUrl = computed(() => this.assets.getOriginalCardUrl(this.code()));

  protected readonly ariaText = computed(() => {
    if (this.faceDown()) {
      return 'Carta boca abajo del mazo RUTA';
    }
    const def = this.cardDef();
    const coupLabel = this.rotated() ? ' (jugada como Coup Fourré)' : '';
    const validLabel =
      this.validityState() === 'valid'
        ? ' — Jugada válida'
        : this.validityState() === 'invalid'
          ? ' — No jugable este turno'
          : '';
    return `${def.categoryLabel}: ${def.title}${coupLabel}${validLabel}`;
  });

  protected onSelect(): void {
    if (!this.disabled() && this.interactive()) {
      this.cardClick.emit(this.code());
    }
  }
}
