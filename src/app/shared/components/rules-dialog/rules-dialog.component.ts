import { ChangeDetectionStrategy, Component, model, signal } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { ALL_CARD_CODES } from '../../../engine/catalog/card-catalog';
import { GameCardComponent } from '../game-card/game-card.component';

@Component({
  selector: 'app-rules-dialog',
  standalone: true,
  imports: [Dialog, GameCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [dismissableMask]="true"
      [draggable]="false"
      [resizable]="false"
      styleClass="ruta-dialog w-[95vw] max-w-4xl"
      header="Reglamento y Cartas · RUTA Colombia"
    >
      <div class="flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          class="ruta-btn text-xs py-1.5 px-3"
          [class.ruta-btn-primary]="activeTab() === 'rules'"
          [class.ruta-btn-cream]="activeTab() !== 'rules'"
          (click)="activeTab.set('rules')"
        >
          <i class="fa-solid fa-book-open" aria-hidden="true"></i>
          Reglas del juego
        </button>
        <button
          type="button"
          class="ruta-btn text-xs py-1.5 px-3"
          [class.ruta-btn-primary]="activeTab() === 'cards'"
          [class.ruta-btn-cream]="activeTab() !== 'cards'"
          (click)="activeTab.set('cards')"
        >
          <i class="fa-solid fa-clone" aria-hidden="true"></i>
          Mazo completo (19 cartas + reverso)
        </button>
      </div>

      @if (activeTab() === 'rules') {
        <div class="grid md:grid-cols-2 gap-3 text-sm leading-relaxed">
          <div class="p-3 rounded-lg bg-[#F5EBD5] border border-[#423B32]">
            <h3 class="font-display text-base text-[#253D36] mb-1.5 mt-0">
              Modalidad Individual (2 a 6 Jugadores)
            </h3>
            <ul class="m-0 pl-4 space-y-1">
              <li>Cada piloto compite por su cuenta; <strong>no hay equipos ni alianzas</strong>.</li>
              <li><strong>Meta:</strong> Alcanzar <strong>1.000 km</strong> de recorrido nacional.</li>
              <li>Cada jugador inicia con <strong>6 cartas</strong> ocultas en mano.</li>
              <li>Para empezar a sumar kilómetros debes jugar primero <strong>Arranque</strong> o <strong>Vehículo de Emergencia</strong>.</li>
            </ul>
          </div>

          <div class="p-3 rounded-lg bg-[#F5EBD5] border border-[#423B32]">
            <h3 class="font-display text-base text-[#BD4938] mb-1.5 mt-0">
              Turnos, Peligros y Soluciones
            </h3>
            <ul class="m-0 pl-4 space-y-1">
              <li>En tu turno robas <strong>1 carta del mazo</strong> (no del descarte) y luego juegas o descartas <strong>1 carta</strong>.</li>
              <li>Solo puede haber <strong>1 peligro</strong> en la pila de marcha, pero puede coexistir con <strong>Límite de Velocidad (50 km/h)</strong>.</li>
              <li>Con Límite 50 activo solo se pueden jugar <strong>25 km</strong> o <strong>50 km</strong>.</li>
              <li>Máximo <strong>2 cartas de 200 km</strong> por jugador en la partida.</li>
            </ul>
          </div>

          <div class="p-3 rounded-lg bg-[#F5EBD5] border border-[#423B32]">
            <h3 class="font-display text-base text-[#344E69] mb-1.5 mt-0">
              Seguridad, Coup Fourré y Puntuación
            </h3>
            <p class="m-0">
              Las cartas azules protegen toda la partida y dan <strong>turno extra</strong> (+100 pts).
              Responder un ataque con <strong>Coup Fourré</strong> (+200 pts, carta horizontal) anula el ataque y toma el turno.
              Bonos de cierre: <strong>+400</strong> meta, <strong>+300</strong> sin cartas de 200 km, <strong>+300</strong> bono por reunir las 4 cartas de Seguridad (700 pts).
            </p>
          </div>

          <div class="p-3 rounded-lg bg-[#F5EBD5] border border-[#BD4938]">
            <h3 class="font-display text-base text-[#BD4938] mb-1.5 mt-0">
              Transparencia Documental (Pendiente de Confirmar)
            </h3>
            <p class="m-0 text-xs">
              Las mecánicas base siguen <code>mib01_rules.pdf</code> junto con tus reglas aprobadas (robo exclusivo del mazo, bonos clásicos y meta configurable).
              Quedan por confirmar: conteo exacto de copias por carta en el mazo colombiano y reglas particulares de 5–6 jugadores individuales.
            </p>
          </div>
        </div>
      } @else {
        <div class="max-h-[60vh] overflow-y-auto pr-1">
          <div class="flex flex-wrap justify-center gap-3">
            <div class="flex flex-col items-center gap-1">
              <app-game-card [faceDown]="true" [compact]="true" [interactive]="false" />
              <span class="font-card text-[10px] font-bold uppercase text-[#423B32]">Reverso RUTA</span>
            </div>
            @for (code of allCodes; track code) {
              <div class="flex flex-col items-center gap-1">
                <app-game-card [code]="code" [compact]="true" [interactive]="false" />
              </div>
            }
          </div>
        </div>
      }
    </p-dialog>
  `
})
export class RulesDialogComponent {
  readonly visible = model<boolean>(false);
  protected readonly activeTab = signal<'rules' | 'cards'>('rules');
  protected readonly allCodes = ALL_CARD_CODES;
}
