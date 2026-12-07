import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.component').then((m) => m.HomeComponent),
    title: 'RUTA — ¡Colombia sobre ruedas!'
  },
  {
    path: 'lobby',
    loadComponent: () =>
      import('./features/lobby/lobby.component').then((m) => m.LobbyComponent),
    title: 'RUTA — Sala de Espera'
  },
  {
    path: 'table',
    loadComponent: () =>
      import('./features/table/game-board.component').then((m) => m.GameBoardComponent),
    title: 'RUTA — Mesa de Juego'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
