import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Conversation,
  ConversationDocument,
} from './schemas/conversation.schema.js';
import { Message, MessageDocument } from './schemas/message.schema.js';
import { SendMessageDto } from './dto/send-message.dto.js';
import { ProductsService } from '../products/products.service.js';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Conversation.name)
    private readonly conversationModel: Model<ConversationDocument>,
    @InjectModel(Message.name)
    private readonly messageModel: Model<MessageDocument>,
    private readonly productsService: ProductsService,
  ) {}

  async getConversations(userId: string) {
    return this.conversationModel
      .find({ participants: new Types.ObjectId(userId) })
      .populate('product', 'title price images status')
      .populate('participants', 'name avatarUrl location')
      .sort({ lastMessageAt: -1 })
      .exec();
  }

  async getMessages(conversationId: string, userId: string) {
    const conversation = await this.conversationModel
      .findById(conversationId)
      .populate('product', 'title price images status seller')
      .populate('participants', 'name avatarUrl location')
      .exec();

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const isParticipant = conversation.participants.some(
      (p) => (p as unknown as { _id: Types.ObjectId })._id.toString() === userId,
    );
    if (!isParticipant) {
      throw new ForbiddenException('You do not have access to this conversation');
    }

    const messages = await this.messageModel
      .find({ conversation: conversation._id })
      .populate('sender', 'name avatarUrl')
      .sort({ createdAt: 1 })
      .exec();

    await this.messageModel
      .updateMany(
        {
          conversation: conversation._id,
          readBy: { $ne: new Types.ObjectId(userId) },
        },
        { $addToSet: { readBy: new Types.ObjectId(userId) } },
      )
      .exec();

    return { conversation, messages };
  }

  async sendMessage(senderId: string, dto: SendMessageDto) {
    let conversation: ConversationDocument | null = null;

    if (dto.conversationId) {
      conversation = await this.conversationModel
        .findById(dto.conversationId)
        .exec();
      if (!conversation) {
        throw new NotFoundException('Conversation not found');
      }
      const isParticipant = conversation.participants.some(
        (p) => p.toString() === senderId,
      );
      if (!isParticipant) {
        throw new ForbiddenException('You cannot send messages in this conversation');
      }
    } else {
      if (!dto.productId) {
        throw new BadRequestException(
          'Either conversationId or productId must be provided',
        );
      }

      const product = await this.productsService.findById(dto.productId);
      const sellerId =
        (product.seller as unknown as { _id: Types.ObjectId })._id?.toString() ??
        product.seller.toString();
      const targetRecipientId = dto.recipientId ?? sellerId;

      if (targetRecipientId === senderId) {
        throw new BadRequestException('You cannot message yourself');
      }

      const participantIds = [
        new Types.ObjectId(senderId),
        new Types.ObjectId(targetRecipientId),
      ];

      conversation = await this.conversationModel
        .findOne({
          product: product._id,
          participants: { $all: participantIds, $size: 2 },
        })
        .exec();

      if (!conversation) {
        conversation = await this.conversationModel.create({
          product: product._id,
          participants: participantIds,
          lastMessage: dto.content,
          lastMessageAt: new Date(),
        });
      }
    }

    const message = await this.messageModel.create({
      conversation: conversation._id,
      sender: new Types.ObjectId(senderId),
      content: dto.content.trim(),
      readBy: [new Types.ObjectId(senderId)],
    });

    conversation.lastMessage = dto.content.trim().slice(0, 120);
    conversation.lastMessageAt = new Date();
    await conversation.save();

    const populatedMessage = await message.populate('sender', 'name avatarUrl');
    return {
      conversationId: conversation._id,
      message: populatedMessage,
    };
  }
}
