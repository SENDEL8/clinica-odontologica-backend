import { Actions, Permissions } from 'nest-casl';
import { AppRole } from '../../app.roles';
import { AppSubject } from '../authz/app-subjects';

/**
 * Lectura de catálogo de roles (p. ej. formulario de alta de usuario).
 */
export const rolesModulePermissions: Permissions<
  AppRole,
  AppSubject,
  Actions,
  Express.User
> = {
  [AppRole.ADMINISTRADOR]({ can }) {
    can(Actions.read, 'Role');
  },
};
