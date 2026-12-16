import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../../auth-users/users/schemas/user.schema.js';
import {
  Product,
  ProductDocument,
  ProductStatus,
} from '../../marketplace/products/schemas/product.schema.js';
import { Offer, OfferDocument } from '../../marketplace/offers/schemas/offer.schema.js';
import {
  Wishlist,
  WishlistDocument,
} from '../../marketplace/wishlist/schemas/wishlist.schema.js';
import {
  Report,
  ReportDocument,
  ReportStatus,
  ReportTargetType,
} from '../reports/schemas/report.schema.js';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Offer.name) private readonly offerModel: Model<OfferDocument>,
    @InjectModel(Wishlist.name) private readonly wishlistModel: Model<WishlistDocument>,
    @InjectModel(Report.name) private readonly reportModel: Model<ReportDocument>,
  ) {}

  async getAdminDashboardStats() {
    const [
      totalUsers,
      totalListings,
      activeListings,
      pendingListings,
      soldListings,
      totalReports,
      openReports,
      reportedProducts,
      totalOffers,
      recentListings,
      recentReports,
    ] = await Promise.all([
      this.userModel.countDocuments().exec(),
      this.productModel.countDocuments({ status: { $ne: ProductStatus.REMOVED } }).exec(),
      this.productModel.countDocuments({ status: ProductStatus.ACTIVE }).exec(),
      this.productModel.countDocuments({ status: ProductStatus.PENDING }).exec(),
      this.productModel.countDocuments({ status: ProductStatus.SOLD }).exec(),
      this.reportModel.countDocuments().exec(),
      this.reportModel.countDocuments({ status: ReportStatus.OPEN }).exec(),
      this.reportModel
        .distinct('reportedProduct', {
          targetType: ReportTargetType.PRODUCT,
          reportedProduct: { $ne: null },
        })
        .exec(),
      this.offerModel.countDocuments().exec(),
      this.productModel
        .find({ status: { $ne: ProductStatus.REMOVED } })
        .populate('seller', 'name email')
        .populate('category', 'name')
        .sort({ createdAt: -1 })
        .limit(6)
        .exec(),
      this.reportModel
        .find()
        .populate('reporter', 'name')
        .populate('reportedProduct', 'title')
        .populate('reportedUser', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .exec(),
    ]);

    return {
      summary: {
        totalUsers,
        totalListings,
        activeListings,
        pendingListings,
        soldListings,
        totalReports,
        openReports,
        reportedProductsCount: reportedProducts.length,
        totalOffers,
      },
      recentListings,
      recentReports,
    };
  }

  async getPlatformAnalytics() {
    const [
      categoryDistribution,
      listingStatusBreakdown,
      offerStatusBreakdown,
      recentUserSignups,
    ] = await Promise.all([
      this.productModel
        .aggregate([
          { $match: { status: { $ne: ProductStatus.REMOVED } } },
          {
            $group: {
              _id: '$categorySlug',
              count: { $sum: 1 },
              avgPrice: { $avg: '$price' },
            },
          },
          { $sort: { count: -1 } },
        ])
        .exec(),
      this.productModel
        .aggregate([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ])
        .exec(),
      this.offerModel
        .aggregate([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ])
        .exec(),
      this.userModel
        .aggregate([
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
              },
              users: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          { $limit: 14 },
        ])
        .exec(),
    ]);

    return {
      categoryDistribution: categoryDistribution.map((c) => ({
        category: c._id,
        count: c.count,
        avgPrice: Math.round(c.avgPrice ?? 0),
      })),
      listingStatusBreakdown: listingStatusBreakdown.map((s) => ({
        status: s._id,
        count: s.count,
      })),
      offerStatusBreakdown: offerStatusBreakdown.map((o) => ({
        status: o._id,
        count: o.count,
      })),
      userActivity: recentUserSignups.map((d) => ({
        date: d._id,
        users: d.users,
      })),
    };
  }

  async getUserDashboardStats(userId: string) {
    const uid = new Types.ObjectId(userId);
    const [
      totalListings,
      activeListings,
      pendingListings,
      soldListings,
      receivedOffersCount,
      sentOffersCount,
      wishlistCount,
      recentListings,
      recentReceivedOffers,
      recentSentOffers,
    ] = await Promise.all([
      this.productModel
        .countDocuments({ seller: uid, status: { $ne: ProductStatus.REMOVED } })
        .exec(),
      this.productModel
        .countDocuments({ seller: uid, status: ProductStatus.ACTIVE })
        .exec(),
      this.productModel
        .countDocuments({ seller: uid, status: ProductStatus.PENDING })
        .exec(),
      this.productModel
        .countDocuments({ seller: uid, status: ProductStatus.SOLD })
        .exec(),
      this.offerModel.countDocuments({ seller: uid }).exec(),
      this.offerModel.countDocuments({ buyer: uid }).exec(),
      this.wishlistModel.countDocuments({ user: uid }).exec(),
      this.productModel
        .find({ seller: uid, status: { $ne: ProductStatus.REMOVED } })
        .sort({ createdAt: -1 })
        .limit(5)
        .exec(),
      this.offerModel
        .find({ seller: uid })
        .populate('product', 'title price')
        .populate('buyer', 'name')
        .sort({ updatedAt: -1 })
        .limit(4)
        .exec(),
      this.offerModel
        .find({ buyer: uid })
        .populate('product', 'title price')
        .populate('seller', 'name')
        .sort({ updatedAt: -1 })
        .limit(4)
        .exec(),
    ]);

    return {
      summary: {
        totalListings,
        activeListings,
        pendingListings,
        soldListings,
        receivedOffers: receivedOffersCount,
        sentOffers: sentOffersCount,
        wishlistCount,
      },
      chartData: [
        { name: 'Active', count: activeListings },
        { name: 'Pending', count: pendingListings },
        { name: 'Sold', count: soldListings },
      ],
      recentListings,
      recentReceivedOffers,
      recentSentOffers,
    };
  }
}
