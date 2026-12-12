import { Routes } from '@angular/router';
import { Debug } from './debug/debug';
import { Home } from './home/home';
import { Players } from './players/players';

export const routes: Routes = [
  { path: '', component: Home, title: 'nionpong' },
  { path: 'players', component: Players, title: 'nionpong - Players' },
  { path: 'debug', component: Debug, title: 'nionpong - Debug' },
  { path: '**', redirectTo: '' },
];
