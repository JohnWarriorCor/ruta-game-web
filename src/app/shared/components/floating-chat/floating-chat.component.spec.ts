import { TestBed } from '@angular/core/testing';
import { GameSessionService } from '../../../core/session/game-session.service';
import { FloatingChatComponent } from './floating-chat.component';

describe('FloatingChatComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [FloatingChatComponent]
    }).compileComponents();
  });

  it('abre el chat flotante y permite enviar mensajes rápidos en partida local', async () => {
    const session = TestBed.inject(GameSessionService);
    session.setPlayerCount(2);
    session.startNewMatch();

    const fixture = TestBed.createComponent(FloatingChatComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const openBtn = el.querySelector('.chat-trigger') as HTMLButtonElement;
    expect(openBtn).toBeTruthy();
    openBtn.click();
    fixture.detectChanges();

    const panel = el.querySelector('.chat-panel') as HTMLElement;
    expect(panel).toBeTruthy();

    const quickBtn = panel.querySelector('button[type="button"].rounded-full.bg-\\[\\#F5EBD5\\]') as HTMLButtonElement;
    quickBtn.click();
    await Promise.resolve();
    fixture.detectChanges();

    expect(panel.textContent).toContain('¡Arranquen pues!');
  });
});
