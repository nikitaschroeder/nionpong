import { InjectionToken } from '@angular/core';

export const TIMED_MODE = 'timed';
export const SURVIVAL_MODE = 'survival';
export const LASTBREATH_MODE = 'last breath';
export type GameModeKey = typeof TIMED_MODE | typeof SURVIVAL_MODE | typeof LASTBREATH_MODE;

// Survival and Last Breath end and save themselves: the server runs their clock.
export const savesItself = (mode: GameModeKey) =>
  mode === SURVIVAL_MODE || mode === LASTBREATH_MODE;

// The mode of the page, provided by each game page.
export const GAME_MODE = new InjectionToken<GameModeKey>('GAME_MODE');
