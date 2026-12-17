import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dia' },
  { path: 'dia', title: 'Hoje · Pontual', loadComponent: () => import('./features/day/day-page') },
  { path: 'dia/:date', title: 'Dia · Pontual', loadComponent: () => import('./features/day/day-page') },
  {
    path: 'historico',
    title: 'Histórico · Pontual',
    loadComponent: () => import('./features/history/history-page'),
  },
  {
    path: 'calcular',
    title: 'Calculadora · Pontual',
    loadComponent: () => import('./features/calculator/calculator-page'),
  },
  {
    path: 'config',
    title: 'Configurações · Pontual',
    loadComponent: () => import('./features/settings/settings-page'),
  },
  {
    path: 'lei',
    title: 'O que diz a lei · Pontual',
    loadComponent: () => import('./features/law/law-page'),
  },
  { path: '**', redirectTo: 'dia' },
];
