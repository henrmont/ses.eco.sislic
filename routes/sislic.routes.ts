import { Route, Routes } from '@angular/router';
import { Professionals } from '../enums/professionals';
import { sislicGuard } from '../guards/sislic.guard';

const guardRoute = (
  path: string,
  loadComponent: Route['loadComponent'],
  permission: string,
  types: Professionals[]
): Route => ({
  path,
  loadComponent,
  canActivate: [sislicGuard],
  data: { permission, types },
});

export const sislicRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('../pages/index-page/index.page').then((m) => m.IndexPage),
  },
  guardRoute(
    'usuarios',
    () => import('../pages/users-page/users.page').then((m) => m.UsersPage),
    'usuário listar',
    [Professionals.ADMINISTRADOR]
  ),
  guardRoute(
    'regras',
    () => import('../pages/roles-page/roles.page').then((m) => m.RolesPage),
    'regra listar',
    [Professionals.ADMINISTRADOR]
  ),
  guardRoute(
    'locais-de-trabalho',
    () => import('../pages/workplaces-page/workplaces.page').then((m) => m.WorkplacesPage),
    'local de trabalho listar',
    [Professionals.ADMINISTRADOR]
  ),
  guardRoute(
    'dfds',
    () => import('../pages/dfds-page/dfds.page').then((m) => m.DfdsPage),
    'dfd listar',
    [Professionals.DFD]
  ),
  guardRoute(
    'validar-dfds',
    () => import('../pages/validate-dfds-page/validate-dfds.page').then((m) => m.ValidateDfdsPage),
    'dfd validar',
    [Professionals.DFD]
  ),
  { path: '**', redirectTo: '', pathMatch: 'full' },
];