import { Routes } from '@angular/router';
import { Home } from './home';
import { Players } from './players';

export const routes: Routes = [
  { path: '', component: Home, title: 'nionpong' },
  { path: 'players', component: Players, title: 'nionpong - Players' },
  { path: '**', redirectTo: '' },
];
