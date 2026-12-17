import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dia' },
  { path: 'dia', title: 'Hoje · Calculadora de Ponto', loadComponent: () => import('./features/day/day-page') },
  { path: 'dia/:date', title: 'Dia · Calculadora de Ponto', loadComponent: () => import('./features/day/day-page') },
  {
    path: 'historico',
    title: 'Histórico · Calculadora de Ponto',
    loadComponent: () => import('./features/history/history-page'),
  },
  {
    path: 'calcular',
    title: 'Calculadora · Calculadora de Ponto',
    loadComponent: () => import('./features/calculator/calculator-page'),
  },
  {
    path: 'config',
    title: 'Configurações · Calculadora de Ponto',
    loadComponent: () => import('./features/settings/settings-page'),
  },
  { path: '**', redirectTo: 'dia' },
];
