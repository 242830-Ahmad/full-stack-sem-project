import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from '../../../auth-users/users/schemas/user.schema.js';
import { Category } from '../../categories/schemas/category.schema.js';

export type ProductDocument = HydratedDocument<Product>;

export enum ProductCondition {
  LIKE_NEW = 'like_new',
  GOOD = 'good',
  FAIR = 'fair',
  NEEDS_REPAIR = 'needs_repair',
}

export enum ProductStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  SOLD = 'sold',
  REJECTED = 'rejected',
  REMOVED = 'removed',
}

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, trim: true, minlength: 3, maxlength: 140, index: 'text' })
  title: string;

  @Prop({ required: true, trim: true, minlength: 10, maxlength: 3000 })
  description: string;

  @Prop({ required: true, min: 0, index: true })
  price: number;

  @Prop({ type: Types.ObjectId, ref: Category.name, required: true, index: true })
  category: Types.ObjectId;

  @Prop({ required: true, lowercase: true, trim: true, index: true })
  categorySlug: string;

  @Prop({
    type: String,
    enum: ProductCondition,
    required: true,
    index: true,
  })
  condition: ProductCondition;

  @Prop({ type: Object, default: {} })
  conditionPassport: Record<string, string>;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ required: true, trim: true, maxlength: 120, index: true })
  location: string;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  seller: Types.ObjectId;

  @Prop({
    type: String,
    enum: ProductStatus,
    default: ProductStatus.PENDING,
    index: true,
  })
  status: ProductStatus;

  @Prop({ default: false, index: true })
  isFeatured: boolean;

  @Prop({ default: 0, min: 0 })
  views: number;

  @Prop({ trim: true, default: '' })
  moderationNote: string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ title: 'text', description: 'text', location: 'text' });
