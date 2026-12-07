import { TestBed } from '@angular/core/testing';
import { AssetManagementService } from '../../../core/assets/asset-management.service';
import { ALL_CARD_CODES } from '../../../engine/catalog/card-catalog';
import { GameCardComponent } from './game-card.component';

describe('GameCardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameCardComponent]
    }).compileComponents();
  });

  it('uses original PNG artwork from img/ for all 19 cards', () => {
    const assets = TestBed.inject(AssetManagementService);

    for (const code of ALL_CARD_CODES) {
      const fixture = TestBed.createComponent(GameCardComponent);
      fixture.componentRef.setInput('code', code);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const img = el.querySelector('img.ruta-card__original-art') as HTMLImageElement | null;
      expect(img).toBeTruthy();
      expect(img?.getAttribute('src')).toBe(assets.getOriginalCardUrl(code));
      expect(el.querySelector('svg')).toBeNull();
    }
  });

  it('renders original img/reverso.png when faceDown is true', () => {
    const fixture = TestBed.createComponent(GameCardComponent);
    fixture.componentRef.setInput('faceDown', true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const img = el.querySelector('img.ruta-card__original-art') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('img/reverso.png');
  });

  it('applies rotated class for Coup Fourre horizontal placement', () => {
    const fixture = TestBed.createComponent(GameCardComponent);
    fixture.componentRef.setInput('code', 'SAF_DRIVING_ACE');
    fixture.componentRef.setInput('rotated', true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.ruta-card--rotated')).toBeTruthy();
  });
});
