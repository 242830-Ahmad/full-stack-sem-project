import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CategoryDocument = HydratedDocument<Category>;

export interface PassportFieldDefinition {
  key: string;
  label: string;
  type: 'text' | 'select' | 'number';
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

@Schema({ timestamps: true })
export class Category {
  @Prop({ required: true, unique: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true, index: true })
  slug: string;

  @Prop({ trim: true, default: '' })
  description: string;

  @Prop({ trim: true, default: 'Package' })
  icon: string;

  @Prop({ type: Array, default: [] })
  passportFields: PassportFieldDefinition[];
}

export const CategorySchema = SchemaFactory.createForClass(Category);
