import { IsString, IsOptional, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class AddPetDto {
  @IsString()
  method: string;

  @IsString()
  key: string;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  leadid?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  patientid?: number;

  @IsString()
  pettype: string;

  @IsString()
  petname: string;

  @IsString()
  @IsOptional()
  petbreed?: string;

  @IsString()
  @IsOptional()
  breed?: string;

  @IsString()
  petweight: string;
}