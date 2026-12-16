import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../auth-users/users/schemas/user.schema.js';
import {
  Product,
  ProductDocument,
  ProductStatus,
} from '../../marketplace/products/schemas/product.schema.js';
import {
  UpdateProductModerationDto,
  UpdateUserModerationDto,
} from './dto/admin-moderation.dto.js';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async listUsers(search?: string, status?: string) {
    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search && search.trim()) {
      const term = search.trim();
      filter.$or = [
        { name: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
      ];
    }

    return this.userModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async updateUser(userId: string, dto: UpdateUserModerationDto) {
    const updated = await this.userModel
      .findByIdAndUpdate(userId, { $set: dto }, { new: true, runValidators: true })
      .exec();
    if (!updated) {
      throw new NotFoundException('User not found');
    }
    return updated;
  }

  async listProducts(status?: string, search?: string) {
    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') {
      filter.status = status;
    } else {
      filter.status = { $ne: ProductStatus.REMOVED };
    }

    if (search && search.trim()) {
      const term = search.trim();
      filter.$or = [
        { title: { $regex: term, $options: 'i' } },
        { location: { $regex: term, $options: 'i' } },
      ];
    }

    return this.productModel
      .find(filter)
      .populate('seller', 'name email status')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .exec();
  }

  async updateProductStatus(
    productId: string,
    dto: UpdateProductModerationDto,
  ) {
    const updated = await this.productModel
      .findByIdAndUpdate(
        productId,
        { $set: dto },
        { new: true, runValidators: true },
      )
      .populate('seller', 'name email')
      .populate('category', 'name slug')
      .exec();

    if (!updated) {
      throw new NotFoundException('Product not found');
    }
    return updated;
  }
}
