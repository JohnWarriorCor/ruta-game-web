import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AssetManagementService } from '../../core/assets/asset-management.service';
import { SoundEffectsService } from '../../core/audio/sound-effects.service';
import { GameSessionService } from '../../core/session/game-session.service';
import { VehicleId } from '../../engine/models/game.model';
import { RulesDialogComponent } from '../../shared/components/rules-dialog/rules-dialog.component';
import { RutaLogoComponent } from '../../shared/components/ruta-logo/ruta-logo.component';
import { VehicleAvatarComponent } from '../../shared/components/vehicle-avatar/vehicle-avatar.component';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [FormsModule, RutaLogoComponent, VehicleAvatarComponent, RulesDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="min-h-dvh ruta-felt-surface p-3 sm:p-5 flex flex-col justify-between">
      <div class="max-w-6xl w-full mx-auto space-y-4">
        <header class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 flex-wrap">
            <app-ruta-logo variant="compact" />
            <span class="ruta-ticket-badge text-xs">
              <i class="fa-solid fa-flag-checkered text-[#BD4938]" aria-hidden="true"></i>
              Nueva Partida · Modalidad Individual
            </span>
          </div>

          <div class="flex items-center flex-wrap gap-2">
            <button
              type="button"
              class="ruta-btn text-xs"
              [class.ruta-btn-green]="sounds.musicEnabled()"
              [class.ruta-btn-cream]="!sounds.musicEnabled()"
              (click)="sounds.toggleMusic()"
              [attr.aria-pressed]="sounds.musicEnabled()"
              title="Activar o desactivar música de fondo"
            >
              <i class="fa-solid" [class.fa-music]="sounds.musicEnabled()" [class.fa-volume-xmark]="!sounds.musicEnabled()" aria-hidden="true"></i>
              {{ sounds.musicEnabled() ? 'Música ON' : 'Música OFF' }}
            </button>
            <button type="button" class="ruta-btn ruta-btn-cream text-xs" (click)="rulesOpen.set(true)">
              <i class="fa-solid fa-book-open" aria-hidden="true"></i>
              Reglas
            </button>
            <button type="button" class="ruta-btn ruta-btn-red text-xs" (click)="goHome()">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              Portada
            </button>
          </div>
        </header>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <!-- Panel izquierdo: Cantidad de participantes y parámetros de regla -->
          <section class="lg:col-span-4 ruta-poster-card p-4 sm:p-5 space-y-4">
            <div>
              <h1 class="font-display text-xl text-[#253D36] m-0">Configuración de Carrera</h1>
              <p class="text-xs text-[#423B32]/85 mt-1 mb-0">
                Cada piloto compite de forma <strong>individual</strong> hasta completar 1.000 km. Sin equipos ni turnos compartidos.
              </p>
            </div>

            <div>
              <span class="block font-card text-xs uppercase tracking-wider font-bold text-[#423B32] mb-1.5">
                Número de participantes (2 a 6)
              </span>
              <div class="grid grid-cols-5 gap-1.5">
                @for (count of playerCounts; track count) {
                  <button
                    type="button"
                    class="ruta-btn text-sm py-2 px-0"
                    [class.ruta-btn-primary]="session.playerSetup().length === count"
                    [class.ruta-btn-cream]="session.playerSetup().length !== count"
                    (click)="session.setPlayerCount(count)"
                  >
                    {{ count }}
                  </button>
                }
              </div>
            </div>

            <div class="p-3 rounded-xl bg-[#F5EBD5] border-2 border-[#423B32]/50 space-y-2.5 text-xs">
              <span class="block font-card uppercase font-bold text-[#253D36]">
                Opciones de mesa y reglas de carrera
              </span>

              <label class="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  class="mt-0.5 accent-[#253D36]"
                  [ngModel]="session.usePrivacyCurtain()"
                  (ngModelChange)="session.togglePrivacyCurtain($event)"
                />
                <span>
                  <strong>Ocultar mano entre turnos humanos</strong> (recomendado si juegan varias personas en el mismo dispositivo).
                </span>
              </label>

              <label class="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  class="mt-0.5 accent-[#253D36]"
                  [ngModel]="session.ruleConfig().exactTargetKm"
                  (ngModelChange)="session.updateRuleFlag('exactTargetKm', $event)"
                />
                <span>
                  Exigir llegada exacta a <strong>1.000 km</strong> (desactivado = 1.000 km o más; configurable por partida).
                </span>
              </label>

              <div class="pt-1 border-t border-[#423B32]/25 text-[11px] text-[#423B32]/90">
                <i class="fa-solid fa-check text-[#253D36] mr-1" aria-hidden="true"></i>
                Robo exclusivo del mazo · Bonificaciones clásicas activas (+400 meta, +300 sin 200 km, +300 por 4 protecciones).
              </div>
            </div>

            <button type="button" class="ruta-btn ruta-btn-primary w-full py-3 text-sm" (click)="startMatch()">
              <i class="fa-solid fa-play" aria-hidden="true"></i>
              COMENZAR PARTIDA (1.000 KM)
            </button>

            @if (session.matchHistory().length > 0) {
              <div class="pt-2 border-t-2 border-dashed border-[#423B32]/35">
                <span class="block font-card text-xs uppercase font-bold text-[#423B32] mb-1.5">
                  Últimas carreras guardadas
                </span>
                <div class="space-y-1 max-h-28 overflow-y-auto pr-1">
                  @for (match of session.matchHistory().slice(0, 3); track match.id) {
                    <div class="flex items-center justify-between text-xs px-2 py-1 rounded bg-[#F5EBD5] border border-[#423B32]/40">
                      <span class="font-bold truncate">{{ match.winnerName }}</span>
                      <span class="font-card text-[#253D36] shrink-0">{{ match.winnerKm }} km · {{ match.winnerScore }} pts</span>
                    </div>
                  }
                </div>
              </div>
            }
          </section>

          <!-- Panel derecho: Ficha individual de cada participante -->
          <section class="lg:col-span-8 ruta-poster-card p-4 sm:p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b-2 border-dashed border-[#423B32]/45">
              <h2 class="font-display text-xl text-[#253D36] m-0">
                Pilotos Inscritos ({{ session.playerSetup().length }} / 6)
              </h2>
              <span class="font-card text-xs font-bold uppercase text-[#344E69]">
                Orden de turnos horario · Identidad diferenciada
              </span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              @for (player of session.playerSetup(); track $index; let idx = $index) {
                <article class="p-3 rounded-xl bg-[#F5EBD5] border-2 border-[#423B32] space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                      <app-vehicle-avatar [vehicle]="player.vehicle" [size]="38" />
                      <div>
                        <span class="font-card text-[11px] uppercase font-bold text-[#BD4938]">
                          Piloto {{ idx + 1 }}
                        </span>
                        <p class="text-[11px] text-[#423B32]/85 m-0">
                          {{ assets.getVehicleIdentity(player.vehicle).label }} · {{ assets.getVehicleIdentity(player.vehicle).region }}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      class="ruta-btn text-[10px] py-1 px-2"
                      [class.ruta-btn-blue]="player.isBot"
                      [class.ruta-btn-cream]="!player.isBot"
                      [title]="'Cambiar entre jugador humano o piloto automático local'"
                      (click)="toggleBot(idx, !player.isBot)"
                    >
                      <i class="fa-solid" [class.fa-robot]="player.isBot" [class.fa-user]="!player.isBot" aria-hidden="true"></i>
                      {{ player.isBot ? 'Automático' : 'Humano' }}
                    </button>
                  </div>

                  <div>
                    <label
                      [for]="'pilot-name-' + idx"
                      class="block font-card text-[10px] uppercase font-bold text-[#423B32] mb-1"
                    >
                      Nombre del participante
                    </label>
                    <input
                      [id]="'pilot-name-' + idx"
                      type="text"
                      maxlength="22"
                      [ngModel]="player.name"
                      (ngModelChange)="session.updatePlayerSetup(idx, { name: $event })"
                      class="w-full px-2.5 py-1.5 rounded-lg bg-white/80 border-2 border-[#423B32]/70 text-sm font-semibold text-[#2B261F] focus:outline-none focus:border-[#253D36]"
                    />
                  </div>

                  <div class="flex items-center justify-between gap-1.5">
                    <span class="font-card text-[10px] uppercase font-bold text-[#423B32]">Vehículo:</span>
                    <div class="flex items-center gap-1">
                      @for (veh of assets.vehicleIdentities; track veh.id) {
                        <button
                          type="button"
                          class="w-6 h-6 rounded-full border-2 transition-transform"
                          [style.backgroundColor]="veh.colorHex"
                          [class.border-[#2B261F]]="player.vehicle === veh.id"
                          [class.scale-115]="player.vehicle === veh.id"
                          [class.ring-2]="player.vehicle === veh.id"
                          [class.ring-[#D9A441]]="player.vehicle === veh.id"
                          [class.border-white/70]="player.vehicle !== veh.id"
                          [title]="veh.label + ' (' + veh.region + ')'"
                          [attr.aria-label]="'Asignar ' + veh.label"
                          (click)="selectVehicle(idx, veh.id)"
                        ></button>
                      }
                    </div>
                  </div>
                </article>
              }
            </div>
          </section>
        </div>
      </div>

      <footer class="text-center text-xs text-[#E9D8B5]/70 pt-3 font-card">
        Configuración guardada automáticamente en este navegador · 2 a 6 jugadores individuales
      </footer>
    </main>

    <app-rules-dialog [(visible)]="rulesOpen" />
  `
})
export class LobbyComponent {
  protected readonly assets = inject(AssetManagementService);
  protected readonly session = inject(GameSessionService);
  protected readonly sounds = inject(SoundEffectsService);
  private readonly router = inject(Router);

  protected readonly rulesOpen = signal(false);
  protected readonly playerCounts = [2, 3, 4, 5, 6];

  protected toggleBot(index: number, isBot: boolean): void {
    this.session.updatePlayerSetup(index, { isBot });
  }

  protected selectVehicle(index: number, vehicle: VehicleId): void {
    this.session.assignVehicle(index, vehicle);
  }

  protected startMatch(): void {
    this.session.startNewMatch();
    void this.router.navigate(['/table']);
  }

  protected goHome(): void {
    void this.router.navigate(['/']);
  }
}
