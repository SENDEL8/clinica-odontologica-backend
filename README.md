# back-clinica — API (Sistema de gestión odontológica)

Backend **NestJS** del sistema de la clínica. Implementados los módulos de **autenticación, usuarios, roles** y **pacientes**; preparado para citas, historial clínico e inventario.

**Prefijo global de la API:** `/api/v1`

---

## Stack

| Capa | Tecnología |
|------|------------|
| Framework | NestJS 11, TypeScript |
| Base de datos | PostgreSQL |
| ORM | TypeORM (migraciones, `synchronize: false`) |
| Autenticación | `@nestjs/jwt`, `@nestjs/passport`, Passport JWT |
| Autorización | `nest-casl` (RBAC) + `@casl/ability` |
| Contraseñas | `bcrypt` |
| Validación | `class-validator`, `class-transformer` |

---

## Estado actual del desarrollo

### Implementado

- **Entidades y esquema:** tablas `roles` y `usuarios` (campo único de login `nombre`, hash de contraseña, `estado` activo/inactivo).
- **Migraciones:** creación inicial de tablas y migración que renombra `email` → `nombre` en `usuarios` (si la base se creó con el esquema anterior).
- **Autenticación:** login con `nombre` + contraseña; **access token** y **refresh token** (secretos y TTL configurables por entorno).
- **Seguridad:** JWT validado en cada request; se comprueba usuario activo, rol y que el `nombre` siga coincidiendo con la base (revocación al desactivar o renombrar).
- **RBAC:** rol **administrador** como superusuario; permisos declarados por módulo con `nest-casl` (p. ej. gestión de usuarios solo administrador).
- **Usuarios (CRUD):** alta, listado, detalle y actualización (incluye **activar/desactivar** con el campo `estado`). Sin borrado físico de cuentas.
- **Roles:** listado protegido (catálogo para formularios de alta de usuario).
- **Seeder:** roles por defecto (administrador, recepcionista, odontólogo, paciente, cajero) y usuario administrador inicial vía variables de entorno.
- **Errores:** filtro global con formato `{ statusCode, message, error }`.
- **Pruebas e2e básicas:** rutas protegidas sin token y validación de login; variables por defecto en `test/setup-e2e-env.ts` si no existe `.env`.
- **Pacientes:** CRUD con **soft delete**, correlativo automático `PAC-XXX` (secuencia PostgreSQL), validación de duplicados (identidad o teléfono), **búsqueda y filtros** (`q`, `nombre`, `apellido`, `telefono`, `numeroUnico`), **paginación** (`page`, `limit`), vínculo opcional con `usuarios` (rol paciente). **Recepcionista y administrador** gestionan listados y fichas; el **paciente** usa `GET /patients/me` y puede leer **solo** `GET /patients/:id` de su ficha vinculada (CASL + hook). Listados con `includeDeleted=true` solo para **administrador**.
- **Migración** `pacientes` + secuencia `pacientes_numero_seq`.

### Pendiente (próximos módulos)

- Citas y agenda, historial clínico, inventario, facturación, etc., cada uno con su módulo Nest y reglas **CASL** alineadas a la matriz de permisos del negocio.

## Requisitos

- Node.js (compatible con el `package.json` del repo)
- PostgreSQL accesible desde tu máquina o contenedor

---

## Configuración

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Copiar variables de entorno:

   ```bash
   copy .env.example .env
   ```

   En Unix/macOS: `cp .env.example .env`

3. Ajustar en `.env` al menos: `DB_*`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, TTL en segundos y, si usarás el seed, `SEED_ADMIN_NOMBRE` y `SEED_ADMIN_PASSWORD`.

---

## Base de datos

Ejecutar migraciones (crea o actualiza el esquema):

```bash
npm run migration:run
```

Revertir la última migración:

```bash
npm run migration:revert
```

Poblar roles y usuario administrador (opcional):

```bash
npm run seed
```

---

## Ejecución local

```bash
# desarrollo con recarga
npm run start:dev

# compilación
npm run build

# producción (tras build)
npm run start:prod
```

Por defecto el servidor escucha en el puerto indicado por `PORT` o **3000**.

---

## Endpoints principales (resumen)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/v1/auth/login` | Login (`nombre`, `password`). Público. |
| `POST` | `/api/v1/auth/refresh` | Nuevo par de tokens (`refreshToken`). Público. |
| `GET` | `/api/v1/users` | Listado de usuarios. Requiere JWT + permiso. |
| `POST` | `/api/v1/users` | Crear usuario. |
| `GET` | `/api/v1/users/:id` | Detalle. |
| `PATCH` | `/api/v1/users/:id` | Actualizar (incl. `nombre`, `password`, `idRol`, `estado`). |
| `GET` | `/api/v1/roles` | Catálogo de roles. |
| `GET` | `/api/v1/patients/me` | Ficha del paciente autenticado (rol paciente). Solo JWT. |
| `GET` | `/api/v1/patients` | Listado paginado con filtros (recepcionista / admin). |
| `POST` | `/api/v1/patients` | Alta de paciente (`idUsuario` opcional; número único auto). |
| `GET` | `/api/v1/patients/:id` | Detalle; paciente solo el propio. |
| `PATCH` | `/api/v1/patients/:id` | Actualización; `idUsuario: null` desvincula cuenta. |
| `DELETE` | `/api/v1/patients/:id` | Soft delete (`204`). |

En las rutas protegidas, enviar cabecera: `Authorization: Bearer <accessToken>`.

---

## Estructura relevante del código

```
src/
├── app.module.ts          # TypeORM, CaslModule, guards/filters globales
├── app.roles.ts           # Enum de slugs de rol (BD + JWT)
├── common/                # Decoradores (@Public), guards, filtros
├── database/
│   ├── data-source.ts     # CLI TypeORM (migraciones)
│   ├── migrations/
│   └── seeds/run-seed.ts
├── modules/
│   ├── auth/              # Login, refresh, estrategia JWT
│   ├── users/             # CRUD, repositorio, permisos CASL
│   ├── roles/             # Catálogo de roles
│   ├── patients/          # Pacientes: CRUD, repositorio, CASL, hooks
│   └── authz/             # Tipos de sujetos CASL
└── types/express.d.ts     # Tipado de request.user
```

---

## Scripts npm útiles

| Script | Uso |
|--------|-----|
| `start:dev` | Servidor en modo desarrollo |
| `build` | Compilar a `dist/` |
| `migration:run` | Aplicar migraciones pendientes |
| `migration:revert` | Deshacer última migración |
| `seed` | Roles + admin inicial |
| `test` | Tests unitarios |
| `test:e2e` | Tests e2e (requiere BD/entorno según `.env` o `test/setup-e2e-env.ts`) |

---

## Documentación de referencia del monorepo

En la raíz del proyecto (repositorio padre) suelen convivir este backend (`back-clinica`) y el frontend (`front-Clinica`). Las reglas de producto y base de datos de referencia están en `AGENTS.md` y `skills/` del workspace.

---

## Licencia

Privado — UNLICENSED (según `package.json` del paquete).
