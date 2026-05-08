import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreatePatientDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  nombre: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  apellido: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string;

  @IsDateString()
  fechaNacimiento: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  direccion?: string;

  /** Vincular cuenta web existente (debe ser usuario con rol paciente). */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  idUsuario?: number;
}
