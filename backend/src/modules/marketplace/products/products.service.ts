import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Product,
  ProductDocument,
  ProductStatus,
} from './schemas/product.schema.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';
import { CategoriesService } from '../categories/categories.service.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(
    sellerId: string,
    dto: CreateProductDto,
    isAdmin = false,
  ): Promise<ProductDocument> {
    const category = await this.categoriesService.findBySlug(dto.categorySlug);

    const sanitizedPassport: Record<string, string> = {};
    if (dto.conditionPassport) {
      for (const [key, value] of Object.entries(dto.conditionPassport)) {
        if (typeof value === 'string' && value.trim()) {
          sanitizedPassport[key] = value.trim();
        }
      }
    }

    const product = new this.productModel({
      title: dto.title,
      description: dto.description,
      price: dto.price,
      category: category._id,
      categorySlug: category.slug,
      condition: dto.condition,
      conditionPassport: sanitizedPassport,
      images:
        dto.images && dto.images.length > 0
          ? dto.images
          : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'],
      location: dto.location,
      seller: new Types.ObjectId(sellerId),
      status: isAdmin ? ProductStatus.ACTIVE : ProductStatus.PENDING,
    });

    const saved = await product.save();
    return saved.populate([
      { path: 'category', select: 'name slug icon passportFields' },
      { path: 'seller', select: 'name location ratingAverage ratingCount avatarUrl' },
    ]);
  }

  async findAllPublic(query: QueryProductsDto) {
    const filter: Record<string, unknown> = { status: ProductStatus.ACTIVE };

    if (query.category) {
      filter.categorySlug = query.category.toLowerCase().trim();
    }
    if (query.condition) {
      filter.condition = query.condition;
    }
    if (query.featured === 'true') {
      filter.isFeatured = true;
    }
    if (query.location) {
      filter.location = { $regex: query.location.trim(), $options: 'i' };
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (query.minPrice !== undefined) priceFilter.$gte = query.minPrice;
      if (query.maxPrice !== undefined) priceFilter.$lte = query.maxPrice;
      filter.price = priceFilter;
    }
    if (query.search && query.search.trim()) {
      const term = query.search.trim();
      filter.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { location: { $regex: term, $options: 'i' } },
      ];
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      price_asc: { price: 1, createdAt: -1 },
      price_desc: { price: -1, createdAt: -1 },
      popular: { views: -1, createdAt: -1 },
    };
    const sortObj = sortMap[query.sort ?? 'newest'] ?? { createdAt: -1 };

    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(48, Math.max(1, query.limit ?? 12));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.productModel
        .find(filter)
        .populate('category', 'name slug icon')
        .populate('seller', 'name location ratingAverage ratingCount avatarUrl')
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.productModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async findMyListings(sellerId: string, status?: string) {
    const filter: Record<string, unknown> = {
      seller: new Types.ObjectId(sellerId),
      status: { $ne: ProductStatus.REMOVED },
    };
    if (status && status !== 'all') {
      filter.status = status;
    }

    return this.productModel
      .find(filter)
      .populate('category', 'name slug icon')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string, viewerId?: string, incrementViews = false) {
    const product = await this.productModel
      .findById(id)
      .populate('category', 'name slug icon passportFields')
      .populate('seller', 'name email location bio ratingAverage ratingCount avatarUrl createdAt')
      .exec();

    if (!product || product.status === ProductStatus.REMOVED) {
      throw new NotFoundException('Product not found');
    }

    if (
      incrementViews &&
      product.status === ProductStatus.ACTIVE &&
      (!viewerId || product.seller._id.toString() !== viewerId)
    ) {
      await this.productModel
        .findByIdAndUpdate(id, { $inc: { views: 1 } })
        .exec();
      product.views += 1;
    }

    return product;
  }

  async update(
    id: string,
    userId: string,
    userRole: string,
    dto: UpdateProductDto,
  ) {
    const product = await this.productModel.findById(id).exec();
    if (!product || product.status === ProductStatus.REMOVED) {
      throw new NotFoundException('Product not found');
    }

    if (product.seller.toString() !== userId && userRole !== 'admin') {
      throw new ForbiddenException('You can only edit your own listings');
    }

    const updatePayload: Record<string, unknown> = { ...dto };
    if (dto.categorySlug) {
      const category = await this.categoriesService.findBySlug(dto.categorySlug);
      updatePayload.category = category._id;
      updatePayload.categorySlug = category.slug;
    }

    // If a seller edits a rejected listing, return it to pending for re-review
    if (product.status === ProductStatus.REJECTED && userRole !== 'admin') {
      updatePayload.status = ProductStatus.PENDING;
      updatePayload.moderationNote = '';
    }

    const updated = await this.productModel
      .findByIdAndUpdate(id, { $set: updatePayload }, { new: true, runValidators: true })
      .populate('category', 'name slug icon passportFields')
      .populate('seller', 'name location ratingAverage ratingCount avatarUrl')
      .exec();

    return updated;
  }

  async remove(id: string, userId: string, userRole: string) {
    const product = await this.productModel.findById(id).exec();
    if (!product || product.status === ProductStatus.REMOVED) {
      throw new NotFoundException('Product not found');
    }

    if (product.seller.toString() !== userId && userRole !== 'admin') {
      throw new ForbiddenException('You can only delete your own listings');
    }

    product.status = ProductStatus.REMOVED;
    await product.save();
    return { deleted: true, id };
  }

  async markAsSold(productId: string) {
    await this.productModel
      .findByIdAndUpdate(productId, { $set: { status: ProductStatus.SOLD } })
      .exec();
  }
}
