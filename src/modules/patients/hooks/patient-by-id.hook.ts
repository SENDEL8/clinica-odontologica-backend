import { Injectable } from '@nestjs/common';
import { SubjectBeforeFilterHook } from 'nest-casl';
import { Request } from 'express';
import { Patient } from '../entities/patient.entity';
import { PatientsService } from '../patients.service';

/**
 * Carga el paciente del `:id` de la URL para evaluar reglas CASL sobre la entidad real.
 */
@Injectable()
export class PatientByIdHook implements SubjectBeforeFilterHook<Patient, Request> {
  constructor(private readonly patientsService: PatientsService) {}

  async run(req: Request): Promise<Patient> {
    const raw = req.params['id'];
    const idPaciente = Number(raw);
    return this.patientsService.findOneEntityForAbility(idPaciente);
  }
}
