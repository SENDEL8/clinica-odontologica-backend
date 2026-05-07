/**
 * Sujetos CASL alineados a dominios futuros (pacientes, citas, etc.).
 * Por ahora solo se aplican reglas sobre `User` y `Role`.
 */
export type AppSubject =
  | 'User'
  | 'Role'
  | 'Patient'
  | 'Appointment'
  | 'ClinicalHistory'
  | 'Inventory'
  | 'Billing'
  | 'Report'
  | 'all';
