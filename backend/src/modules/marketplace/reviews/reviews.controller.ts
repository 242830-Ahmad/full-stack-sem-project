import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe.js';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateReviewDto,
  ) {
    const review = await this.reviewsService.create(userId, dto);
    return {
      success: true,
      message: 'Review submitted successfully',
      data: review,
    };
  }

  @Get('seller/:sellerId')
  async findBySeller(@Param('sellerId', ParseObjectIdPipe) sellerId: string) {
    const result = await this.reviewsService.findBySeller(sellerId);
    return { success: true, data: result };
  }
}
