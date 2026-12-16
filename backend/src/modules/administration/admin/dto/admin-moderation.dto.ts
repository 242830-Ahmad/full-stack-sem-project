import { IsBoolean, IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ProductStatus } from '../../../marketplace/products/schemas/product.schema.js';
import { UserRole, UserStatus } from '../../../auth-users/users/schemas/user.schema.js';

export class UpdateUserModerationDto {
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}

export class UpdateProductModerationDto {
  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  moderationNote?: string;
}
