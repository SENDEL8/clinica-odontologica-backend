import { Controller, Get, UseGuards } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

/**
 * Rutas del paciente sin `AccessGuard` (solo JWT): el servicio valida rol `paciente`.
 */
@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientSelfController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get('me')
  getMine(@CurrentUser() user: Express.User) {
    return this.patientsService.getMyPatientProfile(user);
  }
}
