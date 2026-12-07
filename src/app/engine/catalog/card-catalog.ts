import { CardCode, CardDeckCounts, CardDefinition, CardInstance } from '../models/card.model';
import { RngFn, shuffleArray } from '../prng/prng';

/**
 * Catálogo inmutable de cartas de RUTA Colombia.
 * Títulos, categorías y nombres alineados al 100 % con las 19 cartas originales de `img/`.
 */
export const CARD_CATALOG: Record<CardCode, CardDefinition> = {
  DIST_25: {
    code: 'DIST_25',
    category: 'distance',
    categoryLabel: 'DISTANCIA',
    title: 'Distancia 25 km',
    cornerCode: '25',
    description: 'Avanza 25 km por la ruta nacional. Válida incluso con Límite de Velocidad.',
    distanceKm: 25
  },
  DIST_50: {
    code: 'DIST_50',
    category: 'distance',
    categoryLabel: 'DISTANCIA',
    title: 'Distancia 50 km',
    cornerCode: '50',
    description: 'Avanza 50 km por carreteras cafeteras. Válida incluso con Límite de Velocidad.',
    distanceKm: 50
  },
  DIST_75: {
    code: 'DIST_75',
    category: 'distance',
    categoryLabel: 'DISTANCIA',
    title: 'Distancia 75 km',
    cornerCode: '75',
    description: 'Avanza 75 km por la cordillera. Bloqueada si tienes Límite de Velocidad activo.',
    distanceKm: 75
  },
  DIST_100: {
    code: 'DIST_100',
    category: 'distance',
    categoryLabel: 'DISTANCIA',
    title: 'Distancia 100 km',
    cornerCode: '100',
    description: 'Avanza 100 km a toda marcha. Bloqueada si tienes Límite de Velocidad activo.',
    distanceKm: 100
  },
  DIST_200: {
    code: 'DIST_200',
    category: 'distance',
    categoryLabel: 'DISTANCIA',
    title: 'Distancia 200 km',
    cornerCode: '200',
    description: 'Gran etapa de 200 km por Colombia. Máximo 2 cartas de 200 km por jugador.',
    distanceKm: 200
  },
  HAZ_STOP: {
    code: 'HAZ_STOP',
    category: 'hazard',
    categoryLabel: 'PELIGRO',
    title: 'Semáforo en Rojo',
    cornerCode: 'P',
    description: 'Detiene a un rival hasta que juegue Arranque o Vehículo de Emergencia.'
  },
  HAZ_SPEED_LIMIT: {
    code: 'HAZ_SPEED_LIMIT',
    category: 'hazard',
    categoryLabel: 'PELIGRO',
    title: 'Límite de Velocidad',
    cornerCode: '50',
    description: 'Limita al rival a cartas de 25 o 50 km hasta que juegue Fin del Límite.'
  },
  HAZ_OUT_OF_GAS: {
    code: 'HAZ_OUT_OF_GAS',
    category: 'hazard',
    categoryLabel: 'PELIGRO',
    title: 'Sin Combustible',
    cornerCode: 'G',
    description: 'Detiene al rival por falta de combustible hasta que juegue Combustible.'
  },
  HAZ_FLAT_TIRE: {
    code: 'HAZ_FLAT_TIRE',
    category: 'hazard',
    categoryLabel: 'PELIGRO',
    title: 'Pinchazo',
    cornerCode: 'LL',
    description: 'Detiene al rival por llanta pinchada hasta que juegue Llanta de Repuesto.'
  },
  HAZ_ACCIDENT: {
    code: 'HAZ_ACCIDENT',
    category: 'hazard',
    categoryLabel: 'PELIGRO',
    title: 'Accidente',
    cornerCode: 'A',
    description: 'Detiene al rival por colisión en la vía hasta que juegue Reparación.'
  },
  REM_GO: {
    code: 'REM_GO',
    category: 'remedy',
    categoryLabel: 'SOLUCIÓN',
    title: 'Arranque',
    cornerCode: 'GO',
    description: 'Necesaria para iniciar el recorrido (salvo Vehículo de Emergencia) o superar Semáforo en Rojo.'
  },
  REM_END_LIMIT: {
    code: 'REM_END_LIMIT',
    category: 'remedy',
    categoryLabel: 'SOLUCIÓN',
    title: 'Fin del Límite',
    cornerCode: 'FIN',
    description: 'Levanta el Límite de Velocidad de 50 km/h de tu zona.'
  },
  REM_GAS: {
    code: 'REM_GAS',
    category: 'remedy',
    categoryLabel: 'SOLUCIÓN',
    title: 'Combustible',
    cornerCode: 'GS',
    description: 'Resuelve Sin Combustible en la estación de servicio (sin requerir otro Arranque).',
    fixesHazard: 'HAZ_OUT_OF_GAS'
  },
  REM_SPARE_TIRE: {
    code: 'REM_SPARE_TIRE',
    category: 'remedy',
    categoryLabel: 'SOLUCIÓN',
    title: 'Llanta de Repuesto',
    cornerCode: 'RP',
    description: 'Resuelve Pinchazo en carretera (sin requerir otro Arranque).',
    fixesHazard: 'HAZ_FLAT_TIRE'
  },
  REM_REPAIRS: {
    code: 'REM_REPAIRS',
    category: 'remedy',
    categoryLabel: 'SOLUCIÓN',
    title: 'Reparación',
    cornerCode: 'TL',
    description: 'Resuelve Accidente en el taller mecánico (sin requerir otro Arranque).',
    fixesHazard: 'HAZ_ACCIDENT'
  },
  SAF_EMERGENCY: {
    code: 'SAF_EMERGENCY',
    category: 'safety',
    categoryLabel: 'SEGURIDAD',
    title: 'Vehículo de Emergencia',
    cornerCode: 'EM',
    description:
      'Protege contra Semáforo en Rojo y Límite 50, permite avanzar sin Arranque inicial y da turno extra.',
    protectsAgainst: ['HAZ_STOP', 'HAZ_SPEED_LIMIT'],
    safetyPoints: 100,
    coupFourrePoints: 200
  },
  SAF_FUEL_TRUCK: {
    code: 'SAF_FUEL_TRUCK',
    category: 'safety',
    categoryLabel: 'SEGURIDAD',
    title: 'Camión Cisterna',
    cornerCode: 'CT',
    description: 'Protección permanente contra Sin Combustible y otorga turno extra al jugarse.',
    protectsAgainst: ['HAZ_OUT_OF_GAS'],
    safetyPoints: 100,
    coupFourrePoints: 200
  },
  SAF_PUNCTURE_PROOF: {
    code: 'SAF_PUNCTURE_PROOF',
    category: 'safety',
    categoryLabel: 'SEGURIDAD',
    title: 'Neumáticos Antipinchazos',
    cornerCode: 'NP',
    description: 'Protección permanente contra Pinchazo y otorga turno extra al jugarse.',
    protectsAgainst: ['HAZ_FLAT_TIRE'],
    safetyPoints: 100,
    coupFourrePoints: 200
  },
  SAF_DRIVING_ACE: {
    code: 'SAF_DRIVING_ACE',
    category: 'safety',
    categoryLabel: 'SEGURIDAD',
    title: 'As del Volante',
    cornerCode: 'AS',
    description: 'Protección permanente contra Accidente y otorga turno extra al jugarse.',
    protectsAgainst: ['HAZ_ACCIDENT'],
    safetyPoints: 100,
    coupFourrePoints: 200
  }
};

export const ALL_CARD_CODES: CardCode[] = Object.keys(CARD_CATALOG) as CardCode[];

/**
 * [PENDIENTE DE CONFIRMAR COL-REG-02]
 * Distribución paramétrica base de 106 cartas jugables (46 distancia, 18 peligros,
 * 38 soluciones, 4 seguridad) hasta confirmación oficial del mazo colombiano.
 */
export const DEFAULT_DECK_COUNTS: CardDeckCounts = {
  DIST_25: 10,
  DIST_50: 10,
  DIST_75: 10,
  DIST_100: 12,
  DIST_200: 4,
  HAZ_STOP: 5,
  HAZ_SPEED_LIMIT: 4,
  HAZ_OUT_OF_GAS: 3,
  HAZ_FLAT_TIRE: 3,
  HAZ_ACCIDENT: 3,
  REM_GO: 14,
  REM_END_LIMIT: 6,
  REM_GAS: 6,
  REM_SPARE_TIRE: 6,
  REM_REPAIRS: 6,
  SAF_EMERGENCY: 1,
  SAF_FUEL_TRUCK: 1,
  SAF_PUNCTURE_PROOF: 1,
  SAF_DRIVING_ACE: 1
};

export function createDeck(
  counts: CardDeckCounts = DEFAULT_DECK_COUNTS,
  rng: RngFn = Math.random
): CardInstance[] {
  const deck: CardInstance[] = [];
  let seq = 1;
  for (const code of ALL_CARD_CODES) {
    const qty = Math.max(0, counts[code] ?? 0);
    for (let i = 0; i < qty; i++) {
      deck.push({ id: `card-${seq++}-${code}`, code });
    }
  }
  return shuffleArray(deck, rng);
}

export function findMatchingSafetyForHazard(hazardCode: CardCode): CardCode | null {
  for (const code of ALL_CARD_CODES) {
    const def = CARD_CATALOG[code];
    if (def.category === 'safety' && def.protectsAgainst?.includes(hazardCode)) {
      return code;
    }
  }
  return null;
}
