import { Routes } from '@angular/router';
import { Debug } from './debug/debug';
import { Home } from './home/home';
import { Players } from './players/players';
import { LastBreath } from './play/last-breath/last-breath';
import { NoGame } from './play/no-game/no-game';
import { Survival } from './play/survival/survival';
import { Timed } from './play/timed/timed';

export const routes: Routes = [
  { path: '', component: Home, title: 'nionpong' },
  { path: 'play/timed', component: Timed, title: 'nionpong - Timed' },
  { path: 'play/survival', component: Survival, title: 'nionpong - Survival' },
  { path: 'play/last breath', component: LastBreath, title: 'nionpong - Last Breath' },
  { path: 'play/:name', component: NoGame, title: 'nionpong - Play' },
  { path: 'players', component: Players, title: 'nionpong - Players' },
  { path: 'debug', component: Debug, title: 'nionpong - Debug' },
  { path: '**', redirectTo: '' },
];
