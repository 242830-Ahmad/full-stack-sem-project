import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe.js';

@UseGuards(JwtAuthGuard)
@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post(':productId')
  async add(
    @CurrentUser('userId') userId: string,
    @Param('productId', ParseObjectIdPipe) productId: string,
  ) {
    const item = await this.wishlistService.add(userId, productId);
    return {
      success: true,
      message: 'Added to wishlist',
      data: item,
    };
  }

  @Get()
  async findAll(@CurrentUser('userId') userId: string) {
    const items = await this.wishlistService.findAll(userId);
    return { success: true, data: items };
  }

  @Delete(':productId')
  async remove(
    @CurrentUser('userId') userId: string,
    @Param('productId', ParseObjectIdPipe) productId: string,
  ) {
    const result = await this.wishlistService.remove(userId, productId);
    return {
      success: true,
      message: 'Removed from wishlist',
      data: result,
    };
  }
}
