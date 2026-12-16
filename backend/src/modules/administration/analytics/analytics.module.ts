import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service.js';
import { AnalyticsController } from './analytics.controller.js';
import { UsersModule } from '../../auth-users/users/users.module.js';
import { ProductsModule } from '../../marketplace/products/products.module.js';
import { OffersModule } from '../../marketplace/offers/offers.module.js';
import { WishlistModule } from '../../marketplace/wishlist/wishlist.module.js';
import { ReportsModule } from '../reports/reports.module.js';

@Module({
  imports: [
    UsersModule,
    ProductsModule,
    OffersModule,
    WishlistModule,
    ReportsModule,
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
