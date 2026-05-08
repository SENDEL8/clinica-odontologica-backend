import { Actions, Permissions } from 'nest-casl';
import { AppRole } from '../../app.roles';
import { AppSubject } from '../authz/app-subjects';
import { Patient } from './entities/patient.entity';

/**
 * Recepcionista + administrador (superusuario en `AppModule`) gestionan fichas.
 * El paciente autenticado solo puede `read` su propio expediente (`idUsuario` en token).
 */
export const patientsModulePermissions: Permissions<
  AppRole,
  AppSubject,
  Actions,
  Express.User
> = {
  [AppRole.RECEPCIONISTA]({ can }) {
    can(Actions.manage, Patient);
  },
  [AppRole.PACIENTE]({ can, user }) {
    can(Actions.read, Patient, { idUsuario: user.id });
  },
};
