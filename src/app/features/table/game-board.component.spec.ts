import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GameSessionService } from '../../core/session/game-session.service';
import { GameBoardComponent } from './game-board.component';

describe('GameBoardComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [GameBoardComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('renders live board for 6 individual players with deck, discard, history, active hand, mobile draw FAB, floating chat, and rival zone inspection', () => {
    const session = TestBed.inject(GameSessionService);
    session.setPlayerCount(6);
    session.startNewMatch();

    const fixture = TestBed.createComponent(GameBoardComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-route-track')).toBeTruthy();
    expect(el.querySelectorAll('.rival-card').length).toBe(5);
    expect(el.querySelectorAll('.hand-rail app-game-card').length).toBe(6);
    expect(el.querySelector('.mobile-draw-fab')).toBeTruthy();
    expect(el.querySelector('app-floating-chat')).toBeTruthy();

    // Inspeccionar zona de un rival al hacer clic en su tarjeta
    const firstRival = el.querySelector('.rival-card') as HTMLButtonElement;
    const rivalName = session.gameState()!.players[1].name;
    firstRival.click();
    fixture.detectChanges();

    const zoneText = el.querySelector('app-card-zone')?.textContent ?? '';
    expect(zoneText).toContain(`Zona de ${rivalName}`);
    expect(zoneText).toContain('Volver a mi zona');

    // Robar carta oculta el botón flotante móvil de robo y pasa a fase 2
    session.drawFrom('deck');
    fixture.detectChanges();
    expect(el.querySelectorAll('.hand-rail app-game-card').length).toBe(7);
    expect(el.querySelector('.mobile-draw-fab')).toBeFalsy();
  });
});
