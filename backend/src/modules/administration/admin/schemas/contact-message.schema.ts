import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ContactMessageDocument = HydratedDocument<ContactMessage>;

@Schema({ timestamps: true })
export class ContactMessage {
  @Prop({ required: true, trim: true, maxlength: 100 })
  name: string;

  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, trim: true, maxlength: 2000 })
  message: string;

  @Prop({ type: String, enum: ['new', 'reviewed'], default: 'new' })
  status: 'new' | 'reviewed';
}

export const ContactMessageSchema = SchemaFactory.createForClass(ContactMessage);
