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

// A rota '' (/principal/sislic) não fica aqui: ela é tratada no app.routes.ts
// e abre o dashboard do SISLIC fora do SislicLayout.
export const sislicRoutes: Routes = [
  // Página inicial do módulo, DENTRO do SislicLayout: /principal/sislic/inicio
  {
    path: 'inicio',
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

  // URL desconhecida dentro do SISLIC volta para a página inicial do módulo
  { path: '**', redirectTo: 'inicio' },
];