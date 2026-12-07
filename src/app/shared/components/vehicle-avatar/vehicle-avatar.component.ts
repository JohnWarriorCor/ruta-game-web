import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type VehicleAvatarId = 'yellow' | 'red' | 'green' | 'blue' | 'cream' | 'ink';

@Component({
  selector: 'app-vehicle-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center justify-center rounded-full border-2 border-[#423B32] bg-[#F5EBD5] shadow-sm shrink-0"
      [style.width.px]="size()"
      [style.height.px]="size()"
      [attr.aria-label]="'Vehículo ' + vehicle()"
    >
      <svg class="w-[80%] h-[80%]" viewBox="0 0 64 44" aria-hidden="true">
        <path
          d="M12 22 L19 10 L44 10 L51 22 Z"
          [attr.fill]="bodyColor()"
          stroke="#423B32"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
        <rect x="20" y="13" width="10" height="7" rx="1.5" fill="#F5EBD5" stroke="#423B32" stroke-width="1.3" />
        <rect x="33" y="13" width="11" height="7" rx="1.5" fill="#F5EBD5" stroke="#423B32" stroke-width="1.3" />
        <rect
          x="6"
          y="21"
          width="52"
          height="12"
          rx="5"
          [attr.fill]="bodyColor()"
          stroke="#423B32"
          stroke-width="2.4"
        />
        <rect x="25" y="24.5" width="14" height="5" rx="1.5" fill="#E9D8B5" stroke="#423B32" stroke-width="1.2" />
        <circle cx="17" cy="35" r="5.5" fill="#423B32" />
        <circle cx="17" cy="35" r="2.2" fill="#E9D8B5" />
        <circle cx="47" cy="35" r="5.5" fill="#423B32" />
        <circle cx="47" cy="35" r="2.2" fill="#E9D8B5" />
      </svg>
    </span>
  `
})
export class VehicleAvatarComponent {
  readonly vehicle = input<VehicleAvatarId>('yellow');
  readonly size = input<number>(36);

  protected bodyColor(): string {
    const map: Record<VehicleAvatarId, string> = {
      yellow: '#D9A441',
      red: '#BD4938',
      green: '#253D36',
      blue: '#344E69',
      cream: '#E9D8B5',
      ink: '#423B32'
    };
    return map[this.vehicle()];
  }
}
