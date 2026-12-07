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
    title: 'RUTA — Nueva Partida Local'
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./features/profile/profile.component').then((m) => m.ProfileComponent),
    title: 'RUTA — Mi Perfil de Piloto'
  },
  {
    path: 'online',
    loadComponent: () =>
      import('./features/online/online-lobby.component').then((m) => m.OnlineLobbyComponent),
    title: 'RUTA — Salas Online'
  },
  {
    path: 'online/:code',
    loadComponent: () =>
      import('./features/online/online-lobby.component').then((m) => m.OnlineLobbyComponent),
    title: 'RUTA — Unirse a Sala Online'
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
