import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardComponent),
  },
  {
    path: 'incidencias',
    loadComponent: () =>
      import('./components/incidencias-list/incidencias-list.component').then(
        (m) => m.IncidenciasListComponent,
      ),
  },
  {
    path: 'incidencias/nueva',
    loadComponent: () =>
      import('./components/incidencia-form/incidencia-form.component').then(
        (m) => m.IncidenciaFormComponent,
      ),
  },
  {
    path: 'incidencias/editar/:id',
    loadComponent: () =>
      import('./components/incidencia-form/incidencia-form.component').then(
        (m) => m.IncidenciaFormComponent,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];