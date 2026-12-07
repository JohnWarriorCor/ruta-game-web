import { describe, expect, it } from 'vitest';
import {
  chooseBotAction,
  discardCard,
  drawCard,
  playCard,
  resolveCoupFourre
} from './game-engine';
import { createInitialGameState } from './game-state/game-state';
import { GameState, PlayerSetupInput } from './models/game.model';
import { createSeededRng } from './prng/prng';
import { validateCardPlay } from './rules/rule-validator';

function makePlayers(count: number): PlayerSetupInput[] {
  const vehicles = ['yellow', 'red', 'green', 'blue', 'cream', 'ink'] as const;
  return Array.from({ length: count }, (_, idx) => ({
    id: `p${idx + 1}`,
    name: `Piloto ${idx + 1}`,
    vehicle: vehicles[idx]
  }));
}

describe('Motor puro de reglas RUTA', () => {
  it('soporta partidas individuales de 2 a 6 jugadores y rechaza cantidades fuera de rango', () => {
    expect(() => createInitialGameState(makePlayers(1))).toThrow();
    expect(() => createInitialGameState(makePlayers(7))).toThrow();

    for (const count of [2, 3, 4, 5, 6]) {
      const state = createInitialGameState(makePlayers(count), {}, createSeededRng(100 + count));
      expect(state.players.length).toBe(count);
      for (const player of state.players) {
        expect(player.hand.length).toBe(6);
        expect(player.distanceKm).toBe(0);
        expect(player.score).toBe(0);
      }
      expect(state.drawPile.length).toBe(106 - count * 6);
    }
  });

  it('exige Siga o Vehículo Prioritario antes de jugar cartas de distancia', () => {
    const base = createInitialGameState(makePlayers(2), {}, createSeededRng(7));
    const customState: GameState = {
      ...base,
      phase: 'action',
      players: [
        {
          ...base.players[0],
          hand: [
            { id: 'c1', code: 'DIST_50' },
            { id: 'c2', code: 'REM_GO' }
          ]
        },
        base.players[1]
      ]
    };

    const blocked = validateCardPlay(customState, customState.players[0], customState.players[0].hand[0]);
    expect(blocked.valid).toBe(false);

    const afterGo = playCard(customState, 'c2');
    expect(afterGo.error).toBeUndefined();
    expect(afterGo.state.players[0].hasStarted).toBe(true);
    expect(afterGo.state.currentPlayerIndex).toBe(1);
  });

  it('aplica Límite de Velocidad 50, permite 25/50 km y bloquea 75/100/200 hasta Fin de Límite', () => {
    const base = createInitialGameState(makePlayers(2), {}, createSeededRng(9));
    const state: GameState = {
      ...base,
      phase: 'action',
      players: [
        {
          ...base.players[0],
          hasStarted: true,
          drivePileTop: 'REM_GO',
          speedLimitActive: true,
          hand: [
            { id: 'd50', code: 'DIST_50' },
            { id: 'd100', code: 'DIST_100' },
            { id: 'end', code: 'REM_END_LIMIT' }
          ]
        },
        base.players[1]
      ]
    };

    expect(validateCardPlay(state, state.players[0], state.players[0].hand[0]).valid).toBe(true);
    expect(validateCardPlay(state, state.players[0], state.players[0].hand[1]).valid).toBe(false);

    const lifted = playCard(state, 'end');
    expect(lifted.state.players[0].speedLimitActive).toBe(false);
  });

  it('limita a un máximo de 2 cartas de 200 km por jugador', () => {
    const base = createInitialGameState(makePlayers(2), {}, createSeededRng(11));
    const state: GameState = {
      ...base,
      phase: 'action',
      players: [
        {
          ...base.players[0],
          hasStarted: true,
          drivePileTop: 'REM_GO',
          distanceKm: 400,
          distanceCounts: { 25: 0, 50: 0, 75: 0, 100: 0, 200: 2 },
          hand: [{ id: 'd200', code: 'DIST_200' }]
        },
        base.players[1]
      ]
    };

    const res = validateCardPlay(state, state.players[0], state.players[0].hand[0]);
    expect(res.valid).toBe(false);
  });

  it('no permite dos peligros simultáneos en pila de marcha, pero sí marcha + Límite 50', () => {
    const base = createInitialGameState(makePlayers(2), {}, createSeededRng(12));
    const state: GameState = {
      ...base,
      phase: 'action',
      players: [
        {
          ...base.players[0],
          hand: [
            { id: 'h-tire', code: 'HAZ_FLAT_TIRE' },
            { id: 'h-limit', code: 'HAZ_SPEED_LIMIT' }
          ]
        },
        {
          ...base.players[1],
          hasStarted: true,
          drivePileTop: 'HAZ_OUT_OF_GAS',
          speedLimitActive: false
        }
      ]
    };

    expect(validateCardPlay(state, state.players[0], state.players[0].hand[0], 'p2').valid).toBe(false);
    expect(validateCardPlay(state, state.players[0], state.players[0].hand[1], 'p2').valid).toBe(true);
  });

  it('resuelve remedio sin exigir Siga adicional y otorga turno extra con Protección (+100 pts)', () => {
    const base = createInitialGameState(makePlayers(2), {}, createSeededRng(15));
    const state: GameState = {
      ...base,
      phase: 'action',
      players: [
        {
          ...base.players[0],
          hasStarted: true,
          drivePileTop: 'HAZ_OUT_OF_GAS',
          hand: [
            { id: 'gas', code: 'REM_GAS' },
            { id: 'safe', code: 'SAF_PUNCTURE_PROOF' }
          ]
        },
        base.players[1]
      ]
    };

    const afterSafety = playCard(state, 'safe');
    expect(afterSafety.state.currentPlayerIndex).toBe(0);
    expect(afterSafety.state.phase).toBe('draw');
    expect(afterSafety.state.players[0].score).toBe(100);

    const readyToFix: GameState = { ...afterSafety.state, phase: 'action' };
    const afterGas = playCard(readyToFix, 'gas');
    expect(afterGas.state.players[0].drivePileTop).toBe('REM_GAS');
    const canDriveAfter = validateCardPlay(
      { ...afterGas.state, phase: 'action', currentPlayerIndex: 0 },
      afterGas.state.players[0],
      { id: 'd25', code: 'DIST_25' }
    );
    expect(canDriveAfter.valid).toBe(true);
  });

  it('ejecuta Coup Fourré: cancela peligro, repone carta, da turno al defensor (+200 pts) y salta intermedios', () => {
    const rng = createSeededRng(42);
    const base = createInitialGameState(makePlayers(4), {}, rng);
    const state: GameState = {
      ...base,
      phase: 'action',
      currentPlayerIndex: 0,
      players: [
        { ...base.players[0], hand: [{ id: 'atk', code: 'HAZ_FLAT_TIRE' }] },
        base.players[1],
        { ...base.players[2], hand: [{ id: 'cf', code: 'SAF_PUNCTURE_PROOF' }, { id: 'x', code: 'DIST_25' }] },
        base.players[3]
      ]
    };

    const afterAttack = playCard(state, 'atk', 'p3');
    expect(afterAttack.state.phase).toBe('reaction');
    expect(afterAttack.state.pendingCoupFourre?.targetPlayerId).toBe('p3');

    const afterCoup = resolveCoupFourre(afterAttack.state, true, rng);
    expect(afterCoup.error).toBeUndefined();
    expect(afterCoup.state.currentPlayerIndex).toBe(2);
    expect(afterCoup.state.phase).toBe('draw');
    expect(afterCoup.state.players[2].safeties[0]).toEqual({
      code: 'SAF_PUNCTURE_PROOF',
      isCoupFourre: true
    });
    expect(afterCoup.state.players[2].score).toBe(200);
    expect(afterCoup.state.players[2].hand.length).toBe(2);
    expect(afterCoup.state.discardPile[0].id).toBe('atk');
  });

  it('rebaraja la pila de descartes al agotarse el mazo de robo y detecta victoria', () => {
    const rng = createSeededRng(99);
    const base = createInitialGameState(makePlayers(2), {}, rng);
    const emptyDeckState: GameState = {
      ...base,
      phase: 'draw',
      drawPile: [],
      discardPile: [
        { id: 'd1', code: 'DIST_100' },
        { id: 'd2', code: 'DIST_50' }
      ]
    };

    const afterDraw = drawCard(emptyDeckState, 'deck', rng);
    expect(afterDraw.error).toBeUndefined();
    expect(afterDraw.state.players[0].hand.length).toBe(7);
    expect(afterDraw.state.discardPile.length).toBe(0);
    expect(afterDraw.state.drawPile.length).toBe(1);

    const nearWin: GameState = {
      ...afterDraw.state,
      phase: 'action',
      players: [
        {
          ...afterDraw.state.players[0],
          hasStarted: true,
          drivePileTop: 'REM_GO',
          distanceKm: 950,
          hand: [{ id: 'win-100', code: 'DIST_100' }]
        },
        afterDraw.state.players[1]
      ]
    };

    // Modo exacto desactivado (>= 1000 según MIB01)
    const winRes = playCard(nearWin, 'win-100');
    expect(winRes.state.phase).toBe('finished');
    expect(winRes.state.winnerId).toBe('p1');

    // Modo exacto activado (= 1000)
    const exactState: GameState = {
      ...nearWin,
      ruleConfig: { ...nearWin.ruleConfig, exactTargetKm: true }
    };
    const blockedExact = playCard(exactState, 'win-100');
    expect(blockedExact.error).toBeDefined();
    expect(blockedExact.state.phase).toBe('action');
  });

  it('rota el turno al descartar una carta', () => {
    const base = createInitialGameState(makePlayers(3), {}, createSeededRng(3));
    const state: GameState = { ...base, phase: 'action' };
    const cardToDiscard = state.players[0].hand[0].id;
    const res = discardCard(state, cardToDiscard);
    expect(res.error).toBeUndefined();
    expect(res.state.currentPlayerIndex).toBe(1);
    expect(res.state.phase).toBe('draw');
    expect(res.state.discardPile[0].id).toBe(cardToDiscard);
  });

  it('completa partidas íntegras de 2, 4 y 6 jugadores individuales sin bloqueos hasta alcanzar 1.000 km', () => {
    for (const playerCount of [2, 4, 6]) {
      const rng = createSeededRng(2026 + playerCount);
      let state = createInitialGameState(makePlayers(playerCount), {}, rng);
      let guardSteps = 0;

      while (state.phase !== 'finished' && guardSteps < 2000) {
        guardSteps++;
        const action = chooseBotAction(state);
        if (action.type === 'coup_fourre') {
          const res = resolveCoupFourre(state, true, rng);
          expect(res.error).toBeUndefined();
          state = res.state;
        } else if (action.type === 'draw_deck') {
          const res = drawCard(state, 'deck', rng);
          expect(res.error).toBeUndefined();
          state = res.state;
        } else if (action.type === 'draw_discard') {
          const res = drawCard(state, 'discard', rng);
          expect(res.error).toBeUndefined();
          state = res.state;
        } else if (action.type === 'play' && action.cardId) {
          const res = playCard(state, action.cardId, action.targetPlayerId);
          expect(res.error).toBeUndefined();
          state = res.state;
        } else if (action.type === 'discard' && action.cardId) {
          const res = discardCard(state, action.cardId);
          expect(res.error).toBeUndefined();
          state = res.state;
        }
      }

      expect(state.phase).toBe('finished');
      expect(state.winnerId).toBeTruthy();
      const winner = state.players.find((p) => p.id === state.winnerId);
      const maxKm = Math.max(...state.players.map((p) => p.distanceKm));
      expect(winner?.distanceKm).toBe(maxKm);
    }
  });

  it('prohíbe robar del descarte por defecto y aplica bonificaciones clásicas al finalizar', () => {
    const base = createInitialGameState(makePlayers(2), {}, createSeededRng(77));
    expect(base.ruleConfig.allowDrawFromDiscard).toBe(false);

    const withDiscard: GameState = {
      ...base,
      phase: 'draw',
      discardPile: [{ id: 'disc-1', code: 'DIST_100' }]
    };
    const drawDiscardRes = drawCard(withDiscard, 'discard');
    expect(drawDiscardRes.error).toBeDefined();

    // Verificar +400 meta, +300 sin usar 200 km y +300 bono por 4 protecciones (400+300=700)
    const almostWinner: GameState = {
      ...base,
      phase: 'action',
      players: [
        {
          ...base.players[0],
          hasStarted: true,
          drivePileTop: 'REM_GO',
          distanceKm: 900,
          distanceCounts: { 25: 0, 50: 2, 75: 0, 100: 8, 200: 0 },
          safeties: [
            { code: 'SAF_EMERGENCY', isCoupFourre: false },
            { code: 'SAF_FUEL_TRUCK', isCoupFourre: false },
            { code: 'SAF_PUNCTURE_PROOF', isCoupFourre: false },
            { code: 'SAF_DRIVING_ACE', isCoupFourre: false }
          ],
          hand: [{ id: 'last-100', code: 'DIST_100' }]
        },
        base.players[1]
      ]
    };

    const winRes = playCard(almostWinner, 'last-100');
    expect(winRes.state.phase).toBe('finished');
    // 1000 km + 400 (4 protecciones) + 300 (bono 4 protecciones) + 400 (meta) + 300 (sin 200) = 2400
    expect(winRes.state.players[0].score).toBe(2400);
  });
});
