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

  it('renders live board for 6 individual players with deck, discard, history, and active hand', () => {
    const session = TestBed.inject(GameSessionService);
    session.setPlayerCount(6);
    session.startNewMatch();

    const fixture = TestBed.createComponent(GameBoardComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-route-track')).toBeTruthy();
    expect(el.querySelectorAll('.rival-card').length).toBe(5);
    expect(el.querySelectorAll('.hand-rail app-game-card').length).toBe(6);

    session.drawFrom('deck');
    fixture.detectChanges();
    expect(el.querySelectorAll('.hand-rail app-game-card').length).toBe(7);
  });
});
