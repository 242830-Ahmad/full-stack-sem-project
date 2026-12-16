import {
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOfferDto {
  @IsMongoId()
  productId: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  offeredPrice: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string;
}
