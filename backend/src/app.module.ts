import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware.js';
import { AuthModule } from './modules/auth-users/auth/auth.module.js';
import { UsersModule } from './modules/auth-users/users/users.module.js';
import { CategoriesModule } from './modules/marketplace/categories/categories.module.js';
import { ProductsModule } from './modules/marketplace/products/products.module.js';
import { WishlistModule } from './modules/marketplace/wishlist/wishlist.module.js';
import { OffersModule } from './modules/marketplace/offers/offers.module.js';
import { MessagesModule } from './modules/marketplace/messages/messages.module.js';
import { ReviewsModule } from './modules/marketplace/reviews/reviews.module.js';
import { ReportsModule } from './modules/administration/reports/reports.module.js';
import { AnalyticsModule } from './modules/administration/analytics/analytics.module.js';
import { AdminModule } from './modules/administration/admin/admin.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env'],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uri = configService.get<string>('MONGODB_URI');
        if (!uri) {
          throw new Error(
            'MONGODB_URI is not defined. Please configure it in backend/.env',
          );
        }
        return { uri };
      },
    }),
    // Module 1: Authentication & User Management
    AuthModule,
    UsersModule,
    // Module 2: Marketplace & Buyer-Seller Interactions
    CategoriesModule,
    ProductsModule,
    WishlistModule,
    OffersModule,
    MessagesModule,
    ReviewsModule,
    // Module 3: Administration & Platform Management
    ReportsModule,
    AnalyticsModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
