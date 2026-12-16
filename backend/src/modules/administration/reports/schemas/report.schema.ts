import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from '../../../auth-users/users/schemas/user.schema.js';
import { Product } from '../../../marketplace/products/schemas/product.schema.js';

export type ReportDocument = HydratedDocument<Report>;

export enum ReportTargetType {
  PRODUCT = 'product',
  USER = 'user',
}

export enum ReportReason {
  COUNTERFEIT = 'counterfeit',
  SCAM = 'scam',
  INAPPROPRIATE = 'inappropriate',
  MISLEADING_CONDITION = 'misleading_condition',
  HARASSMENT = 'harassment',
  OTHER = 'other',
}

export enum ReportStatus {
  OPEN = 'open',
  UNDER_REVIEW = 'under_review',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

@Schema({ timestamps: true })
export class Report {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  reporter: Types.ObjectId;

  @Prop({ type: String, enum: ReportTargetType, required: true })
  targetType: ReportTargetType;

  @Prop({ type: Types.ObjectId, ref: Product.name, index: true })
  reportedProduct?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: User.name, index: true })
  reportedUser?: Types.ObjectId;

  @Prop({ type: String, enum: ReportReason, required: true })
  reason: ReportReason;

  @Prop({ required: true, trim: true, minlength: 5, maxlength: 1000 })
  description: string;

  @Prop({
    type: String,
    enum: ReportStatus,
    default: ReportStatus.OPEN,
    index: true,
  })
  status: ReportStatus;

  @Prop({ trim: true, default: '' })
  adminNote: string;

  @Prop({ type: Types.ObjectId, ref: User.name })
  resolvedBy?: Types.ObjectId;
}

export const ReportSchema = SchemaFactory.createForClass(Report);
