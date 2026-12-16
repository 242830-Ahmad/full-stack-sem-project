import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from '../../../auth-users/users/schemas/user.schema.js';
import { Product } from '../../products/schemas/product.schema.js';

export type OfferDocument = HydratedDocument<Offer>;

export enum OfferStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  COUNTERED = 'countered',
  WITHDRAWN = 'withdrawn',
}

export interface OfferHistoryEntry {
  actor: 'buyer' | 'seller';
  action: 'created' | 'countered' | 'accepted' | 'rejected' | 'withdrawn';
  amount: number;
  note?: string;
  createdAt: Date;
}

@Schema({ timestamps: true })
export class Offer {
  @Prop({ type: Types.ObjectId, ref: Product.name, required: true, index: true })
  product: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  buyer: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  seller: Types.ObjectId;

  @Prop({ required: true, min: 1 })
  offeredPrice: number;

  @Prop({ min: 1 })
  counterPrice?: number;

  @Prop({
    type: String,
    enum: OfferStatus,
    default: OfferStatus.PENDING,
    index: true,
  })
  status: OfferStatus;

  @Prop({ trim: true, maxlength: 500, default: '' })
  message: string;

  @Prop({ type: String, enum: ['buyer', 'seller'], default: 'buyer' })
  lastActionBy: 'buyer' | 'seller';

  @Prop({ type: Array, default: [] })
  history: OfferHistoryEntry[];
}

export const OfferSchema = SchemaFactory.createForClass(Offer);
