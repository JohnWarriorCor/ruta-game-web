import { CARD_CATALOG } from '../catalog/card-catalog';
import { PlayerState } from '../models/game.model';

export interface ScoreBreakdown {
  distancePts: number;
  safetyPts: number;
  coupFourrePts: number;
  completionBonus: number;
  no200Bonus: number;
  allFourSafetiesBonus: number;
  total: number;
}

/**
 * Calcula el desglose oficial de puntuación individual de RUTA:
 * - 1 pt por kilómetro recorrido.
 * - 100 pts por Protección normal / 200 pts por Coup Fourré.
 * - Bonificaciones al finalizar la carrera (aprobadas por el usuario):
 *   +400 pts por completar la meta (1.000 km),
 *   +300 pts por llegar a la meta sin usar cartas de 200 km,
 *   +300 pts adicionales por reunir las 4 Protecciones (alcanzando 700 pts base+bono por las 4).
 */
export function getPlayerScoreBreakdown(
  player: PlayerState,
  isFinished = false,
  targetKm = 1000
): ScoreBreakdown {
  const distancePts = player.distanceKm;
  let safetyPts = 0;
  let coupFourrePts = 0;

  for (const safety of player.safeties) {
    const def = CARD_CATALOG[safety.code];
    if (safety.isCoupFourre) {
      coupFourrePts += def.coupFourrePoints ?? 200;
    } else {
      safetyPts += def.safetyPoints ?? 100;
    }
  }

  const reachedGoal = player.distanceKm >= targetKm;
  const completionBonus = isFinished && reachedGoal ? 400 : 0;
  const no200Bonus = isFinished && reachedGoal && player.distanceCounts[200] === 0 ? 300 : 0;
  const allFourSafetiesBonus = player.safeties.length >= 4 ? 300 : 0;

  return {
    distancePts,
    safetyPts,
    coupFourrePts,
    completionBonus,
    no200Bonus,
    allFourSafetiesBonus,
    total:
      distancePts +
      safetyPts +
      coupFourrePts +
      completionBonus +
      no200Bonus +
      allFourSafetiesBonus
  };
}

export function calculatePlayerScore(
  player: PlayerState,
  isFinished = false,
  targetKm = 1000
): number {
  return getPlayerScoreBreakdown(player, isFinished, targetKm).total;
}

export function rankIndividualPlayers(players: readonly PlayerState[]): PlayerState[] {
  return [...players].sort((a, b) => {
    if (b.distanceKm !== a.distanceKm) {
      return b.distanceKm - a.distanceKm;
    }
    return b.score - a.score;
  });
}
