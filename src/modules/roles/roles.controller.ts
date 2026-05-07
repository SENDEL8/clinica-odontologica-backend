import { Controller, Get, UseGuards } from '@nestjs/common';
import { AccessGuard, UseAbility, Actions } from 'nest-casl';
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('roles')
@UseGuards(JwtAuthGuard, AccessGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @UseAbility(Actions.read, 'Role')
  findAll() {
    return this.rolesService.findAll();
  }
}
