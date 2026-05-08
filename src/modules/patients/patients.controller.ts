import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AccessGuard, Actions, UseAbility } from 'nest-casl';
import { Patient } from './entities/patient.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { QueryPatientsDto } from './dto/query-patients.dto';
import { PatientsService } from './patients.service';
import { PatientByIdHook } from './hooks/patient-by-id.hook';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('patients')
@UseGuards(JwtAuthGuard, AccessGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @UseAbility(Actions.create, Patient)
  create(@Body() dto: CreatePatientDto) {
    return this.patientsService.create(dto);
  }

  @Get()
  @UseAbility(Actions.manage, Patient)
  findAll(
    @Query() dto: QueryPatientsDto,
    @CurrentUser() user: Express.User,
  ) {
    return this.patientsService.findAll(dto, user);
  }

  @Get(':id')
  @UseAbility(Actions.read, Patient, PatientByIdHook)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.patientsService.findOne(id);
  }

  @Patch(':id')
  @UseAbility(Actions.update, Patient, PatientByIdHook)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePatientDto,
  ) {
    return this.patientsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseAbility(Actions.delete, Patient, PatientByIdHook)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.patientsService.softDelete(id);
  }
}
