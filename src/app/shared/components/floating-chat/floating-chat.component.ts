import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { ChatMessage, OnlineRoomService } from '../../../core/realtime/online-room.service';
import { GameSessionService } from '../../../core/session/game-session.service';
import { VehicleAvatarComponent } from '../vehicle-avatar/vehicle-avatar.component';

const QUICK_PHRASES = [
  '¡Arranquen pues!',
  '¡Buen viaje!',
  '¡Pilas con el retén!',
  '¡Coup Fourré!'
];

@Component({
  selector: 'app-floating-chat',
  standalone: true,
  imports: [FormsModule, VehicleAvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .chat-anchor {
      position: fixed;
      right: max(0.85rem, env(safe-area-inset-right));
      bottom: max(0.85rem, env(safe-area-inset-bottom));
      z-index: 45;
    }

    .chat-panel {
      width: min(340px, calc(100vw - 1.7rem));
      max-height: min(430px, 68dvh);
      display: flex;
      flex-direction: column;
      border-radius: 16px;
      background: #f5ebd5;
      border: 3px solid #2b261f;
      box-shadow: 0 18px 40px rgba(15, 22, 20, 0.62);
      overflow: hidden;
    }

    .chat-trigger {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.6rem 0.95rem;
      border-radius: 9999px;
      background: linear-gradient(180deg, #344e69 0%, #24384c 100%);
      color: #f5ebd5;
      border: 2px solid #e9d8b5;
      box-shadow: 0 10px 24px rgba(15, 22, 20, 0.55);
      font-family: var(--font-card);
      font-weight: 700;
      font-size: 0.8rem;
      cursor: pointer;
    }

    .chat-badge {
      position: absolute;
      top: -6px;
      right: -4px;
      min-width: 20px;
      height: 20px;
      padding: 0 5px;
      border-radius: 9999px;
      background: #bd4938;
      color: #f5ebd5;
      border: 2px solid #f5ebd5;
      font-size: 11px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  `,
  template: `
    <div class="chat-anchor">
      @if (open()) {
        <section class="chat-panel" aria-label="Chat de la sala">
          <header class="px-3 py-2 bg-[#253D36] text-[#E9D8B5] flex items-center justify-between gap-2 border-b-2 border-[#2B261F]">
            <div class="flex items-center gap-2 min-w-0">
              <i class="fa-solid fa-comments text-[#D9A441]" aria-hidden="true"></i>
              <div class="min-w-0">
                <div class="font-card text-xs font-bold truncate">
                  {{ isOnline() ? 'Chat de Sala (' + roomService.roomMeta()?.code + ')' : 'Chat de Mesa Local' }}
                </div>
                <div class="text-[10px] text-[#E9D8B5]/80">
                  {{ isOnline() ? roomService.roomPlayers().length + ' pilotos conectados' : 'Notas rápidas de partida' }}
                </div>
              </div>
            </div>
            <button
              type="button"
              class="w-7 h-7 rounded-full bg-[#1A2C27] text-[#E9D8B5] hover:bg-[#BD4938] flex items-center justify-center text-xs"
              (click)="toggleOpen()"
              aria-label="Minimizar chat"
            >
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </header>

          <div #scrollBox class="flex-1 overflow-y-auto p-2.5 space-y-2 bg-[#E9D8B5]/75">
            @for (msg of messages(); track msg.id) {
              <div
                class="flex items-start gap-1.5"
                [class.flex-row-reverse]="isMine(msg)"
              >
                <app-vehicle-avatar [vehicle]="msg.vehicle" [size]="24" />
                <div
                  class="max-w-[78%] rounded-xl px-2.5 py-1.5 border text-xs leading-snug"
                  [class.bg-[#253D36]]="isMine(msg)"
                  [class.text-[#F5EBD5]]="isMine(msg)"
                  [class.border-[#1A2C27]]="isMine(msg)"
                  [class.bg-[#F5EBD5]]="!isMine(msg)"
                  [class.text-[#2B261F]]="!isMine(msg)"
                  [class.border-[#423B32]/40]="!isMine(msg)"
                >
                  <div class="flex items-center justify-between gap-2 text-[10px] opacity-80 font-card font-bold">
                    <span class="truncate">{{ msg.senderName }}</span>
                    <span>{{ formatTime(msg.createdAt) }}</span>
                  </div>
                  <p class="m-0 break-words">{{ msg.text }}</p>
                </div>
              </div>
            } @empty {
              <p class="text-center text-xs text-[#423B32]/75 py-4 m-0 font-card">
                ¡Rompe el hielo! Saluda a los demás pilotos en carretera.
              </p>
            }
          </div>

          <!-- Respuestas rápidas -->
          <div class="px-2 py-1.5 bg-[#E9D8B5] border-t border-[#423B32]/25 flex gap-1 overflow-x-auto">
            @for (phrase of quickPhrases; track phrase) {
              <button
                type="button"
                class="shrink-0 px-2 py-0.5 rounded-full bg-[#F5EBD5] border border-[#423B32]/50 font-card text-[10px] font-bold text-[#253D36] hover:bg-[#D9A441]"
                (click)="sendQuick(phrase)"
              >
                {{ phrase }}
              </button>
            }
          </div>

          <form class="p-2 bg-[#F5EBD5] border-t border-[#423B32]/30 flex items-center gap-1.5" (submit)="onSubmit($event)">
            <input
              type="text"
              maxlength="240"
              placeholder="Escribe un mensaje..."
              class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-[#423B32] text-xs text-[#2B261F]"
              [ngModel]="draft()"
              (ngModelChange)="draft.set($event)"
              name="chatDraft"
            />
            <button
              type="submit"
              class="ruta-btn ruta-btn-primary text-xs py-1.5 px-3 shrink-0"
              [disabled]="!draft().trim()"
              aria-label="Enviar mensaje"
            >
              <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
            </button>
          </form>
        </section>
      } @else {
        <button
          type="button"
          class="chat-trigger"
          (click)="toggleOpen()"
          aria-label="Abrir chat flotante"
        >
          <i class="fa-solid fa-comments text-[#D9A441]" aria-hidden="true"></i>
          <span>Chat</span>
          @if (unreadCount() > 0) {
            <span class="chat-badge">{{ unreadCount() }}</span>
          }
        </button>
      }
    </div>
  `
})
export class FloatingChatComponent {
  protected readonly roomService = inject(OnlineRoomService);
  private readonly auth = inject(AuthService);
  private readonly localSession = inject(GameSessionService);

  private readonly scrollBox = viewChild<ElementRef<HTMLElement>>('scrollBox');

  protected readonly open = signal(false);
  protected readonly draft = signal('');
  protected readonly unreadCount = signal(0);
  protected readonly localMessages = signal<ChatMessage[]>([]);
  protected readonly quickPhrases = QUICK_PHRASES;

  private lastSeenMessageCount = 0;

  protected readonly isOnline = computed(() => this.roomService.isInRoom());

  protected readonly messages = computed<ChatMessage[]>(() =>
    this.isOnline() ? this.roomService.chatMessages() : this.localMessages()
  );

  constructor() {
    effect(() => {
      const list = this.messages();
      if (this.open()) {
        this.unreadCount.set(0);
        this.lastSeenMessageCount = list.length;
        setTimeout(() => {
          const el = this.scrollBox()?.nativeElement;
          if (el) {
            el.scrollTop = el.scrollHeight;
          }
        }, 20);
      } else if (list.length > this.lastSeenMessageCount) {
        this.unreadCount.update((n) => n + (list.length - this.lastSeenMessageCount));
        this.lastSeenMessageCount = list.length;
      }
    });
  }

  protected toggleOpen(): void {
    const next = !this.open();
    this.open.set(next);
    if (next) {
      this.unreadCount.set(0);
      this.lastSeenMessageCount = this.messages().length;
    }
  }

  protected isMine(msg: ChatMessage): boolean {
    const myUid = this.auth.user()?.uid;
    if (this.isOnline() && myUid) {
      return msg.uid === myUid;
    }
    return msg.uid === 'local-active';
  }

  protected formatTime(ts: number): string {
    try {
      return new Date(ts).toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  }

  protected async sendQuick(text: string): Promise<void> {
    await this.dispatchMessage(text);
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    const text = this.draft().trim();
    if (!text) {
      return;
    }
    this.draft.set('');
    await this.dispatchMessage(text);
  }

  private async dispatchMessage(text: string): Promise<void> {
    if (this.isOnline()) {
      await this.roomService.sendChatMessage(text);
      return;
    }

    const active = this.localSession.activePlayer();
    const entry: ChatMessage = {
      id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      uid: 'local-active',
      senderName: active?.name ?? 'Piloto Local',
      vehicle: active?.vehicle ?? 'yellow',
      text: text.slice(0, 240),
      createdAt: Date.now()
    };
    this.localMessages.update((curr) => [...curr.slice(-40), entry]);
  }
}
