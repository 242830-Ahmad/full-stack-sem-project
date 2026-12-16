import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { ProductsService } from '../products/products.service.js';
import { OffersService } from '../offers/offers.service.js';
import { UsersService } from '../../auth-users/users/users.service.js';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name)
    private readonly reviewModel: Model<ReviewDocument>,
    private readonly productsService: ProductsService,
    private readonly offersService: OffersService,
    private readonly usersService: UsersService,
  ) {}

  async create(reviewerId: string, dto: CreateReviewDto) {
    const product = await this.productsService.findById(dto.productId);
    const sellerId =
      (product.seller as unknown as { _id: Types.ObjectId })._id?.toString() ??
      product.seller.toString();

    if (sellerId === reviewerId) {
      throw new BadRequestException('You cannot review yourself');
    }

    const eligible = await this.offersService.hasAcceptedOffer(
      reviewerId,
      dto.productId,
    );
    if (!eligible) {
      throw new ForbiddenException(
        'Only buyers with an accepted offer on this product can submit a review',
      );
    }

    const existing = await this.reviewModel
      .findOne({
        reviewer: new Types.ObjectId(reviewerId),
        product: new Types.ObjectId(dto.productId),
      })
      .exec();
    if (existing) {
      throw new ConflictException('You have already reviewed this transaction');
    }

    const review = await this.reviewModel.create({
      seller: new Types.ObjectId(sellerId),
      reviewer: new Types.ObjectId(reviewerId),
      product: new Types.ObjectId(dto.productId),
      rating: dto.rating,
      comment: dto.comment.trim(),
    });

    const stats = await this.reviewModel
      .aggregate([
        { $match: { seller: new Types.ObjectId(sellerId) } },
        {
          $group: {
            _id: '$seller',
            avgRating: { $avg: '$rating' },
            count: { $sum: 1 },
          },
        },
      ])
      .exec();

    if (stats.length > 0) {
      await this.usersService.updateRatingStats(
        sellerId,
        stats[0].avgRating,
        stats[0].count,
      );
    }

    return review.populate([
      { path: 'reviewer', select: 'name avatarUrl' },
      { path: 'product', select: 'title price' },
    ]);
  }

  async findBySeller(sellerId: string) {
    const reviews = await this.reviewModel
      .find({ seller: new Types.ObjectId(sellerId) })
      .populate('reviewer', 'name avatarUrl')
      .populate('product', 'title price images')
      .sort({ createdAt: -1 })
      .exec();

    const seller = await this.usersService.getPublicProfile(sellerId);
    return {
      seller,
      reviews,
    };
  }
}
