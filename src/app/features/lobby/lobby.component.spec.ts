import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GameSessionService } from '../../core/session/game-session.service';
import { LobbyComponent } from './lobby.component';

describe('LobbyComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LobbyComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('supports configuring 2 to 6 individual participants without teams', () => {
    const session = TestBed.inject(GameSessionService);
    session.setPlayerCount(6);

    const fixture = TestBed.createComponent(LobbyComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Pilotos Inscritos (6 / 6)');
    expect(el.textContent).toContain('Sin equipos');
  });
});
