export type CardCategory = 'distance' | 'hazard' | 'remedy' | 'safety';

export type CardCode =
  | 'DIST_25'
  | 'DIST_50'
  | 'DIST_75'
  | 'DIST_100'
  | 'DIST_200'
  | 'HAZ_STOP'
  | 'HAZ_SPEED_LIMIT'
  | 'HAZ_OUT_OF_GAS'
  | 'HAZ_FLAT_TIRE'
  | 'HAZ_ACCIDENT'
  | 'REM_GO'
  | 'REM_END_LIMIT'
  | 'REM_GAS'
  | 'REM_SPARE_TIRE'
  | 'REM_REPAIRS'
  | 'SAF_EMERGENCY'
  | 'SAF_FUEL_TRUCK'
  | 'SAF_PUNCTURE_PROOF'
  | 'SAF_DRIVING_ACE';

export interface CardDefinition {
  code: CardCode;
  category: CardCategory;
  categoryLabel: string;
  title: string;
  cornerCode: string;
  description: string;
  distanceKm?: number;
  fixesHazard?: CardCode;
  protectsAgainst?: CardCode[];
  safetyPoints?: number;
  coupFourrePoints?: number;
}

export interface CardInstance {
  id: string;
  code: CardCode;
}

export type CardDeckCounts = Record<CardCode, number>;
