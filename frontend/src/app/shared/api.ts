export interface Player {
  id: number;
  name: string;
}

export interface PlayerSummary extends Player {
  games: number;
}

export interface PersonalBest {
  mode: string;
  best: number;
  unit: string;
  rank: number;
  rankedPlayers: number;
}

export interface PlayerStats {
  games: number;
  // ISO date in UTC, null before the first saved game.
  lastPlayed: string | null;
  bests: PersonalBest[];
  // Names of the modes with at least one saved game.
  playedModes: string[];
}

export interface GameState {
  id: number;
  playerId: number;
  playerName: string;
  mode: string;
  // Null for survival and last breath.
  minutes: number | null;
  remainingMs: number;
  hits: number;
  // The red cup of a survival game, once it is picked.
  redCup: number | null;
  // The green cup of a last breath game.
  greenCup: number | null;
  // Time since the game started, for the survived time of survival and last breath.
  elapsedMs: number;
}

export interface LeaderboardEntry {
  playerId: number;
  playerName: string;
  // Hits for minute rush, seconds for survival and last breath.
  score: number;
}

export interface GameMode {
  name: string;
  description: string;
  image: string;
}
