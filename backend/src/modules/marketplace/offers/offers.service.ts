import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Offer, OfferDocument, OfferStatus } from './schemas/offer.schema.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { RespondOfferDto, OfferResponseAction } from './dto/respond-offer.dto.js';
import { ProductsService } from '../products/products.service.js';
import { ProductStatus } from '../products/schemas/product.schema.js';

@Injectable()
export class OffersService {
  constructor(
    @InjectModel(Offer.name) private readonly offerModel: Model<OfferDocument>,
    private readonly productsService: ProductsService,
  ) {}

  async create(buyerId: string, dto: CreateOfferDto) {
    const product = await this.productsService.findById(dto.productId);
    const sellerId =
      (product.seller as unknown as { _id: Types.ObjectId })._id?.toString() ??
      product.seller.toString();

    if (sellerId === buyerId) {
      throw new BadRequestException('You cannot make an offer on your own listing');
    }

    if (product.status !== ProductStatus.ACTIVE) {
      throw new BadRequestException('This product is no longer available for offers');
    }

    const offer = new this.offerModel({
      product: product._id,
      buyer: new Types.ObjectId(buyerId),
      seller: new Types.ObjectId(sellerId),
      offeredPrice: dto.offeredPrice,
      status: OfferStatus.PENDING,
      message: dto.message ?? '',
      lastActionBy: 'buyer',
      history: [
        {
          actor: 'buyer',
          action: 'created',
          amount: dto.offeredPrice,
          note: dto.message,
          createdAt: new Date(),
        },
      ],
    });

    const saved = await offer.save();
    return saved.populate([
      { path: 'product', select: 'title price images status' },
      { path: 'buyer', select: 'name location avatarUrl' },
      { path: 'seller', select: 'name location avatarUrl' },
    ]);
  }

  async findSent(buyerId: string) {
    return this.offerModel
      .find({ buyer: new Types.ObjectId(buyerId) })
      .populate('product', 'title price images status location')
      .populate('seller', 'name location ratingAverage')
      .sort({ updatedAt: -1 })
      .exec();
  }

  async findReceived(sellerId: string) {
    return this.offerModel
      .find({ seller: new Types.ObjectId(sellerId) })
      .populate('product', 'title price images status location')
      .populate('buyer', 'name location ratingAverage')
      .sort({ updatedAt: -1 })
      .exec();
  }

  async respond(offerId: string, userId: string, dto: RespondOfferDto) {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException('Offer not found');
    }

    const isBuyer = offer.buyer.toString() === userId;
    const isSeller = offer.seller.toString() === userId;

    if (!isBuyer && !isSeller) {
      throw new ForbiddenException('You are not part of this offer');
    }

    if (
      offer.status === OfferStatus.ACCEPTED ||
      offer.status === OfferStatus.REJECTED ||
      offer.status === OfferStatus.WITHDRAWN
    ) {
      throw new BadRequestException(`Offer is already ${offer.status}`);
    }

    const actor: 'buyer' | 'seller' = isBuyer ? 'buyer' : 'seller';

    if (dto.action === OfferResponseAction.WITHDRAW) {
      if (!isBuyer) {
        throw new ForbiddenException('Only the buyer can withdraw an offer');
      }
      offer.status = OfferStatus.WITHDRAWN;
      offer.lastActionBy = 'buyer';
      offer.history.push({
        actor: 'buyer',
        action: 'withdrawn',
        amount: offer.counterPrice ?? offer.offeredPrice,
        note: dto.note,
        createdAt: new Date(),
      });
    } else if (dto.action === OfferResponseAction.COUNTER) {
      if (!dto.counterPrice) {
        throw new BadRequestException('Counter price is required');
      }
      if (offer.lastActionBy === actor) {
        throw new BadRequestException('Waiting for the other party to respond');
      }
      offer.counterPrice = dto.counterPrice;
      offer.status = OfferStatus.COUNTERED;
      offer.lastActionBy = actor;
      offer.history.push({
        actor,
        action: 'countered',
        amount: dto.counterPrice,
        note: dto.note,
        createdAt: new Date(),
      });
    } else if (dto.action === OfferResponseAction.ACCEPT) {
      if (offer.lastActionBy === actor) {
        throw new BadRequestException('You cannot accept your own latest proposal');
      }
      const finalAmount = offer.counterPrice ?? offer.offeredPrice;
      offer.status = OfferStatus.ACCEPTED;
      offer.lastActionBy = actor;
      offer.history.push({
        actor,
        action: 'accepted',
        amount: finalAmount,
        note: dto.note,
        createdAt: new Date(),
      });
      await this.productsService.markAsSold(offer.product.toString());
    } else if (dto.action === OfferResponseAction.REJECT) {
      if (offer.lastActionBy === actor) {
        throw new BadRequestException('Waiting for the other party to respond');
      }
      offer.status = OfferStatus.REJECTED;
      offer.lastActionBy = actor;
      offer.history.push({
        actor,
        action: 'rejected',
        amount: offer.counterPrice ?? offer.offeredPrice,
        note: dto.note,
        createdAt: new Date(),
      });
    }

    await offer.save();
    return offer.populate([
      { path: 'product', select: 'title price images status' },
      { path: 'buyer', select: 'name location' },
      { path: 'seller', select: 'name location' },
    ]);
  }

  async hasAcceptedOffer(buyerId: string, productId: string): Promise<boolean> {
    const found = await this.offerModel
      .findOne({
        buyer: new Types.ObjectId(buyerId),
        product: new Types.ObjectId(productId),
        status: OfferStatus.ACCEPTED,
      })
      .exec();
    return Boolean(found);
  }
}
