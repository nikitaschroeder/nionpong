import { Routes } from '@angular/router';
import { Debug } from './debug/debug';
import { Home } from './home/home';
import { Players } from './players/players';
import { NoGame } from './play/no-game/no-game';
import { Timed } from './play/timed/timed';

export const routes: Routes = [
  { path: '', component: Home, title: 'nionpong' },
  { path: 'play/timed', component: Timed, title: 'nionpong - Timed' },
  { path: 'play/:name', component: NoGame, title: 'nionpong - Play' },
  { path: 'players', component: Players, title: 'nionpong - Players' },
  { path: 'debug', component: Debug, title: 'nionpong - Debug' },
  { path: '**', redirectTo: '' },
];
