import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { AppDataSource } from '../data-source';
import { AppRole } from '../../app.roles';
import { Role } from '../../modules/roles/entities/role.entity';
import { User } from '../../modules/users/entities/user.entity';

dotenv.config();

const BCRYPT_ROUNDS = 12;

const SEED_ROLES: Array<{ nombreRol: string; descripcion: string }> = [
  {
    nombreRol: AppRole.ADMINISTRADOR,
    descripcion: 'Control total de configuración y seguridad',
  },
  {
    nombreRol: AppRole.RECEPCIONISTA,
    descripcion: 'Agenda, registro de pacientes y facturación operativa',
  },
  {
    nombreRol: AppRole.ODONTOLOGO,
    descripcion: 'Historial clínico y consulta de agenda propia',
  },
  {
    nombreRol: AppRole.PACIENTE,
    descripcion: 'Portal del paciente',
  },
  {
    nombreRol: AppRole.CAJERO,
    descripcion: 'Facturación y cobros',
  },
];

async function seed() {
  await AppDataSource.initialize();
  const roleRepo = AppDataSource.getRepository(Role);
  const userRepo = AppDataSource.getRepository(User);

  for (const r of SEED_ROLES) {
    const exists = await roleRepo.findOne({ where: { nombreRol: r.nombreRol } });
    if (!exists) {
      await roleRepo.save(
        roleRepo.create({
          nombreRol: r.nombreRol,
          descripcion: r.descripcion,
        }),
      );
    }
  }

  const adminNombre = process.env.SEED_ADMIN_NOMBRE;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminNombre || !adminPassword) {
    // eslint-disable-next-line no-console
    console.warn(
      'SEED_ADMIN_NOMBRE o SEED_ADMIN_PASSWORD no definidos; se omitió el usuario administrador.',
    );
    await AppDataSource.destroy();
    return;
  }

  const adminRole = await roleRepo.findOneOrFail({
    where: { nombreRol: AppRole.ADMINISTRADOR },
  });

  const existingUser = await userRepo.findOne({
    where: { nombre: adminNombre.toLowerCase().trim() },
  });

  if (!existingUser) {
    const user = userRepo.create({
      nombre: adminNombre.toLowerCase().trim(),
      passwordHash: await bcrypt.hash(adminPassword, BCRYPT_ROUNDS),
      idRol: adminRole.idRol,
      estado: true,
    });
    await userRepo.save(user);
    // eslint-disable-next-line no-console
    console.log(`Usuario administrador creado: ${adminNombre}`);
  } else {
    // eslint-disable-next-line no-console
    console.log(`Usuario administrador ya existía: ${adminNombre}`);
  }

  await AppDataSource.destroy();
}

void seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
