import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { Router } from '@angular/router';
import gsap from 'gsap';
import { SoundEffectsService } from '../../core/audio/sound-effects.service';
import { OnlineRoomService } from '../../core/realtime/online-room.service';
import { GameSessionService } from '../../core/session/game-session.service';
import { CARD_CATALOG } from '../../engine/catalog/card-catalog';
import { PlayerState } from '../../engine/models/game.model';
import { getPlayerScoreBreakdown, ScoreBreakdown } from '../../engine/scoring/scoring-system';
import { FloatingChatComponent } from '../../shared/components/floating-chat/floating-chat.component';
import { GameCardComponent } from '../../shared/components/game-card/game-card.component';
import { RulesDialogComponent } from '../../shared/components/rules-dialog/rules-dialog.component';
import { RutaLogoComponent } from '../../shared/components/ruta-logo/ruta-logo.component';
import { VehicleAvatarComponent } from '../../shared/components/vehicle-avatar/vehicle-avatar.component';
import { prefersReducedMotion } from '../../shared/utils/motion.util';
import { CardZoneComponent } from './components/card-zone/card-zone.component';
import { PlayerPanelComponent } from './components/player-panel/player-panel.component';
import { RouteTrackComponent } from './components/route-track/route-track.component';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [
    RutaLogoComponent,
    GameCardComponent,
    RulesDialogComponent,
    RouteTrackComponent,
    PlayerPanelComponent,
    CardZoneComponent,
    VehicleAvatarComponent,
    FloatingChatComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .board-shell {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem 4.5rem;
    }

    @media (min-width: 768px) {
      .board-shell {
        padding-bottom: 0.85rem;
      }
    }

    .board-topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.4rem 0.65rem;
      border-radius: 12px;
      background: rgba(26, 44, 39, 0.88);
      border: 1.5px solid rgba(233, 216, 181, 0.3);
    }

    .deck-stack {
      position: relative;
      display: inline-block;
    }

    .deck-stack::before,
    .deck-stack::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 8px;
      border: 2px solid var(--ruta-ink);
      background: var(--ruta-green-deep);
      pointer-events: none;
    }

    .deck-stack::before {
      transform: translate(4px, 4px);
      z-index: 0;
    }

    .deck-stack::after {
      transform: translate(2px, 2px);
      z-index: 1;
    }

    .hand-rail {
      display: flex;
      align-items: flex-end;
      justify-content: safe center;
      gap: 0.45rem;
      overflow-x: auto;
      padding: 1rem 0.5rem 0.25rem;
    }

    .mobile-draw-fab {
      position: fixed;
      left: max(0.85rem, env(safe-area-inset-left));
      bottom: max(0.85rem, env(safe-area-inset-bottom));
      z-index: 44;
      box-shadow: 0 10px 24px rgba(15, 22, 20, 0.62);
      border: 2px solid #e9d8b5;
    }

    @media (max-width: 767px) {
      .hand-rail {
        --card-width: 82px;
        gap: 0.35rem;
      }
    }
  `,
  template: `
    @if (session.gameState(); as state) {
      <main class="board-shell ruta-felt-surface">
        <!-- Barra superior -->
        <header class="board-topbar">
          <div class="flex items-center gap-2.5 flex-wrap">
            <app-ruta-logo variant="compact" />
            @if (session.isOnlineMatch() && onlineRooms.roomMeta(); as meta) {
              <span class="px-2 py-0.5 rounded bg-[#344E69] text-[#F5EBD5] font-card text-[11px] font-bold">
                <i class="fa-solid fa-earth-americas text-[#D9A441] mr-1" aria-hidden="true"></i>
                Sala {{ meta.code }}
              </span>
            }
            <span class="ruta-ticket-badge text-[11px]">
              Turno {{ state.turnNumber }} · {{ activePlayer()!.name }}
            </span>

            @if (state.phase === 'finished') {
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D9A441] text-[#2B261F] font-card text-xs font-bold">
                <i class="fa-solid fa-trophy" aria-hidden="true"></i>
                Carrera Finalizada
              </span>
            } @else if (session.isOnlineMatch() && !session.canActInCurrentTurn() && state.phase !== 'reaction') {
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#423B32] text-[#E9D8B5] font-card text-xs font-bold">
                <i class="fa-solid fa-hourglass-half" aria-hidden="true"></i>
                Esperando a {{ activePlayer()!.name }}
              </span>
            } @else if (state.phase === 'draw') {
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D9A441] text-[#2B261F] font-card text-xs font-bold">
                <i class="fa-solid fa-hand-holding" aria-hidden="true"></i>
                Fase 1/2: Roba 1 carta
              </span>
            } @else if (state.phase === 'action') {
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E9D8B5] text-[#253D36] font-card text-xs font-bold">
                <i class="fa-solid fa-compass" aria-hidden="true"></i>
                Fase 2/2: Juega o descarta 1 carta
              </span>
            } @else if (state.phase === 'reaction') {
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#BD4938] text-[#F5EBD5] font-card text-xs font-bold">
                <i class="fa-solid fa-bolt" aria-hidden="true"></i>
                Ventana de Coup Fourré
              </span>
            }
          </div>

          <div class="flex items-center flex-wrap gap-1.5">
            <button
              type="button"
              class="ruta-btn text-[11px] py-1 px-2.5"
              [class.ruta-btn-green]="sounds.musicEnabled()"
              [class.ruta-btn-cream]="!sounds.musicEnabled()"
              (click)="sounds.toggleMusic()"
              [attr.aria-pressed]="sounds.musicEnabled()"
              title="Activar o desactivar música de fondo"
            >
              <i class="fa-solid" [class.fa-music]="sounds.musicEnabled()" [class.fa-volume-xmark]="!sounds.musicEnabled()" aria-hidden="true"></i>
              {{ sounds.musicEnabled() ? 'Música ON' : 'Música OFF' }}
            </button>

            <button
              type="button"
              class="ruta-btn text-[11px] py-1 px-2.5"
              [class.ruta-btn-green]="!sounds.muted()"
              [class.ruta-btn-cream]="sounds.muted()"
              (click)="sounds.toggleMute()"
              [attr.aria-pressed]="!sounds.muted()"
              title="Activar o silenciar efectos sonoros retro"
            >
              <i class="fa-solid" [class.fa-volume-high]="!sounds.muted()" [class.fa-volume-xmark]="sounds.muted()" aria-hidden="true"></i>
              {{ sounds.muted() ? 'Efectos OFF' : 'Efectos ON' }}
            </button>

            @if (!session.isOnlineMatch()) {
              <button
                type="button"
                class="ruta-btn text-[11px] py-1 px-2.5"
                [class.ruta-btn-green]="session.usePrivacyCurtain()"
                [class.ruta-btn-cream]="!session.usePrivacyCurtain()"
                (click)="session.togglePrivacyCurtain(!session.usePrivacyCurtain())"
                title="Ocultar cartas entre turnos de jugadores humanos"
              >
                <i class="fa-solid" [class.fa-eye-slash]="session.usePrivacyCurtain()" [class.fa-eye]="!session.usePrivacyCurtain()" aria-hidden="true"></i>
                {{ session.usePrivacyCurtain() ? 'Privacidad ON' : 'Privacidad OFF' }}
              </button>
            }

            <button type="button" class="ruta-btn ruta-btn-blue text-[11px] py-1 px-2.5" (click)="rulesOpen.set(true)">
              <i class="fa-solid fa-book-open" aria-hidden="true"></i>
              Reglas
            </button>

            @if (session.isOnlineMatch()) {
              <button
                type="button"
                class="ruta-btn ruta-btn-cream text-[11px] py-1 px-2.5"
                (click)="leaveOnlineRoom()"
                title="Salir de esta vista manteniendo tu asiento para reconectar luego"
              >
                <i class="fa-solid fa-door-open" aria-hidden="true"></i>
                Salir Sala
              </button>

              @if (onlineRooms.isHost()) {
                @if (confirmDeleteRoom()) {
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-red text-[11px] py-1 px-2.5"
                    (click)="deleteOnlineRoom()"
                  >
                    <i class="fa-solid fa-trash" aria-hidden="true"></i>
                    ¿Confirmar eliminar?
                  </button>
                } @else {
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-red text-[11px] py-1 px-2.5"
                    (click)="confirmDeleteRoom.set(true)"
                    title="Eliminar esta sala para todos los jugadores"
                  >
                    <i class="fa-solid fa-trash" aria-hidden="true"></i>
                    Eliminar
                  </button>
                }
              }
            } @else {
              <button type="button" class="ruta-btn ruta-btn-cream text-[11px] py-1 px-2.5" (click)="goLobby()">
                <i class="fa-solid fa-sliders" aria-hidden="true"></i>
                Nueva Partida
              </button>

              <button type="button" class="ruta-btn ruta-btn-red text-[11px] py-1 px-2.5" (click)="goHome()">
                <i class="fa-solid fa-house" aria-hidden="true"></i>
                Inicio
              </button>
            }
          </div>
        </header>

        <!-- Sugerencia en móvil vertical -->
        <div class="md:hidden portrait:flex hidden items-center justify-center gap-2 px-3 py-1 rounded-lg bg-[#D9A441]/95 text-[#2B261F] font-card text-xs font-bold">
          <i class="fa-solid fa-mobile-screen-button fa-rotate-90" aria-hidden="true"></i>
          Gira tu dispositivo a horizontal para disfrutar la mesa completa.
        </div>

        <!-- Ruta de 1.000 kilómetros -->
        <app-route-track
          [players]="state.players"
          [activePlayerId]="activePlayer()?.id ?? null"
          [targetKm]="state.ruleConfig.targetKm"
        />

        <!-- Panel de pilotos competidores (clic para ver su zona o atacar) -->
        <app-player-panel
          [opponents]="opponents()"
          [targetableIds]="session.targetSelectionValidIds()"
          [inspectedPlayerId]="displayedZonePlayer()?.id ?? null"
          [activePlayerId]="activePlayer()?.id ?? null"
          [targetKm]="state.ruleConfig.targetKm"
          (targetSelected)="onTargetSelected($event)"
          (inspectSelected)="inspectPlayerZone($event)"
        />

        <!-- Ventana de Coup Fourré -->
        @if (state.phase === 'reaction' && state.pendingCoupFourre; as offer) {
          <section class="ruta-poster-card p-3.5 border-[#BD4938] bg-[#F5EBD5]">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="font-display text-lg text-[#BD4938] m-0">
                  ¡Oportunidad de Coup Fourré!
                </h2>
                <p class="text-xs sm:text-sm text-[#423B32] m-0">
                  <strong>{{ playerName(offer.targetPlayerId) }}</strong> tiene en su mano
                  <strong>{{ cardTitle(offer.safetyCode) }}</strong> frente al ataque
                  <strong>{{ cardTitle(offer.hazardCard.code) }}</strong> de {{ playerName(offer.attackerId) }}.
                </p>
              </div>
              @if (session.canRespondCoupFourre()) {
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-primary text-xs"
                    (click)="session.respondCoupFourre(true)"
                  >
                    <i class="fa-solid fa-bolt" aria-hidden="true"></i>
                    ¡Anunciar Coup Fourré! (+200 pts)
                  </button>
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-cream text-xs"
                    (click)="session.respondCoupFourre(false)"
                  >
                    Aceptar peligro
                  </button>
                </div>
              } @else {
                <span class="font-card text-xs font-bold text-[#BD4938]">
                  Esperando respuesta de {{ playerName(offer.targetPlayerId) }}...
                </span>
              }
            </div>
          </section>
        }

        <!-- Podio final de partida -->
        @if (state.phase === 'finished') {
          <section #victoryPanel class="ruta-poster-card p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[#423B32]/40 pb-2">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-trophy text-2xl text-[#D9A441]" aria-hidden="true"></i>
                <div>
                  <h2 class="font-display text-xl text-[#253D36] m-0">
                    ¡Victoria de {{ session.rankedPlayers()[0].name }}!
                  </h2>
                  <p class="text-xs text-[#423B32] m-0">
                    Completó {{ session.rankedPlayers()[0].distanceKm }} km con {{ session.rankedPlayers()[0].score }} puntos.
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-2">
                @if (!session.isOnlineMatch() || onlineRooms.isHost()) {
                  <button type="button" class="ruta-btn ruta-btn-primary text-xs" (click)="session.startNewMatch()">
                    <i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
                    Revancha
                  </button>
                }
                @if (session.isOnlineMatch()) {
                  <button type="button" class="ruta-btn ruta-btn-cream text-xs" (click)="leaveOnlineRoom()">
                    Volver a salas
                  </button>
                } @else {
                  <button type="button" class="ruta-btn ruta-btn-cream text-xs" (click)="goLobby()">
                    Configurar pilotos
                  </button>
                }
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              @for (p of session.rankedPlayers(); track p.id; let pos = $index) {
                @let breakdown = scoreBreakdown(p, state.ruleConfig.targetKm);
                <div class="p-2.5 rounded-lg bg-[#F5EBD5] border border-[#423B32] space-y-1">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="font-card font-bold text-sm text-[#BD4938]">#{{ pos + 1 }}</span>
                      <app-vehicle-avatar [vehicle]="p.vehicle" [size]="28" />
                      <span class="font-card font-bold text-xs truncate">{{ p.name }}</span>
                    </div>
                    <span class="font-card text-xs font-bold text-[#253D36] shrink-0">
                      {{ p.distanceKm }} km · {{ p.score }} pts
                    </span>
                  </div>
                  <p class="text-[10px] text-[#423B32]/85 m-0 font-card">
                    Km: +{{ breakdown.distancePts }}
                    @if (breakdown.safetyPts + breakdown.coupFourrePts > 0) {
                      · Prot: +{{ breakdown.safetyPts + breakdown.coupFourrePts }}
                    }
                    @if (breakdown.completionBonus > 0) {
                      · Meta: +{{ breakdown.completionBonus }}
                    }
                    @if (breakdown.no200Bonus > 0) {
                      · Sin 200: +{{ breakdown.no200Bonus }}
                    }
                    @if (breakdown.allFourSafetiesBonus > 0) {
                      · 4 Prot: +{{ breakdown.allFourSafetiesBonus }}
                    }
                  </p>
                </div>
              }
            </div>
          </section>
        }

        <!-- Centro de mesa: Mazos + Historial + Selector y Zona inspeccionada -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          <div class="lg:col-span-4 rounded-[14px] bg-[#1A2C27]/78 border border-[#E9D8B5]/30 p-3 flex flex-col gap-3">
            <div class="flex items-center justify-around gap-3">
              <!-- Mazo de robo -->
              <div class="flex flex-col items-center gap-1">
                <div class="deck-stack">
                  <app-game-card
                    code="DIST_25"
                    [faceDown]="true"
                    [compact]="true"
                    [interactive]="canDraw()"
                    (cardClick)="session.drawFrom('deck')"
                  />
                </div>
                <span class="font-card text-[11px] font-bold text-[#E9D8B5]">
                  Mazo ({{ state.drawPile.length }})
                </span>
                @if (canDraw()) {
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-primary text-[10px] py-0.5 px-2"
                    (click)="session.drawFrom('deck')"
                  >
                    Robar mazo
                  </button>
                }
              </div>

              <!-- Pila de descartes -->
              <div class="flex flex-col items-center gap-1">
                @if (state.discardPile.length > 0) {
                  <app-game-card
                    [code]="state.discardPile[0].code"
                    [compact]="true"
                    [interactive]="canDrawFromDiscard()"
                    (cardClick)="session.drawFrom('discard')"
                  />
                } @else {
                  <div class="w-[68px] aspect-[2/3] rounded-lg border-2 border-dashed border-[#E9D8B5]/35 flex items-center justify-center text-[10px] font-card text-[#E9D8B5]/65 text-center p-1">
                    Descarte vacío
                  </div>
                }
                <span class="font-card text-[11px] font-bold text-[#E9D8B5]">
                  Descarte ({{ state.discardPile.length }})
                </span>
                @if (canDrawFromDiscard()) {
                  <button
                    type="button"
                    class="ruta-btn ruta-btn-cream text-[10px] py-0.5 px-2"
                    (click)="session.drawFrom('discard')"
                  >
                    Tomar tope
                  </button>
                }
              </div>
            </div>

            <!-- Historial compacto de movimientos -->
            <div class="rounded-lg bg-[#E9D8B5] text-[#423B32] border border-[#423B32] p-2 max-h-24 overflow-y-auto space-y-1">
              <div class="font-card text-[10px] uppercase font-bold text-[#253D36] flex items-center gap-1">
                <i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>
                Historial de la ruta
              </div>
              @for (entry of state.history.slice(0, 6); track $index) {
                <p class="text-[11px] leading-snug m-0">
                  <span class="font-card font-bold text-[#BD4938]">T{{ entry.turnNumber }}:</span>
                  {{ entry.summary }}
                </p>
              }
            </div>
          </div>

          <div class="lg:col-span-8 space-y-2">
            <!-- Barra rápida para inspeccionar la zona de cualquier jugador -->
            <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5" aria-label="Selector de zona de jugador">
              <span class="font-card text-[11px] font-bold text-[#E9D8B5]/85 shrink-0">
                <i class="fa-solid fa-eye mr-1 text-[#D9A441]" aria-hidden="true"></i>Zona:
              </span>
              @for (p of state.players; track p.id) {
                <button
                  type="button"
                  class="shrink-0 px-2.5 py-1 rounded-full font-card text-[11px] font-bold border transition cursor-pointer"
                  [class.bg-[#D9A441]]="displayedZonePlayer()?.id === p.id"
                  [class.text-[#2B261F]]="displayedZonePlayer()?.id === p.id"
                  [class.border-[#2B261F]]="displayedZonePlayer()?.id === p.id"
                  [class.bg-[#1A2C27]]="displayedZonePlayer()?.id !== p.id"
                  [class.text-[#E9D8B5]]="displayedZonePlayer()?.id !== p.id"
                  [class.border-[#E9D8B5]/35]="displayedZonePlayer()?.id !== p.id"
                  (click)="inspectPlayerZone(p.id)"
                >
                  {{ p.name }} ({{ p.distanceKm }} km)
                  @if (handOwner()?.id === p.id) {
                    · Tú
                  }
                </button>
              }
            </div>

            <app-card-zone
              [player]="displayedZonePlayer()!"
              [targetKm]="state.ruleConfig.targetKm"
              [isViewingOther]="isInspectingOther()"
              (returnToMine)="resetZoneInspection()"
            />
          </div>
        </section>

        <!-- Mano del jugador propietario (propia siempre en online; activa en local) -->
        @if (handOwner(); as owner) {
          <section
            class="relative rounded-[14px] bg-[#1A2C27]/88 border-2 border-[#D9A441]/55 px-3 pb-2.5 pt-1.5"
            aria-label="Mano del piloto"
          >
            @if (!session.isOnlineMatch() && !session.handRevealed() && !owner.isBot) {
              <div class="py-6 flex flex-col items-center justify-center gap-2 text-center">
                <p class="font-display text-lg text-[#E9D8B5] m-0">
                  Turno de {{ owner.name }}
                </p>
                <p class="text-xs text-[#E9D8B5]/80 m-0">
                  Asegúrate de que los demás competidores no miren la pantalla.
                </p>
                <button
                  type="button"
                  class="ruta-btn ruta-btn-primary text-xs px-5 py-2"
                  (click)="session.revealActiveHand()"
                >
                  <i class="fa-solid fa-eye" aria-hidden="true"></i>
                  Mostrar mis cartas
                </button>
              </div>
            } @else {
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-card text-xs uppercase tracking-wider text-[#E9D8B5]">
                    Tu mano · {{ owner.name }} ({{ owner.hand.length }} cartas)
                  </span>
                  @if (session.lastActionError(); as err) {
                    <span class="px-2 py-0.5 rounded bg-[#BD4938] text-[#F5EBD5] text-xs font-semibold">
                      {{ err }}
                    </span>
                  }
                </div>

                @if (selectedCardInfo(); as info) {
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-2 py-0.5 rounded bg-[#E9D8B5] text-[#2B261F] text-xs font-semibold">
                      <strong>{{ info.def.title }}:</strong> {{ info.def.description }}
                    </span>

                    @if (state.phase === 'action' && session.canActInCurrentTurn()) {
                      @if (info.validation.valid || info.validation.requiresTarget) {
                        <button
                          type="button"
                          class="ruta-btn ruta-btn-primary text-[11px] py-1 px-3"
                          (click)="session.attemptPlayCard(info.cardId)"
                        >
                          <i class="fa-solid fa-play" aria-hidden="true"></i>
                          Jugar carta
                        </button>
                      } @else if (info.validation.reason) {
                        <span class="px-2 py-0.5 rounded bg-[#423B32] text-[#E9D8B5] text-[11px]">
                          {{ info.validation.reason }}
                        </span>
                      }

                      <button
                        type="button"
                        class="ruta-btn ruta-btn-red text-[11px] py-1 px-3"
                        (click)="session.discardSelectedCard(info.cardId)"
                      >
                        <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
                        Descartar
                      </button>
                    }
                  </div>
                }
              </div>

              @if (session.targetSelectionCardId(); as targetCardId) {
                <div class="mt-2 p-2 rounded-lg bg-[#BD4938]/25 border border-[#BD4938] flex flex-wrap items-center gap-2">
                  <span class="font-card text-xs font-bold text-[#F5EBD5]">
                    Elige el rival objetivo (arriba en el panel o aquí):
                  </span>
                  @for (opp of targetableOpponents(); track opp.id) {
                    <button
                      type="button"
                      class="ruta-btn ruta-btn-red text-[11px] py-1 px-2.5"
                      (click)="session.attemptPlayCard(targetCardId, opp.id)"
                    >
                      {{ opp.name }} ({{ opp.distanceKm }} km)
                    </button>
                  }
                </div>
              }

              <div class="hand-rail">
                @for (card of owner.hand; track card.id) {
                  <app-game-card
                    [code]="card.code"
                    [selected]="session.selectedCardId() === card.id"
                    [interactive]="!owner.isBot && state.phase !== 'finished'"
                    [validityState]="getCardValidity(card.id)"
                    (cardClick)="session.selectCard(card.id)"
                  />
                }
              </div>
            }
          </section>
        }

        <!-- Botón flotante exclusivo para dispositivos móviles al tocar robar del mazo -->
        @if (canDraw()) {
          <button
            type="button"
            class="md:hidden mobile-draw-fab ruta-btn ruta-btn-primary text-xs px-4 py-2.5"
            (click)="session.drawFrom('deck')"
            aria-label="Robar carta del mazo"
          >
            <i class="fa-solid fa-clone" aria-hidden="true"></i>
            Robar ({{ state.drawPile.length }})
          </button>
        }
      </main>
    } @else {
      <main class="min-h-dvh ruta-felt-surface flex items-center justify-center p-4">
        <div class="ruta-poster-card p-6 max-w-md text-center space-y-4">
          <h1 class="font-display text-2xl text-[#253D36] m-0">No hay partida activa</h1>
          @if (onlineRooms.notice(); as note) {
            <p class="p-2 rounded-lg bg-[#D9A441]/30 border border-[#423B32] text-xs font-semibold text-[#2B261F] m-0">
              {{ note }}
            </p>
          }
          <p class="text-sm text-[#423B32] m-0">
            Configura de 2 a 6 pilotos individuales o únete a una sala online para iniciar tu recorrido por Colombia.
          </p>
          <div class="flex flex-wrap justify-center gap-2">
            <button type="button" class="ruta-btn ruta-btn-primary text-sm" (click)="goOnline()">
              Salas Online
            </button>
            <button type="button" class="ruta-btn ruta-btn-green text-sm" (click)="goLobby()">
              Nueva Partida Local
            </button>
            <button type="button" class="ruta-btn ruta-btn-cream text-sm" (click)="goHome()">
              Portada
            </button>
          </div>
        </div>
      </main>
    }

    <app-rules-dialog [(visible)]="rulesOpen" />
    <app-floating-chat />
  `
})
export class GameBoardComponent implements OnInit {
  protected readonly session = inject(GameSessionService);
  protected readonly onlineRooms = inject(OnlineRoomService);
  protected readonly sounds = inject(SoundEffectsService);
  private readonly router = inject(Router);

  private readonly victoryPanel = viewChild<ElementRef<HTMLElement>>('victoryPanel');
  protected readonly rulesOpen = signal(false);
  protected readonly inspectedPlayerId = signal<string | null>(null);
  protected readonly confirmDeleteRoom = signal(false);

  protected readonly activePlayer = computed(() => this.session.activePlayer());
  protected readonly handOwner = computed(() => this.session.myPlayer());

  protected readonly displayedZonePlayer = computed<PlayerState | null>(() => {
    const state = this.session.gameState();
    if (!state) {
      return null;
    }
    const inspected = this.inspectedPlayerId();
    if (inspected) {
      const found = state.players.find((p) => p.id === inspected);
      if (found) {
        return found;
      }
    }
    return this.handOwner() ?? this.activePlayer();
  });

  protected readonly isInspectingOther = computed<boolean>(() => {
    const displayed = this.displayedZonePlayer();
    const owner = this.handOwner();
    return Boolean(displayed && owner && displayed.id !== owner.id);
  });

  protected readonly opponents = computed<PlayerState[]>(() => {
    const state = this.session.gameState();
    const pivot = this.handOwner() ?? this.activePlayer();
    if (!state || !pivot) {
      return [];
    }
    return state.players.filter((p) => p.id !== pivot.id);
  });

  protected readonly targetableOpponents = computed(() => {
    const validIds = this.session.targetSelectionValidIds();
    return this.opponents().filter((opp) => validIds.includes(opp.id));
  });

  protected readonly selectedCardInfo = computed(() => {
    const card = this.session.selectedCard();
    if (!card) {
      return null;
    }
    const validation = this.session.handValidations()[card.id] ?? { valid: false };
    return {
      cardId: card.id,
      def: CARD_CATALOG[card.code],
      validation
    };
  });

  constructor() {
    effect(() => {
      const panel = this.victoryPanel()?.nativeElement;
      if (panel && !prefersReducedMotion()) {
        gsap.fromTo(
          panel,
          { scale: 0.94, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.4)', clearProps: 'transform,opacity' }
        );
      }
    });
  }

  ngOnInit(): void {
    if (!this.session.gameState()) {
      void this.onlineRooms.restoreLastRoomIfAny();
    }
  }

  protected inspectPlayerZone(playerId: string): void {
    this.inspectedPlayerId.update((curr) => (curr === playerId ? null : playerId));
  }

  protected resetZoneInspection(): void {
    this.inspectedPlayerId.set(null);
  }

  protected canDraw(): boolean {
    const state = this.session.gameState();
    return Boolean(state && state.phase === 'draw' && this.session.canActInCurrentTurn());
  }

  protected canDrawFromDiscard(): boolean {
    const state = this.session.gameState();
    return Boolean(
      state &&
        state.phase === 'draw' &&
        state.ruleConfig.allowDrawFromDiscard &&
        state.discardPile.length > 0 &&
        this.session.canActInCurrentTurn()
    );
  }

  protected getCardValidity(cardId: string): 'neutral' | 'valid' | 'invalid' {
    const state = this.session.gameState();
    if (!state || state.phase !== 'action' || !this.session.canActInCurrentTurn()) {
      return 'neutral';
    }
    const v = this.session.handValidations()[cardId];
    if (!v) {
      return 'neutral';
    }
    return v.valid || v.requiresTarget ? 'valid' : 'invalid';
  }

  protected onTargetSelected(targetId: string): void {
    const cardId = this.session.targetSelectionCardId();
    if (cardId) {
      this.session.attemptPlayCard(cardId, targetId);
    }
  }

  protected playerName(playerId: string): string {
    return (
      this.session.gameState()?.players.find((p) => p.id === playerId)?.name ?? 'Piloto'
    );
  }

  protected cardTitle(code: keyof typeof CARD_CATALOG): string {
    return CARD_CATALOG[code].title;
  }

  protected scoreBreakdown(player: PlayerState, targetKm: number): ScoreBreakdown {
    return getPlayerScoreBreakdown(player, true, targetKm);
  }

  protected async leaveOnlineRoom(): Promise<void> {
    this.confirmDeleteRoom.set(false);
    await this.onlineRooms.leaveRoom();
    void this.router.navigate(['/online']);
  }

  protected async deleteOnlineRoom(): Promise<void> {
    this.confirmDeleteRoom.set(false);
    await this.onlineRooms.deleteRoom();
    void this.router.navigate(['/online']);
  }

  protected goOnline(): void {
    void this.router.navigate(['/online']);
  }

  protected goLobby(): void {
    void this.router.navigate(['/lobby']);
  }

  protected goHome(): void {
    void this.router.navigate(['/']);
  }
}
