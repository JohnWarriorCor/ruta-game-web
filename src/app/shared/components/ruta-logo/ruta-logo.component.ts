import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-ruta-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="inline-flex items-center select-none" [class.gap-2]="variant() === 'compact'">
      @if (variant() === 'hero') {
        <svg
          class="w-full max-w-[390px] h-auto drop-shadow-[0_6px_10px_rgba(43,38,31,0.45)]"
          viewBox="0 0 460 156"
          role="img"
          aria-label="Logotipo RUTA ¡Colombia sobre ruedas!"
        >
          <defs>
            <linearGradient id="rutaRibbonGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#D9A441" />
              <stop offset="50%" stop-color="#E8B95C" />
              <stop offset="100%" stop-color="#D9A441" />
            </linearGradient>
          </defs>

          <!-- Banderas a cuadros laterales -->
          <g transform="translate(14,18) rotate(-12)">
            <rect x="0" y="0" width="4" height="62" rx="2" fill="#423B32" />
            <rect x="4" y="2" width="42" height="28" rx="3" fill="#F5EBD5" stroke="#423B32" stroke-width="2.5" />
            <rect x="4" y="2" width="10.5" height="9.3" fill="#423B32" />
            <rect x="25" y="2" width="10.5" height="9.3" fill="#423B32" />
            <rect x="14.5" y="11.3" width="10.5" height="9.3" fill="#423B32" />
            <rect x="35.5" y="11.3" width="10.5" height="9.3" fill="#423B32" />
            <rect x="4" y="20.6" width="10.5" height="9.4" fill="#423B32" />
            <rect x="25" y="20.6" width="10.5" height="9.4" fill="#423B32" />
          </g>

          <g transform="translate(446,18) scale(-1,1) rotate(-12)">
            <rect x="0" y="0" width="4" height="62" rx="2" fill="#423B32" />
            <rect x="4" y="2" width="42" height="28" rx="3" fill="#F5EBD5" stroke="#423B32" stroke-width="2.5" />
            <rect x="4" y="2" width="10.5" height="9.3" fill="#423B32" />
            <rect x="25" y="2" width="10.5" height="9.3" fill="#423B32" />
            <rect x="14.5" y="11.3" width="10.5" height="9.3" fill="#423B32" />
            <rect x="35.5" y="11.3" width="10.5" height="9.3" fill="#423B32" />
            <rect x="4" y="20.6" width="10.5" height="9.4" fill="#423B32" />
            <rect x="25" y="20.6" width="10.5" height="9.4" fill="#423B32" />
          </g>

          <!-- Cartel principal retro -->
          <rect x="64" y="10" width="332" height="92" rx="18" fill="url(#rutaRibbonGrad)" stroke="#423B32" stroke-width="4" />
          <rect x="72" y="18" width="316" height="76" rx="12" fill="#BD4938" stroke="#F5EBD5" stroke-width="2.5" />

          <!-- Sombra sólida 3D años 50 -->
          <text
            x="234"
            y="81"
            text-anchor="middle"
            font-family="'Bree Serif', Georgia, serif"
            font-weight="700"
            font-size="68"
            letter-spacing="8"
            fill="#423B32"
          >RUTA</text>
          <text
            x="230"
            y="77"
            text-anchor="middle"
            font-family="'Bree Serif', Georgia, serif"
            font-weight="700"
            font-size="68"
            letter-spacing="8"
            fill="#F5EBD5"
            stroke="#423B32"
            stroke-width="2"
          >RUTA</text>

          <!-- Cinta inferior de carretera -->
          <path d="M54 114 Q230 96 406 114 L394 144 Q230 128 66 144 Z" fill="#253D36" stroke="#423B32" stroke-width="3" />
          <path d="M78 128 Q230 113 382 128" fill="none" stroke="#D9A441" stroke-width="1.5" stroke-dasharray="6 5" opacity="0.55" />
          <text
            x="230"
            y="133"
            text-anchor="middle"
            font-family="'Roboto Condensed', 'Arial Narrow', sans-serif"
            font-weight="700"
            font-size="18"
            letter-spacing="3.5"
            fill="#E9D8B5"
          >¡COLOMBIA SOBRE RUEDAS!</text>
        </svg>
      } @else {
        <svg
          class="h-9 w-auto drop-shadow-[0_2px_4px_rgba(26,44,39,0.5)]"
          viewBox="0 0 180 54"
          role="img"
          aria-label="RUTA"
        >
          <rect x="4" y="4" width="172" height="46" rx="10" fill="#D9A441" stroke="#423B32" stroke-width="2.5" />
          <rect x="9" y="9" width="162" height="36" rx="7" fill="#BD4938" stroke="#F5EBD5" stroke-width="1.5" />
          <text
            x="92"
            y="36"
            text-anchor="middle"
            font-family="'Bree Serif', Georgia, serif"
            font-weight="700"
            font-size="27"
            letter-spacing="4"
            fill="#423B32"
          >RUTA</text>
          <text
            x="90"
            y="34"
            text-anchor="middle"
            font-family="'Bree Serif', Georgia, serif"
            font-weight="700"
            font-size="27"
            letter-spacing="4"
            fill="#F5EBD5"
          >RUTA</text>
        </svg>
      }
    </div>
  `
})
export class RutaLogoComponent {
  readonly variant = input<'hero' | 'compact'>('hero');
}
