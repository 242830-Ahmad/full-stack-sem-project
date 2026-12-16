import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminService } from './admin.service.js';
import { AdminController } from './admin.controller.js';
import { ContactController } from './contact.controller.js';
import {
  ContactMessage,
  ContactMessageSchema,
} from './schemas/contact-message.schema.js';
import { UsersModule } from '../../auth-users/users/users.module.js';
import { ProductsModule } from '../../marketplace/products/products.module.js';
import { AnalyticsModule } from '../analytics/analytics.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ContactMessage.name, schema: ContactMessageSchema },
    ]),
    UsersModule,
    ProductsModule,
    AnalyticsModule,
  ],
  controllers: [AdminController, ContactController],
  providers: [AdminService],
})
export class AdminModule {}
