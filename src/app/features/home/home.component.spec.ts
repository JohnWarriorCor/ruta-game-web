import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('renders original cover img/portada.png and required menu actions', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const coverImg = el.querySelector('img.cover-img') as HTMLImageElement | null;
    expect(coverImg).toBeTruthy();
    expect(coverImg?.getAttribute('src')).toBe('img/portada.png');
    expect(el.textContent).toContain('NUEVA PARTIDA');
    expect(el.textContent).toContain('REGLAS DEL JUEGO');
    expect(el.textContent).toContain('ACERCA DE RUTA');
  });
});
