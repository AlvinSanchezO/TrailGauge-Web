import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/dashboard/dashboard.page').then(m => m.DashboardPageComponent),
    title: 'TrailGauge - Global Dashboard'
  },
  {
    // Ruta dinámica requerida por TC-DET-01 y RN-06
    path: 'country/:code',
    loadComponent: () => import('./features/country-detail/country-detail.page').then(m => m.CountryDetailPageComponent),
    title: 'TrailGauge - Logistics Detail'
  },
  {
    path: 'expedition',
    loadComponent: () => import('./features/expedition/expedition.page').then(m => m.ExpeditionPageComponent),
    title: 'TrailGauge - Expedition Planner'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
