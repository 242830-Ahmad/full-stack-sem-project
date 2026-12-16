import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ReportReason, ReportTargetType } from '../schemas/report.schema.js';

export class CreateReportDto {
  @IsEnum(ReportTargetType)
  targetType: ReportTargetType;

  @IsOptional()
  @IsMongoId()
  reportedProductId?: string;

  @IsOptional()
  @IsMongoId()
  reportedUserId?: string;

  @IsEnum(ReportReason)
  reason: ReportReason;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(1000)
  description: string;
}
