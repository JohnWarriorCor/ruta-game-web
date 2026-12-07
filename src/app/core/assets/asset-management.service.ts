import { Injectable } from '@angular/core';
import { CardCode } from '../../engine/models/card.model';
import { VehicleId } from '../../engine/models/game.model';

export interface VehicleIdentity {
  id: VehicleId;
  label: string;
  region: string;
  colorHex: string;
}

/**
 * Servicio centralizado con las rutas reales de los 21 archivos PNG originales en `img/`:
 * portada, reverso y las 19 tipologías completas de cartas de RUTA Colombia.
 */
@Injectable({ providedIn: 'root' })
export class AssetManagementService {
  readonly coverImagePath = 'img/portada.png';
  readonly cardBackImagePath = 'img/reverso.png';

  private readonly originalCardImages: Record<CardCode, string> = {
    DIST_25: 'img/Ruta25K.png',
    DIST_50: 'img/Distancia 50_ Ruta Colombiana en Rojo.png',
    DIST_75: 'img/Ruta Colombiana_ 75 Kilómetros.png',
    DIST_100: 'img/Tarjeta retro del Swift GTI a toda velocidad.png',
    DIST_200: 'img/Distancia 200 km por Colombia.png',
    HAZ_STOP: 'img/rojo.png',
    HAZ_SPEED_LIMIT: 'img/Peligro_ Límite de Velocidad 50 km_h.png',
    HAZ_OUT_OF_GAS: 'img/sin_combustible.png',
    HAZ_FLAT_TIRE: 'img/pinchazo.png',
    HAZ_ACCIDENT: 'img/accidente.png',
    REM_GO: 'img/siga.png',
    REM_END_LIMIT: 'img/fin_limite.png',
    REM_GAS: 'img/gasolina.png',
    REM_SPARE_TIRE: 'img/llanta.png',
    REM_REPAIRS: 'img/reparacion.png',
    SAF_EMERGENCY: 'img/emergancia.png',
    SAF_FUEL_TRUCK: 'img/cisterna.png',
    SAF_PUNCTURE_PROOF: 'img/neumatico.png',
    SAF_DRIVING_ACE: 'img/as_volante.png'
  };

  readonly vehicleIdentities: readonly VehicleIdentity[] = [
    { id: 'yellow', label: 'Renault 4 Amarillo', region: 'Eje Cafetero', colorHex: '#D9A441' },
    { id: 'red', label: 'Clásico Rojo Ruta', region: 'Boyacá', colorHex: '#BD4938' },
    { id: 'green', label: 'Willys Cordillera', region: 'Quindío', colorHex: '#253D36' },
    { id: 'blue', label: 'Cupé Pacífico', region: 'Valle del Cauca', colorHex: '#344E69' },
    { id: 'cream', label: 'Turismo Sabana', region: 'Cundinamarca', colorHex: '#E9D8B5' },
    { id: 'ink', label: 'Gran Ruta Nocturna', region: 'Antioquia', colorHex: '#423B32' }
  ];

  private preloaded = false;

  constructor() {
    this.scheduleBackgroundPreload();
  }

  getOriginalCardUrl(code: CardCode): string {
    return encodeURI(this.originalCardImages[code]);
  }

  hasOriginalArtwork(_code: CardCode): boolean {
    return true;
  }

  getVehicleIdentity(id: VehicleId): VehicleIdentity {
    return this.vehicleIdentities.find((v) => v.id === id) ?? this.vehicleIdentities[0];
  }

  private scheduleBackgroundPreload(): void {
    if (this.preloaded || typeof window === 'undefined' || typeof Image === 'undefined') {
      return;
    }
    this.preloaded = true;
    const loadAll = () => {
      const paths = [this.cardBackImagePath, ...Object.values(this.originalCardImages)];
      for (const path of paths) {
        const img = new Image();
        img.src = encodeURI(path);
      }
    };

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(loadAll, { timeout: 1500 });
    } else {
      setTimeout(loadAll, 300);
    }
  }
}
