import { PlayerSetupInput, PlayerState, VehicleId } from '../models/game.model';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const INITIAL_HAND_SIZE = 6;

const DEFAULT_VEHICLES: VehicleId[] = ['yellow', 'red', 'green', 'blue', 'cream', 'ink'];

export function createIndividualPlayers(inputs: readonly PlayerSetupInput[]): PlayerState[] {
  if (inputs.length < MIN_PLAYERS || inputs.length > MAX_PLAYERS) {
    throw new Error(`RUTA requiere entre ${MIN_PLAYERS} y ${MAX_PLAYERS} jugadores individuales.`);
  }

  const usedVehicles = new Set<VehicleId>();
  return inputs.map((input, index) => {
    const cleanName = input.name.trim().slice(0, 22) || `Piloto ${index + 1}`;
    let vehicle = input.vehicle;
    if (!vehicle || usedVehicles.has(vehicle)) {
      vehicle = DEFAULT_VEHICLES.find((v) => !usedVehicles.has(v)) ?? DEFAULT_VEHICLES[index % 6];
    }
    usedVehicles.add(vehicle);

    return {
      id: input.id?.trim() || `player-${index + 1}`,
      name: cleanName,
      vehicle,
      isBot: Boolean(input.isBot),
      seatIndex: index,
      hand: [],
      distanceKm: 0,
      distanceCounts: { 25: 0, 50: 0, 75: 0, 100: 0, 200: 0 },
      hasStarted: false,
      drivePileTop: null,
      speedLimitActive: false,
      safeties: [],
      score: 0
    };
  });
}

export function getPlayerById(players: readonly PlayerState[], playerId: string): PlayerState {
  const found = players.find((p) => p.id === playerId);
  if (!found) {
    throw new Error(`Jugador no encontrado: ${playerId}`);
  }
  return found;
}
