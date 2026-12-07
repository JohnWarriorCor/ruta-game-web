import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { Dialog } from 'primeng/dialog';

@Component({
  selector: 'app-about-dialog',
  standalone: true,
  imports: [Dialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [dismissableMask]="true"
      [draggable]="false"
      [resizable]="false"
      styleClass="ruta-dialog w-[95vw] max-w-2xl"
      header="Acerca de RUTA · ¡Colombia sobre ruedas!"
    >
      <div class="space-y-3 text-sm leading-relaxed text-[#423B32]">
        <div class="p-3 rounded-lg bg-[#F5EBD5] border border-[#423B32]">
          <p class="m-0">
            <strong>RUTA</strong> es un juego de mesa digital de cartas estratégicas ambientado en las
            carreteras, cordilleras, pueblos cafeteros y vehículos clásicos de <strong>Colombia</strong>.
          </p>
        </div>

        <div class="grid sm:grid-cols-2 gap-3">
          <div class="p-3 rounded-lg bg-[#F5EBD5] border border-[#423B32]">
            <h3 class="font-display text-base text-[#253D36] mt-0 mb-1">Identidad y Diseño</h3>
            <p class="m-0 text-xs">
              Conserva la portada e ilustraciones prediseñadas originales del autor (carteles retro años 50,
              Renault 4, Mazda 323, Swift GTI, MX-5 y señalización vial colombiana de 50 km/h).
            </p>
          </div>
          <div class="p-3 rounded-lg bg-[#F5EBD5] border border-[#423B32]">
            <h3 class="font-display text-base text-[#BD4938] mt-0 mb-1">Juego 100 % Individual</h3>
            <p class="m-0 text-xs">
              Diseñado exclusivamente para <strong>2 a 6 participantes individuales</strong>. Cada jugador
              administra su mano, su zona de conducción, sus protecciones y su progreso hacia los 1.000 km.
            </p>
          </div>
        </div>

        <p class="text-xs text-[#423B32]/85 m-0">
          Motor de reglas desacoplado en TypeScript con persistencia local en el navegador y modo
          orientado primero a pantalla horizontal (landscape).
        </p>
      </div>
    </p-dialog>
  `
})
export class AboutDialogComponent {
  readonly visible = model<boolean>(false);
}
