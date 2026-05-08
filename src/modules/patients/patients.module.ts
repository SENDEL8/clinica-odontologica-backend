import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaslModule } from 'nest-casl';
import { Patient } from './entities/patient.entity';
import { PatientsRepository } from './patients.repository';
import { PatientsService } from './patients.service';
import { PatientsController } from './patients.controller';
import { PatientSelfController } from './patient-self.controller';
import { patientsModulePermissions } from './patients.permissions';
import { PatientByIdHook } from './hooks/patient-by-id.hook';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Patient]),
    CaslModule.forFeature({ permissions: patientsModulePermissions }),
    UsersModule,
  ],
  /**
   * `PatientSelfController` primero: registra `GET /patients/me` antes de `GET /patients/:id`.
   */
  controllers: [PatientSelfController, PatientsController],
  providers: [PatientsRepository, PatientsService, PatientByIdHook],
  exports: [PatientsRepository, PatientsService],
})
export class PatientsModule {}
