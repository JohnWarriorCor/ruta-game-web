import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AssetManagementService } from '../../core/assets/asset-management.service';
import { SoundEffectsService } from '../../core/audio/sound-effects.service';
import { AuthService } from '../../core/auth/auth.service';
import { VehicleId } from '../../engine/models/game.model';
import { RutaLogoComponent } from '../../shared/components/ruta-logo/ruta-logo.component';
import { VehicleAvatarComponent } from '../../shared/components/vehicle-avatar/vehicle-avatar.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, RutaLogoComponent, VehicleAvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="min-h-dvh ruta-felt-surface p-3 sm:p-5 flex flex-col justify-between">
      <div class="max-w-5xl w-full mx-auto space-y-4">
        <header class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 flex-wrap">
            <app-ruta-logo variant="compact" />
            <span class="ruta-ticket-badge text-xs">
              <i class="fa-solid fa-id-card text-[#BD4938]" aria-hidden="true"></i>
              Licencia de Piloto · RUTA Online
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
            >
              <i class="fa-solid" [class.fa-music]="sounds.musicEnabled()" [class.fa-volume-xmark]="!sounds.musicEnabled()" aria-hidden="true"></i>
              {{ sounds.musicEnabled() ? 'Música ON' : 'Música OFF' }}
            </button>
            <button type="button" class="ruta-btn ruta-btn-primary text-xs" (click)="goOnline()">
              <i class="fa-solid fa-earth-americas" aria-hidden="true"></i>
              Salas Online
            </button>
            <button type="button" class="ruta-btn ruta-btn-red text-xs" (click)="goHome()">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              Portada
            </button>
          </div>
        </header>

        @if (!auth.isOnlineReady) {
          <section class="ruta-poster-card p-5 space-y-2 border-[#BD4938]">
            <h1 class="font-display text-xl text-[#BD4938] m-0">Servicios Firebase pendientes de configurar</h1>
            <p class="text-sm text-[#423B32] m-0">
              Para usar perfiles y salas en línea, verifica Authentication, Cloud Firestore y Realtime Database en tu proyecto Firebase junto con <code>src/environments/environment.ts</code>. Mientras tanto puedes jugar normalmente en modalidad local.
            </p>
          </section>
        }

        @if (auth.error(); as err) {
          <div class="p-3 rounded-xl bg-[#BD4938] text-[#F5EBD5] border-2 border-[#2B261F] text-sm font-semibold flex items-center justify-between gap-2">
            <span><i class="fa-solid fa-triangle-exclamation mr-2" aria-hidden="true"></i>{{ err }}</span>
            <button type="button" class="text-xs underline" (click)="auth.clearError()">Cerrar</button>
          </div>
        }

        @if (savedFeedback()) {
          <div class="p-3 rounded-xl bg-[#253D36] text-[#E9D8B5] border-2 border-[#D9A441] text-sm font-semibold">
            <i class="fa-solid fa-circle-check text-[#D9A441] mr-2" aria-hidden="true"></i>
            {{ savedFeedback() }}
          </div>
        }

        @if (auth.profile(); as profile) {
          <!-- Vista de perfil autenticado -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <section class="lg:col-span-5 ruta-poster-card p-4 sm:p-5 space-y-4">
              <div class="flex items-center gap-3">
                <app-vehicle-avatar [vehicle]="profile.vehicle" [size]="56" />
                <div class="min-w-0">
                  <h1 class="font-display text-xl text-[#253D36] truncate m-0">
                    {{ profile.displayName }}
                  </h1>
                  <p class="text-xs text-[#423B32]/85 m-0">
                    {{ profile.city || 'Ruta Nacional de Colombia' }}
                  </p>
                  <span
                    class="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-card font-bold uppercase"
                    [class.bg-[#D9A441]]="profile.isGuest"
                    [class.text-[#2B261F]]="profile.isGuest"
                    [class.bg-[#253D36]]="!profile.isGuest"
                    [class.text-[#E9D8B5]]="!profile.isGuest"
                  >
                    <i class="fa-solid" [class.fa-user-clock]="profile.isGuest" [class.fa-shield-check]="!profile.isGuest" aria-hidden="true"></i>
                    {{ profile.isGuest ? 'Piloto Invitado' : 'Cuenta Registrada' }}
                  </span>
                </div>
              </div>

              <!-- Estadísticas -->
              <div class="grid grid-cols-2 gap-2">
                <div class="p-2.5 rounded-lg bg-[#E9D8B5] border border-[#423B32]">
                  <div class="font-card text-[10px] uppercase text-[#423B32]/80">Carreras Online</div>
                  <div class="font-display text-lg text-[#253D36]">{{ profile.stats.gamesPlayed }}</div>
                </div>
                <div class="p-2.5 rounded-lg bg-[#E9D8B5] border border-[#423B32]">
                  <div class="font-card text-[10px] uppercase text-[#423B32]/80">Victorias</div>
                  <div class="font-display text-lg text-[#BD4938]">{{ profile.stats.gamesWon }}</div>
                </div>
                <div class="p-2.5 rounded-lg bg-[#E9D8B5] border border-[#423B32]">
                  <div class="font-card text-[10px] uppercase text-[#423B32]/80">Km Acumulados</div>
                  <div class="font-display text-lg text-[#253D36]">{{ profile.stats.totalKm }} km</div>
                </div>
                <div class="p-2.5 rounded-lg bg-[#E9D8B5] border border-[#423B32]">
                  <div class="font-card text-[10px] uppercase text-[#423B32]/80">Coup Fourré</div>
                  <div class="font-display text-lg text-[#344E69]">{{ profile.stats.coupFourreCount }}</div>
                </div>
              </div>

              <!-- Edición de perfil -->
              <div class="space-y-3 pt-2 border-t-2 border-dashed border-[#423B32]/30">
                <h2 class="font-display text-base text-[#253D36] m-0">Editar Licencia</h2>

                <label class="block space-y-1">
                  <span class="font-card text-xs font-bold uppercase text-[#423B32]">Apodo de piloto (2–24)</span>
                  <input
                    type="text"
                    maxlength="24"
                    class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm font-semibold text-[#2B261F]"
                    [ngModel]="editName()"
                    (ngModelChange)="editName.set($event)"
                  />
                </label>

                <label class="block space-y-1">
                  <span class="font-card text-xs font-bold uppercase text-[#423B32]">Ciudad o región</span>
                  <input
                    type="text"
                    maxlength="36"
                    placeholder="Ej. Armenia, Quindío"
                    class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm text-[#2B261F]"
                    [ngModel]="editCity()"
                    (ngModelChange)="editCity.set($event)"
                  />
                </label>

                <div>
                  <span class="block font-card text-xs font-bold uppercase text-[#423B32] mb-1.5">
                    Vehículo favorito
                  </span>
                  <div class="grid grid-cols-3 gap-1.5">
                    @for (veh of assets.vehicleIdentities; track veh.id) {
                      <button
                        type="button"
                        class="p-1.5 rounded-lg border-2 text-left flex items-center gap-1.5 transition"
                        [class.bg-[#E9D8B5]]="editVehicle() !== veh.id"
                        [class.bg-[#D9A441]]="editVehicle() === veh.id"
                        [class.border-[#2B261F]]="editVehicle() === veh.id"
                        [class.border-[#423B32]/40]="editVehicle() !== veh.id"
                        (click)="editVehicle.set(veh.id)"
                      >
                        <span class="w-3.5 h-3.5 rounded-full border border-[#2B261F] shrink-0" [style.backgroundColor]="veh.colorHex"></span>
                        <span class="font-card text-[10px] font-bold truncate text-[#2B261F]">{{ veh.label }}</span>
                      </button>
                    }
                  </div>
                </div>

                <div class="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-primary text-xs flex-1 justify-center"
                    [disabled]="auth.loading()"
                    (click)="onSaveProfile()"
                  >
                    <i class="fa-solid fa-floppy-disk" aria-hidden="true"></i>
                    Guardar cambios
                  </button>
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-cream text-xs"
                    [disabled]="auth.loading()"
                    (click)="onSignOut()"
                  >
                    <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                    Salir
                  </button>
                </div>
              </div>

              @if (profile.isGuest) {
                <div class="p-3 rounded-lg bg-[#E9D8B5] border border-[#423B32] space-y-2">
                  <div class="font-card text-xs font-bold text-[#253D36]">
                    <i class="fa-solid fa-link mr-1 text-[#BD4938]" aria-hidden="true"></i>
                    Protege tu progreso vinculando un correo
                  </div>
                  <input
                    type="email"
                    placeholder="correo@ejemplo.com"
                    class="w-full px-2.5 py-1.5 rounded bg-[#F5EBD5] border border-[#423B32] text-xs"
                    [ngModel]="emailInput()"
                    (ngModelChange)="emailInput.set($event)"
                  />
                  <input
                    type="password"
                    placeholder="Contraseña (mín. 6 caracteres)"
                    class="w-full px-2.5 py-1.5 rounded bg-[#F5EBD5] border border-[#423B32] text-xs"
                    [ngModel]="passwordInput()"
                    (ngModelChange)="passwordInput.set($event)"
                  />
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-blue text-xs w-full justify-center"
                    [disabled]="auth.loading()"
                    (click)="onLinkAccount()"
                  >
                    Vincular cuenta permanente
                  </button>
                </div>
              }
            </section>

            <!-- Historial de partidas online -->
            <section class="lg:col-span-7 ruta-poster-card p-4 sm:p-5 space-y-3">
              <div class="flex items-center justify-between gap-2 border-b-2 border-dashed border-[#423B32]/30 pb-2">
                <div>
                  <h2 class="font-display text-lg text-[#253D36] m-0">Historial de Carreras Online</h2>
                  <p class="text-xs text-[#423B32]/80 m-0">Últimas partidas finalizadas en salas multijugador.</p>
                </div>
                <button type="button" class="ruta-btn ruta-btn-primary text-xs" (click)="goOnline()">
                  <i class="fa-solid fa-flag-checkered" aria-hidden="true"></i>
                  Crear / Unirse a Sala
                </button>
              </div>

              @for (item of auth.matchHistory(); track item.matchId) {
                <article class="p-3 rounded-xl bg-[#E9D8B5] border border-[#423B32] space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-card text-xs font-bold text-[#253D36]">
                      Sala {{ item.roomCode }} · Ganador: <span class="text-[#BD4938]">{{ item.winnerName }}</span>
                    </span>
                    <span class="font-card text-[11px] text-[#423B32]/80">
                      {{ item.playerCount }} pilotos · {{ formatDate(item.finishedAt) }}
                    </span>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    @for (st of item.standings; track st.uid; let i = $index) {
                      <span class="px-2 py-0.5 rounded bg-[#F5EBD5] border border-[#423B32]/40 font-card text-[11px] text-[#2B261F]">
                        #{{ i + 1 }} {{ st.name }} ({{ st.distanceKm }} km · {{ st.score }} pts)
                      </span>
                    }
                  </div>
                </article>
              } @empty {
                <div class="p-6 rounded-xl bg-[#E9D8B5]/60 border border-dashed border-[#423B32]/40 text-center space-y-2">
                  <p class="font-card text-sm text-[#423B32] m-0">
                    Aún no has completado partidas online con esta licencia.
                  </p>
                  <button type="button" class="ruta-btn ruta-btn-green text-xs" (click)="goOnline()">
                    Explorar salas abiertas
                  </button>
                </div>
              }
            </section>
          </div>
        } @else {
          <!-- Vista sin sesión: Crear perfil rápido o correo -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section class="ruta-poster-card p-5 space-y-3">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-bolt text-lg text-[#D9A441]" aria-hidden="true"></i>
                <h1 class="font-display text-xl text-[#253D36] m-0">Acceso Rápido (Invitado)</h1>
              </div>
              <p class="text-xs text-[#423B32]/85 m-0">
                Crea tu perfil de piloto en segundos y entra directo a las salas online sin formulario largo.
              </p>

              <label class="block space-y-1">
                <span class="font-card text-xs font-bold uppercase text-[#423B32]">Tu apodo</span>
                <input
                  type="text"
                  maxlength="24"
                  placeholder="Ej. Camilo (Manizales)"
                  class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm font-semibold"
                  [ngModel]="editName()"
                  (ngModelChange)="editName.set($event)"
                />
              </label>

              <label class="block space-y-1">
                <span class="font-card text-xs font-bold uppercase text-[#423B32]">Ciudad / Región (opcional)</span>
                <input
                  type="text"
                  maxlength="36"
                  placeholder="Ej. Eje Cafetero"
                  class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm"
                  [ngModel]="editCity()"
                  (ngModelChange)="editCity.set($event)"
                />
              </label>

              <div>
                <span class="block font-card text-xs font-bold uppercase text-[#423B32] mb-1.5">Tu vehículo clásico</span>
                <div class="grid grid-cols-3 gap-1.5">
                  @for (veh of assets.vehicleIdentities; track veh.id) {
                    <button
                      type="button"
                      class="p-1.5 rounded-lg border-2 flex items-center gap-1.5 text-left"
                      [class.bg-[#D9A441]]="editVehicle() === veh.id"
                      [class.bg-[#E9D8B5]]="editVehicle() !== veh.id"
                      [class.border-[#2B261F]]="editVehicle() === veh.id"
                      [class.border-[#423B32]/40]="editVehicle() !== veh.id"
                      (click)="editVehicle.set(veh.id)"
                    >
                      <span class="w-3.5 h-3.5 rounded-full border border-[#2B261F] shrink-0" [style.backgroundColor]="veh.colorHex"></span>
                      <span class="font-card text-[10px] font-bold truncate">{{ veh.label }}</span>
                    </button>
                  }
                </div>
              </div>

              <button
                type="button"
                class="ruta-btn ruta-btn-primary text-sm w-full justify-center py-2.5"
                [disabled]="auth.loading() || !auth.isOnlineReady"
                (click)="onGuestSignIn()"
              >
                <i class="fa-solid fa-user-check" aria-hidden="true"></i>
                Entrar como Piloto Invitado
              </button>
            </section>

            <section class="ruta-poster-card p-5 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <h2 class="font-display text-xl text-[#253D36] m-0">
                  {{ emailMode() === 'register' ? 'Crear Cuenta con Correo' : 'Iniciar Sesión' }}
                </h2>
                <button
                  type="button"
                  class="font-card text-xs font-bold underline text-[#344E69]"
                  (click)="emailMode.set(emailMode() === 'register' ? 'login' : 'register')"
                >
                  {{ emailMode() === 'register' ? 'Ya tengo cuenta' : 'Crear cuenta nueva' }}
                </button>
              </div>
              <p class="text-xs text-[#423B32]/85 m-0">
                Guarda tu historial y estadísticas en la nube para jugar desde cualquier dispositivo.
              </p>

              <label class="block space-y-1">
                <span class="font-card text-xs font-bold uppercase text-[#423B32]">Correo electrónico</span>
                <input
                  type="email"
                  placeholder="piloto@correo.com"
                  class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm"
                  [ngModel]="emailInput()"
                  (ngModelChange)="emailInput.set($event)"
                />
              </label>

              <label class="block space-y-1">
                <span class="font-card text-xs font-bold uppercase text-[#423B32]">Contraseña</span>
                <input
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm"
                  [ngModel]="passwordInput()"
                  (ngModelChange)="passwordInput.set($event)"
                />
              </label>

              @if (emailMode() === 'register') {
                <label class="block space-y-1">
                  <span class="font-card text-xs font-bold uppercase text-[#423B32]">Apodo de piloto</span>
                  <input
                    type="text"
                    maxlength="24"
                    placeholder="Ej. Valeria (Medellín)"
                    class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm"
                    [ngModel]="editName()"
                    (ngModelChange)="editName.set($event)"
                  />
                </label>
              }

              <button
                type="button"
                class="ruta-btn ruta-btn-green text-sm w-full justify-center py-2.5"
                [disabled]="auth.loading() || !auth.isOnlineReady"
                (click)="onEmailSubmit()"
              >
                <i class="fa-solid fa-envelope" aria-hidden="true"></i>
                {{ emailMode() === 'register' ? 'Registrar Piloto' : 'Ingresar con Correo' }}
              </button>
            </section>
          </div>
        }
      </div>

      <footer class="text-center text-xs text-[#E9D8B5]/70 pt-3 font-card">
        RUTA Online · Firebase Authentication &amp; Realtime Database (Plan Spark)
      </footer>
    </main>
  `
})
export class ProfileComponent {
  protected readonly auth = inject(AuthService);
  protected readonly assets = inject(AssetManagementService);
  protected readonly sounds = inject(SoundEffectsService);
  private readonly router = inject(Router);

  protected readonly editName = signal('Piloto Colombia');
  protected readonly editCity = signal('Bogotá');
  protected readonly editVehicle = signal<VehicleId>('yellow');

  protected readonly emailMode = signal<'login' | 'register'>('register');
  protected readonly emailInput = signal('');
  protected readonly passwordInput = signal('');
  protected readonly savedFeedback = signal<string | null>(null);

  constructor() {
    effect(() => {
      const p = this.auth.profile();
      if (p) {
        this.editName.set(p.displayName);
        this.editCity.set(p.city);
        this.editVehicle.set(p.vehicle);
      }
    });
  }

  protected async onGuestSignIn(): Promise<void> {
    this.savedFeedback.set(null);
    const ok = await this.auth.signInAsGuest(
      this.editName(),
      this.editCity(),
      this.editVehicle()
    );
    if (ok) {
      this.savedFeedback.set('Perfil de piloto creado. ¡Ya puedes crear o unirte a una sala online!');
    }
  }

  protected async onEmailSubmit(): Promise<void> {
    this.savedFeedback.set(null);
    if (this.emailMode() === 'register') {
      const ok = await this.auth.registerWithEmail(
        this.emailInput(),
        this.passwordInput(),
        this.editName(),
        this.editCity(),
        this.editVehicle()
      );
      if (ok) {
        this.savedFeedback.set('Cuenta registrada correctamente.');
      }
    } else {
      await this.auth.signInWithEmail(this.emailInput(), this.passwordInput());
    }
  }

  protected async onSaveProfile(): Promise<void> {
    this.savedFeedback.set(null);
    const ok = await this.auth.saveProfile({
      displayName: this.editName(),
      city: this.editCity(),
      vehicle: this.editVehicle()
    });
    if (ok) {
      this.savedFeedback.set('Licencia de piloto actualizada.');
    }
  }

  protected async onLinkAccount(): Promise<void> {
    this.savedFeedback.set(null);
    const ok = await this.auth.registerWithEmail(
      this.emailInput(),
      this.passwordInput(),
      this.editName(),
      this.editCity(),
      this.editVehicle()
    );
    if (ok) {
      this.savedFeedback.set('Tu perfil invitado quedó vinculado permanentemente a tu correo.');
      this.passwordInput.set('');
    }
  }

  protected async onSignOut(): Promise<void> {
    this.savedFeedback.set(null);
    await this.auth.signOutUser();
  }

  protected formatDate(ts: number): string {
    try {
      return new Date(ts).toLocaleDateString('es-CO', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  }

  protected goOnline(): void {
    void this.router.navigate(['/online']);
  }

  protected goHome(): void {
    void this.router.navigate(['/']);
  }
}
