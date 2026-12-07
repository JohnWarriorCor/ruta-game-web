import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AssetManagementService } from '../../core/assets/asset-management.service';
import { SoundEffectsService } from '../../core/audio/sound-effects.service';
import { AuthService } from '../../core/auth/auth.service';
import { OnlineRoomService } from '../../core/realtime/online-room.service';
import { DEFAULT_RULE_CONFIG } from '../../engine/game-state/game-state';
import { VehicleId } from '../../engine/models/game.model';
import { FloatingChatComponent } from '../../shared/components/floating-chat/floating-chat.component';
import { RulesDialogComponent } from '../../shared/components/rules-dialog/rules-dialog.component';
import { RutaLogoComponent } from '../../shared/components/ruta-logo/ruta-logo.component';
import { VehicleAvatarComponent } from '../../shared/components/vehicle-avatar/vehicle-avatar.component';

@Component({
  selector: 'app-online-lobby',
  standalone: true,
  imports: [
    FormsModule,
    RutaLogoComponent,
    VehicleAvatarComponent,
    RulesDialogComponent,
    FloatingChatComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="min-h-dvh ruta-felt-surface p-3 sm:p-5 flex flex-col justify-between">
      <div class="max-w-6xl w-full mx-auto space-y-4">
        <header class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 flex-wrap">
            <app-ruta-logo variant="compact" />
            <span class="ruta-ticket-badge text-xs">
              <i class="fa-solid fa-earth-americas text-[#BD4938]" aria-hidden="true"></i>
              Multijugador Online · 2 a 6 Individual
            </span>
          </div>

          <div class="flex items-center flex-wrap gap-2">
            <button
              type="button"
              class="ruta-btn text-xs"
              [class.ruta-btn-green]="sounds.musicEnabled()"
              [class.ruta-btn-cream]="!sounds.musicEnabled()"
              (click)="sounds.toggleMusic()"
            >
              <i class="fa-solid" [class.fa-music]="sounds.musicEnabled()" [class.fa-volume-xmark]="!sounds.musicEnabled()" aria-hidden="true"></i>
              {{ sounds.musicEnabled() ? 'Música ON' : 'Música OFF' }}
            </button>
            <button type="button" class="ruta-btn ruta-btn-cream text-xs" (click)="goProfile()">
              <i class="fa-solid fa-id-card" aria-hidden="true"></i>
              {{ auth.profile()?.displayName || 'Mi Perfil' }}
            </button>
            <button type="button" class="ruta-btn ruta-btn-blue text-xs" (click)="rulesOpen.set(true)">
              <i class="fa-solid fa-book-open" aria-hidden="true"></i>
              Reglas
            </button>
            <button type="button" class="ruta-btn ruta-btn-red text-xs" (click)="goHome()">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              Portada
            </button>
          </div>
        </header>

        @if (!auth.isOnlineReady) {
          <section class="ruta-poster-card p-5 border-[#BD4938] space-y-2">
            <h1 class="font-display text-xl text-[#BD4938] m-0">Servicios Firebase pendientes de configurar</h1>
            <p class="text-sm text-[#423B32] m-0">
              Para jugar en línea, verifica Cloud Firestore y Realtime Database en tu proyecto Firebase (<code>rutagameweb</code>) junto con <code>src/environments/environment.ts</code>. También puedes jugar en modo local desde Nueva Partida.
            </p>
            <button type="button" class="ruta-btn ruta-btn-cream text-xs" (click)="goLocalLobby()">
              Ir a Partida Local / CPU
            </button>
          </section>
        }

        @if (combinedError(); as err) {
          <div class="p-3 rounded-xl bg-[#BD4938] text-[#F5EBD5] border-2 border-[#2B261F] text-sm font-semibold flex items-center justify-between gap-2">
            <span><i class="fa-solid fa-triangle-exclamation mr-2" aria-hidden="true"></i>{{ err }}</span>
            <button type="button" class="text-xs underline" (click)="clearErrors()">Cerrar</button>
          </div>
        }

        @if (roomService.notice(); as note) {
          <div class="p-3 rounded-xl bg-[#D9A441] text-[#2B261F] border-2 border-[#2B261F] text-sm font-semibold flex items-center justify-between gap-2">
            <span><i class="fa-solid fa-circle-info mr-2" aria-hidden="true"></i>{{ note }}</span>
            <button type="button" class="text-xs underline" (click)="roomService.clearNotice()">Cerrar</button>
          </div>
        }

        @if (copiedBanner()) {
          <div class="p-2.5 rounded-xl bg-[#253D36] text-[#E9D8B5] border-2 border-[#D9A441] text-xs font-semibold">
            <i class="fa-solid fa-check text-[#D9A441] mr-1.5" aria-hidden="true"></i>
            {{ copiedBanner() }}
          </div>
        }

        @if (!auth.profile()) {
          <!-- Acceso rápido inline si aún no creó perfil -->
          <section class="ruta-poster-card p-5 max-w-xl mx-auto space-y-3">
            <h1 class="font-display text-xl text-[#253D36] m-0">Crea tu perfil rápido para entrar a salas</h1>
            <p class="text-xs text-[#423B32]/85 m-0">
              Elige tu apodo y vehículo clásico colombiano, o inicia sesión con tu correo desde <button type="button" class="underline font-bold" (click)="goProfile()">Mi Perfil</button>.
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block space-y-1">
                <span class="font-card text-xs font-bold uppercase text-[#423B32]">Apodo (2–24)</span>
                <input
                  type="text"
                  maxlength="24"
                  placeholder="Ej. Andrés (Pereira)"
                  class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm font-semibold"
                  [ngModel]="quickName()"
                  (ngModelChange)="quickName.set($event)"
                />
              </label>
              <label class="block space-y-1">
                <span class="font-card text-xs font-bold uppercase text-[#423B32]">Ciudad</span>
                <input
                  type="text"
                  maxlength="36"
                  placeholder="Ej. Pereira"
                  class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm"
                  [ngModel]="quickCity()"
                  (ngModelChange)="quickCity.set($event)"
                />
              </label>
            </div>

            <div>
              <span class="block font-card text-xs font-bold uppercase text-[#423B32] mb-1.5">Vehículo</span>
              <div class="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                @for (veh of assets.vehicleIdentities; track veh.id) {
                  <button
                    type="button"
                    class="p-1.5 rounded-lg border-2 flex items-center gap-1.5"
                    [class.bg-[#D9A441]]="quickVehicle() === veh.id"
                    [class.bg-[#E9D8B5]]="quickVehicle() !== veh.id"
                    [class.border-[#2B261F]]="quickVehicle() === veh.id"
                    [class.border-[#423B32]/40]="quickVehicle() !== veh.id"
                    (click)="quickVehicle.set(veh.id)"
                  >
                    <span class="w-3.5 h-3.5 rounded-full border border-[#2B261F] shrink-0" [style.backgroundColor]="veh.colorHex"></span>
                    <span class="font-card text-[10px] font-bold truncate">{{ veh.label }}</span>
                  </button>
                }
              </div>
            </div>

            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                class="ruta-btn ruta-btn-primary text-sm flex-1 justify-center py-2.5"
                [disabled]="auth.loading() || !auth.isOnlineReady"
                (click)="quickGuestLogin()"
              >
                <i class="fa-solid fa-user-check" aria-hidden="true"></i>
                Entrar como Piloto
              </button>
              <button type="button" class="ruta-btn ruta-btn-cream text-sm" (click)="goProfile()">
                Ingresar con correo
              </button>
            </div>
          </section>
        } @else if (roomService.isInRoom() && roomService.roomMeta(); as meta) {
          <!-- Sala de espera en vivo -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <section class="lg:col-span-5 ruta-poster-card p-4 sm:p-5 space-y-4">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="font-card text-[10px] uppercase font-bold text-[#BD4938]">Sala de Espera Online</span>
                  <h1 class="font-display text-xl text-[#253D36] m-0">{{ meta.name }}</h1>
                </div>
                <span class="px-2.5 py-1 rounded-lg bg-[#253D36] text-[#D9A441] font-display text-base tracking-widest border border-[#2B261F]">
                  {{ meta.code }}
                </span>
              </div>

              <div class="flex flex-wrap gap-2">
                <button type="button" class="ruta-btn ruta-btn-cream text-xs flex-1 justify-center" (click)="copyCode(meta.code)">
                  <i class="fa-solid fa-copy" aria-hidden="true"></i>
                  Copiar código
                </button>
                <button type="button" class="ruta-btn ruta-btn-blue text-xs flex-1 justify-center" (click)="copyInviteLink(meta.code)">
                  <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
                  Copiar enlace
                </button>
              </div>

              <div class="p-3 rounded-lg bg-[#E9D8B5] border border-[#423B32] space-y-2 text-xs">
                <div class="font-card font-bold uppercase text-[#253D36]">
                  Reglas de la sala · Cupo {{ roomService.seatedPlayers().length }}/{{ meta.maxPlayers }}
                </div>
                <label class="flex items-center justify-between gap-2">
                  <span>Meta exacta de 1.000 km</span>
                  <input
                    type="checkbox"
                    class="w-4 h-4 accent-[#BD4938]"
                    [disabled]="!roomService.isHost()"
                    [ngModel]="meta.rulesConfig.exactTargetKm"
                    (ngModelChange)="toggleExactTarget($event)"
                  />
                </label>
                <label class="flex items-center justify-between gap-2">
                  <span>Exigir Arranque antes de recibir ataques</span>
                  <input
                    type="checkbox"
                    class="w-4 h-4 accent-[#BD4938]"
                    [disabled]="!roomService.isHost()"
                    [ngModel]="meta.rulesConfig.requireStartBeforeHazard"
                    (ngModelChange)="toggleRequireStart($event)"
                  />
                </label>
              </div>

              <div class="space-y-2">
                @if (roomService.isHost()) {
                  @if (roomService.seatedPlayers().length < meta.maxPlayers) {
                    <button
                      type="button"
                      class="ruta-btn ruta-btn-cream text-xs w-full justify-center"
                      (click)="roomService.addBotToRoom()"
                    >
                      <i class="fa-solid fa-robot" aria-hidden="true"></i>
                      Añadir piloto automático (CPU)
                    </button>
                  }

                  <button
                    type="button"
                    class="ruta-btn ruta-btn-primary text-base w-full justify-center py-3"
                    [disabled]="roomService.seatedPlayers().length < 2 || roomService.loading()"
                    (click)="startOnlineMatch()"
                  >
                    <i class="fa-solid fa-flag-checkered" aria-hidden="true"></i>
                    INICIAR CARRERA ONLINE ({{ roomService.seatedPlayers().length }}/{{ meta.maxPlayers }})
                  </button>
                  @if (roomService.seatedPlayers().length < 2) {
                    <p class="text-[11px] text-[#BD4938] font-semibold text-center m-0">
                      Esperando al menos 2 participantes para iniciar (puedes invitar amigos o añadir un CPU).
                    </p>
                  }
                } @else {
                  <button
                    type="button"
                    class="ruta-btn text-sm w-full justify-center py-2.5"
                    [class.ruta-btn-green]="!mySeat()?.ready"
                    [class.ruta-btn-cream]="mySeat()?.ready"
                    (click)="roomService.toggleReady()"
                  >
                    <i class="fa-solid" [class.fa-check]="!mySeat()?.ready" [class.fa-clock]="mySeat()?.ready" aria-hidden="true"></i>
                    {{ mySeat()?.ready ? 'Listo (Esperando al anfitrión)' : 'Marcar Estoy Listo' }}
                  </button>
                }

                <button
                  type="button"
                  class="ruta-btn ruta-btn-cream text-xs w-full justify-center"
                  (click)="roomService.leaveRoom()"
                >
                  <i class="fa-solid fa-door-open" aria-hidden="true"></i>
                  Salir de la sala
                </button>

                @if (roomService.isHost()) {
                  @if (confirmDeleteId() === meta.roomId) {
                    <div class="flex gap-1.5">
                      <button
                        type="button"
                        class="ruta-btn ruta-btn-red text-xs flex-1 justify-center"
                        [disabled]="roomService.loading()"
                        (click)="confirmDeleteRoom(meta.roomId, meta.code)"
                      >
                        <i class="fa-solid fa-trash" aria-hidden="true"></i>
                        Confirmar eliminar
                      </button>
                      <button
                        type="button"
                        class="ruta-btn ruta-btn-cream text-xs"
                        (click)="confirmDeleteId.set(null)"
                      >
                        Cancelar
                      </button>
                    </div>
                  } @else {
                    <button
                      type="button"
                      class="ruta-btn ruta-btn-red text-xs w-full justify-center"
                      (click)="confirmDeleteId.set(meta.roomId)"
                    >
                      <i class="fa-solid fa-trash" aria-hidden="true"></i>
                      Eliminar sala
                    </button>
                  }
                }
              </div>
            </section>

            <!-- Pilotos sentados -->
            <section class="lg:col-span-7 ruta-poster-card p-4 sm:p-5 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h2 class="font-display text-lg text-[#253D36] m-0">
                  Pilotos en la Parrilla de Salida
                </h2>
                <span class="font-card text-xs font-bold text-[#423B32]/80">
                  Chat flotante disponible abajo a la derecha
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                @for (seat of roomService.seatedPlayers(); track seat.uid) {
                  <article class="p-3 rounded-xl bg-[#E9D8B5] border-2 border-[#423B32] space-y-2">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2 min-w-0">
                        <app-vehicle-avatar [vehicle]="seat.vehicle" [size]="38" />
                        <div class="min-w-0">
                          <div class="font-card font-bold text-sm text-[#2B261F] truncate">
                            {{ seat.displayName }}
                            @if (seat.uid === meta.hostUid) {
                              <i class="fa-solid fa-crown text-[#D9A441] ml-1" title="Anfitrión"></i>
                            }
                          </div>
                          <div class="text-[11px] text-[#423B32]/80 truncate">
                            {{ seat.city || 'Piloto individual' }}
                          </div>
                        </div>
                      </div>

                      <div class="flex flex-col items-end gap-1 shrink-0">
                        <span
                          class="px-2 py-0.5 rounded-full text-[10px] font-card font-bold uppercase"
                          [class.bg-[#253D36]]="seat.ready"
                          [class.text-[#E9D8B5]]="seat.ready"
                          [class.bg-[#D9A441]]="!seat.ready"
                          [class.text-[#2B261F]]="!seat.ready"
                        >
                          {{ seat.ready ? 'Listo' : 'En espera' }}
                        </span>
                        <span class="text-[10px] font-card" [class.text-[#253D36]]="seat.connected" [class.text-[#BD4938]]="!seat.connected">
                          <i class="fa-solid fa-circle text-[7px] mr-1" aria-hidden="true"></i>
                          {{ seat.connected ? 'Conectado' : 'Sin conexión' }}
                        </span>
                      </div>
                    </div>

                    @if (seat.uid === auth.user()?.uid) {
                      <div class="flex items-center justify-between gap-1.5 pt-1 border-t border-[#423B32]/20">
                        <span class="font-card text-[10px] uppercase font-bold text-[#423B32]">Tu vehículo:</span>
                        <div class="flex items-center gap-1">
                          @for (veh of assets.vehicleIdentities; track veh.id) {
                            <button
                              type="button"
                              class="w-5 h-5 rounded-full border-2"
                              [style.backgroundColor]="veh.colorHex"
                              [class.border-[#2B261F]]="seat.vehicle === veh.id"
                              [class.scale-115]="seat.vehicle === veh.id"
                              [class.border-white]="seat.vehicle !== veh.id"
                              [title]="veh.label"
                              (click)="roomService.selectSeatVehicle(veh.id)"
                            ></button>
                          }
                        </div>
                      </div>
                    } @else if (seat.isBot && roomService.isHost()) {
                      <button
                        type="button"
                        class="text-[11px] text-[#BD4938] font-bold underline"
                        (click)="roomService.removeBotFromRoom(seat.uid)"
                      >
                        Quitar CPU
                      </button>
                    }
                  </article>
                }
              </div>
            </section>
          </div>
        } @else {
          <!-- Explorador / Creador de Salas Online -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <!-- Crear nueva sala -->
            <section class="lg:col-span-5 ruta-poster-card p-4 sm:p-5 space-y-4">
              <div>
                <h1 class="font-display text-xl text-[#253D36] m-0">Crear Sala Online</h1>
                <p class="text-xs text-[#423B32]/85 mt-1 mb-0">
                  Compite individualmente con de 2 a 6 jugadores en tiempo real.
                </p>
              </div>

              <label class="block space-y-1">
                <span class="font-card text-xs font-bold uppercase text-[#423B32]">Nombre de la sala</span>
                <input
                  type="text"
                  maxlength="40"
                  placeholder="Ej. Vuelta a Colombia"
                  class="w-full px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] text-sm font-semibold"
                  [ngModel]="roomName()"
                  (ngModelChange)="roomName.set($event)"
                />
              </label>

              <div>
                <span class="block font-card text-xs font-bold uppercase text-[#423B32] mb-1.5">
                  Máximo de participantes (2 a 6)
                </span>
                <div class="grid grid-cols-5 gap-1.5">
                  @for (count of playerCounts; track count) {
                    <button
                      type="button"
                      class="ruta-btn text-sm py-2 px-0 justify-center"
                      [class.ruta-btn-primary]="maxPlayers() === count"
                      [class.ruta-btn-cream]="maxPlayers() !== count"
                      (click)="maxPlayers.set(count)"
                    >
                      {{ count }}
                    </button>
                  }
                </div>
              </div>

              <div class="p-3 rounded-lg bg-[#E9D8B5] border border-[#423B32] space-y-2 text-xs">
                <label class="flex items-center justify-between gap-2 cursor-pointer">
                  <span>Sala pública (visible en la lista)</span>
                  <input
                    type="checkbox"
                    class="w-4 h-4 accent-[#BD4938]"
                    [ngModel]="isPublic()"
                    (ngModelChange)="isPublic.set($event)"
                  />
                </label>
                <label class="flex items-center justify-between gap-2 cursor-pointer">
                  <span>Meta exacta de 1.000 km</span>
                  <input
                    type="checkbox"
                    class="w-4 h-4 accent-[#BD4938]"
                    [ngModel]="exactTargetKm()"
                    (ngModelChange)="exactTargetKm.set($event)"
                  />
                </label>
              </div>

              <button
                type="button"
                class="ruta-btn ruta-btn-primary text-base w-full justify-center py-3"
                [disabled]="roomService.loading() || !auth.isOnlineReady"
                (click)="createRoom()"
              >
                <i class="fa-solid fa-plus-circle" aria-hidden="true"></i>
                CREAR SALA
              </button>
            </section>

            <!-- Unirse por código o salas públicas -->
            <section class="lg:col-span-7 ruta-poster-card p-4 sm:p-5 space-y-4">
              @if (roomService.myReconnectableRooms().length > 0) {
                <div class="p-3 rounded-xl bg-[#D9A441]/25 border-2 border-[#D9A441] space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <h2 class="font-display text-base text-[#253D36] m-0">
                      <i class="fa-solid fa-plug-circle-check text-[#BD4938] mr-1.5" aria-hidden="true"></i>
                      Tus Salas Activas (Volver a conectar)
                    </h2>
                  </div>
                  @for (myRoom of roomService.myReconnectableRooms(); track myRoom.code) {
                    <article class="p-2.5 rounded-lg bg-[#F5EBD5] border border-[#423B32] flex flex-wrap items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="font-card font-bold text-sm text-[#253D36] truncate">
                          {{ myRoom.name }}
                          <span class="ml-1 px-1.5 py-0.5 rounded bg-[#253D36] text-[#D9A441] text-[10px] tracking-wider">
                            {{ myRoom.code }}
                          </span>
                          <span
                            class="ml-1 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold"
                            [class.bg-[#BD4938]]="myRoom.status === 'playing'"
                            [class.text-[#F5EBD5]]="myRoom.status === 'playing'"
                            [class.bg-[#E9D8B5]]="myRoom.status === 'waiting'"
                            [class.text-[#253D36]]="myRoom.status === 'waiting'"
                          >
                            {{ myRoom.status === 'playing' ? 'En partida' : 'En espera' }}
                          </span>
                        </div>
                        <div class="text-xs text-[#423B32]/85">
                          {{ myRoom.playerCount }}/{{ myRoom.maxPlayers }} pilotos · Anfitrión: {{ myRoom.hostName }}
                        </div>
                      </div>
                      <div class="flex items-center gap-1.5">
                        <button
                          type="button"
                          class="ruta-btn ruta-btn-green text-xs"
                          [disabled]="roomService.loading()"
                          (click)="reconnect(myRoom.code)"
                        >
                          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
                          Reconectar
                        </button>
                        @if (myRoom.hostUid === auth.user()?.uid) {
                          @if (confirmDeleteId() === myRoom.roomId) {
                            <button
                              type="button"
                              class="ruta-btn ruta-btn-red text-xs"
                              [disabled]="roomService.loading()"
                              (click)="confirmDeleteRoom(myRoom.roomId, myRoom.code)"
                            >
                              ¿Confirmar?
                            </button>
                          } @else {
                            <button
                              type="button"
                              class="ruta-btn ruta-btn-red text-xs"
                              title="Eliminar sala"
                              (click)="confirmDeleteId.set(myRoom.roomId)"
                            >
                              <i class="fa-solid fa-trash" aria-hidden="true"></i>
                              Eliminar
                            </button>
                          }
                        }
                      </div>
                    </article>
                  }
                </div>
              }

              <div class="space-y-2 pb-3 border-b-2 border-dashed border-[#423B32]/30">
                <h2 class="font-display text-lg text-[#253D36] m-0">Unirse con Código de Invitación</h2>
                <div class="flex flex-wrap gap-2">
                  <input
                    type="text"
                    maxlength="6"
                    placeholder="EJ. RUTA26"
                    class="flex-1 min-w-[160px] px-3 py-2 rounded-lg bg-[#F5EBD5] border-2 border-[#423B32] font-display text-base uppercase tracking-widest"
                    [ngModel]="joinCode()"
                    (ngModelChange)="joinCode.set($event.toUpperCase())"
                  />
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-green text-sm px-5"
                    [disabled]="roomService.loading() || joinCode().trim().length < 6"
                    (click)="joinByCode(joinCode())"
                  >
                    <i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i>
                    Entrar a Sala
                  </button>
                </div>
              </div>

              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-display text-lg text-[#253D36] m-0">Salas Públicas Abiertas</h2>
                  <span class="font-card text-xs text-[#423B32]/80">
                    {{ roomService.publicRooms().length }} disponibles
                  </span>
                </div>

                @for (room of roomService.publicRooms(); track room.code) {
                  <article class="p-3 rounded-xl bg-[#E9D8B5] border border-[#423B32] flex flex-wrap items-center justify-between gap-3">
                    <div class="min-w-0">
                      <div class="font-card font-bold text-sm text-[#253D36] truncate">
                        {{ room.name }}
                        <span class="ml-1.5 px-1.5 py-0.5 rounded bg-[#253D36] text-[#D9A441] text-[10px] tracking-wider">
                          {{ room.code }}
                        </span>
                      </div>
                      <div class="text-xs text-[#423B32]/85">
                        Anfitrión: {{ room.hostName }} · {{ room.playerCount }}/{{ room.maxPlayers }} pilotos
                      </div>
                    </div>

                    <div class="flex items-center gap-1.5">
                      @if (isSeatedIn(room.participantUids)) {
                        <button
                          type="button"
                          class="ruta-btn ruta-btn-green text-xs"
                          [disabled]="roomService.loading()"
                          (click)="reconnect(room.code)"
                        >
                          Reconectar
                        </button>
                      } @else {
                        <button
                          type="button"
                          class="ruta-btn ruta-btn-primary text-xs"
                          [disabled]="roomService.loading() || room.playerCount >= room.maxPlayers"
                          (click)="joinByCode(room.code)"
                        >
                          {{ room.playerCount >= room.maxPlayers ? 'Llena' : 'Unirse' }}
                        </button>
                      }

                      @if (room.hostUid === auth.user()?.uid) {
                        @if (confirmDeleteId() === room.roomId) {
                          <button
                            type="button"
                            class="ruta-btn ruta-btn-red text-xs"
                            [disabled]="roomService.loading()"
                            (click)="confirmDeleteRoom(room.roomId, room.code)"
                          >
                            ¿Eliminar?
                          </button>
                        } @else {
                          <button
                            type="button"
                            class="ruta-btn ruta-btn-red text-xs"
                            title="Eliminar sala"
                            (click)="confirmDeleteId.set(room.roomId)"
                          >
                            <i class="fa-solid fa-trash" aria-hidden="true"></i>
                          </button>
                        }
                      }
                    </div>
                  </article>
                } @empty {
                  <div class="p-6 rounded-xl bg-[#E9D8B5]/60 border border-dashed border-[#423B32]/40 text-center space-y-2">
                    <p class="font-card text-sm text-[#423B32] m-0">
                      No hay salas públicas abiertas en este momento. ¡Crea una y comparte el código!
                    </p>
                  </div>
                }
              </div>
            </section>
          </div>
        }
      </div>

      <footer class="text-center text-xs text-[#E9D8B5]/70 pt-3 font-card">
        RUTA Online · Salas individuales en tiempo real (2 a 6 jugadores)
      </footer>
    </main>

    <app-rules-dialog [(visible)]="rulesOpen" />
    @if (roomService.isInRoom()) {
      <app-floating-chat />
    }
  `
})
export class OnlineLobbyComponent implements OnInit, OnDestroy {
  protected readonly auth = inject(AuthService);
  protected readonly roomService = inject(OnlineRoomService);
  protected readonly assets = inject(AssetManagementService);
  protected readonly sounds = inject(SoundEffectsService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly rulesOpen = signal(false);
  protected readonly copiedBanner = signal<string | null>(null);
  protected readonly confirmDeleteId = signal<string | null>(null);

  protected readonly quickName = signal('Piloto Colombia');
  protected readonly quickCity = signal('Bogotá');
  protected readonly quickVehicle = signal<VehicleId>('yellow');

  protected readonly roomName = signal('Travesía Andina');
  protected readonly maxPlayers = signal(4);
  protected readonly isPublic = signal(true);
  protected readonly exactTargetKm = signal(false);
  protected readonly joinCode = signal('');
  protected readonly playerCounts = [2, 3, 4, 5, 6];

  protected readonly combinedError = computed(
    () => this.roomService.error() || this.auth.error()
  );

  protected readonly mySeat = computed(() => {
    const uid = this.auth.user()?.uid;
    return this.roomService.roomPlayers().find((p) => p.uid === uid) ?? null;
  });

  private pendingInviteCode: string | null = null;

  constructor() {
    effect(() => {
      const meta = this.roomService.roomMeta();
      if (meta && meta.status === 'playing' && this.roomService.publicGame()) {
        void this.router.navigate(['/table']);
      }
    });

    effect(() => {
      if (
        this.pendingInviteCode &&
        this.auth.profile() &&
        !this.roomService.isInRoom() &&
        !this.roomService.loading()
      ) {
        const code = this.pendingInviteCode;
        this.pendingInviteCode = null;
        void this.roomService.joinRoomByCode(code);
      }
    });
  }

  ngOnInit(): void {
    this.roomService.startPublicRoomsFeed();
    const paramCode =
      this.route.snapshot.paramMap.get('code') ??
      this.route.snapshot.queryParamMap.get('code');
    if (paramCode) {
      const clean = paramCode.toUpperCase().slice(0, 6);
      this.joinCode.set(clean);
      this.pendingInviteCode = clean;
    }
  }

  ngOnDestroy(): void {
    this.roomService.stopPublicRoomsFeed();
  }

  protected clearErrors(): void {
    this.roomService.clearError();
    this.auth.clearError();
  }

  protected async quickGuestLogin(): Promise<void> {
    await this.auth.signInAsGuest(
      this.quickName(),
      this.quickCity(),
      this.quickVehicle()
    );
  }

  protected async createRoom(): Promise<void> {
    await this.roomService.createRoom({
      name: this.roomName(),
      maxPlayers: this.maxPlayers(),
      isPublic: this.isPublic(),
      rulesConfig: {
        ...DEFAULT_RULE_CONFIG,
        exactTargetKm: this.exactTargetKm()
      }
    });
  }

  protected async joinByCode(code: string): Promise<void> {
    await this.roomService.joinRoomByCode(code);
  }

  protected async reconnect(code: string): Promise<void> {
    await this.roomService.reconnectToRoom(code);
  }

  protected async confirmDeleteRoom(roomId: string, code: string): Promise<void> {
    this.confirmDeleteId.set(null);
    await this.roomService.deleteRoom(roomId, code);
  }

  protected isSeatedIn(participantUids: string[] | undefined): boolean {
    const uid = this.auth.user()?.uid;
    return Boolean(uid && participantUids?.includes(uid));
  }

  protected toggleExactTarget(exact: boolean): void {
    const meta = this.roomService.roomMeta();
    if (!meta) {
      return;
    }
    void this.roomService.updateRoomRules({ ...meta.rulesConfig, exactTargetKm: exact });
  }

  protected toggleRequireStart(reqStart: boolean): void {
    const meta = this.roomService.roomMeta();
    if (!meta) {
      return;
    }
    void this.roomService.updateRoomRules({
      ...meta.rulesConfig,
      requireStartBeforeHazard: reqStart
    });
  }

  protected async startOnlineMatch(): Promise<void> {
    const ok = await this.roomService.startOnlineMatch();
    if (ok) {
      void this.router.navigate(['/table']);
    }
  }

  protected copyCode(code: string): void {
    void navigator.clipboard?.writeText(code).catch(() => undefined);
    this.showCopied(`Código ${code} copiado al portapapeles.`);
  }

  protected copyInviteLink(code: string): void {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/online?code=${code}`
        : `https://rutagameweb.web.app/online?code=${code}`;
    void navigator.clipboard?.writeText(url).catch(() => undefined);
    this.showCopied(`Enlace de invitación copiado (${code}).`);
  }

  private showCopied(msg: string): void {
    this.copiedBanner.set(msg);
    setTimeout(() => {
      if (this.copiedBanner() === msg) {
        this.copiedBanner.set(null);
      }
    }, 2800);
  }

  protected goProfile(): void {
    void this.router.navigate(['/profile']);
  }

  protected goLocalLobby(): void {
    void this.router.navigate(['/lobby']);
  }

  protected goHome(): void {
    void this.router.navigate(['/']);
  }
}
