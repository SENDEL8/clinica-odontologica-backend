import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaslModule } from 'nest-casl';
import { Role } from './entities/role.entity';
import { RolesRepository } from './roles.repository';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { rolesModulePermissions } from './roles.permissions';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role]),
    CaslModule.forFeature({ permissions: rolesModulePermissions }),
  ],
  controllers: [RolesController],
  providers: [RolesRepository, RolesService],
  exports: [TypeOrmModule, RolesRepository, RolesService],
})
export class RolesModule {}
