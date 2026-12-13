export const API = 'http://localhost:5215';

export interface Player {
  id: number;
  name: string;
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
