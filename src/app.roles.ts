/**
 * Slugs almacenados en `roles.nombre_rol` y embebidos en el JWT.
 * Deben coincidir exactamente con el seeder para que nest-casl resuelva permisos.
 */
export enum AppRole {
  ADMINISTRADOR = 'administrador',
  RECEPCIONISTA = 'recepcionista',
  ODONTOLOGO = 'odontologo',
  PACIENTE = 'paciente',
  CAJERO = 'cajero',
}
