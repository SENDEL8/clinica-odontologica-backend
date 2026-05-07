import { Actions, Permissions } from 'nest-casl';
import { AppRole } from '../../app.roles';
import { AppSubject } from '../authz/app-subjects';

/**
 * CRUD de cuentas: reservado al Administrador según la matriz de permisos.
 * Los demás roles no tienen entrada aquí → AccessGuard deniega el módulo.
 */
export const usersModulePermissions: Permissions<
  AppRole,
  AppSubject,
  Actions,
  Express.User
> = {
  [AppRole.ADMINISTRADOR]({ can }) {
    can(Actions.manage, 'User');
  },
};
