import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum OfferResponseAction {
  ACCEPT = 'accept',
  REJECT = 'reject',
  COUNTER = 'counter',
  WITHDRAW = 'withdraw',
}

export class RespondOfferDto {
  @IsEnum(OfferResponseAction)
  action: OfferResponseAction;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  counterPrice?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
