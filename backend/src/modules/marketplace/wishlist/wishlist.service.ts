import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Wishlist, WishlistDocument } from './schemas/wishlist.schema.js';
import { ProductsService } from '../products/products.service.js';

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name)
    private readonly wishlistModel: Model<WishlistDocument>,
    private readonly productsService: ProductsService,
  ) {}

  async add(userId: string, productId: string) {
    await this.productsService.findById(productId);

    const existing = await this.wishlistModel
      .findOne({
        user: new Types.ObjectId(userId),
        product: new Types.ObjectId(productId),
      })
      .exec();

    if (existing) {
      throw new ConflictException('Product is already in your wishlist');
    }

    const item = new this.wishlistModel({
      user: new Types.ObjectId(userId),
      product: new Types.ObjectId(productId),
    });
    return item.save();
  }

  async findAll(userId: string) {
    const entries = await this.wishlistModel
      .find({ user: new Types.ObjectId(userId) })
      .populate({
        path: 'product',
        populate: [
          { path: 'category', select: 'name slug' },
          { path: 'seller', select: 'name location ratingAverage ratingCount' },
        ],
      })
      .sort({ createdAt: -1 })
      .exec();

    return entries.filter((entry) => entry.product !== null);
  }

  async remove(userId: string, productId: string) {
    const deleted = await this.wishlistModel
      .findOneAndDelete({
        user: new Types.ObjectId(userId),
        product: new Types.ObjectId(productId),
      })
      .exec();

    if (!deleted) {
      throw new NotFoundException('Product was not in your wishlist');
    }

    return { removed: true, productId };
  }
}
