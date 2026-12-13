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
}

export interface GameState {
  id: number;
  playerName: string;
  minutes: number;
  remainingMs: number;
  hits: number;
}

export interface LeaderboardEntry {
  playerId: number;
  playerName: string;
  hits: number;
}

export interface GameMode {
  name: string;
  description: string;
  image: string;
}
