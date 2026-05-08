import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

/**
 * Búsqueda + filtros de listado (solo personal autorizado).
 */
export class QueryPatientsDto extends PaginationQueryDto {
  /** Coincide en nombre o apellido (ILIKE). */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellido?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string;

  /** Búsqueda exacta por número de expediente (ej. PAC-001). */
  @IsOptional()
  @IsString()
  @MaxLength(20)
  numeroUnico?: string;

  /**
   * Solo administrador puede solicitar registros eliminados (soft).
   * Se valida también en servicio.
   */
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  includeDeleted?: boolean;
}
