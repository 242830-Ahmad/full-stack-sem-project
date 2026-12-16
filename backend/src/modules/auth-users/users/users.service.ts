import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole, UserStatus } from './schemas/user.schema.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    location?: string;
    phone?: string;
    role?: UserRole;
  }): Promise<UserDocument> {
    const created = new this.userModel({
      name: data.name,
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
      location: data.location ?? '',
      phone: data.phone ?? '',
      role: data.role ?? UserRole.USER,
      status: UserStatus.ACTIVE,
    });
    return created.save();
  }

  async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash')
      .exec();
  }

  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async getPublicProfile(id: string) {
    const user = await this.userModel
      .findById(id)
      .select('name location bio avatarUrl ratingAverage ratingCount createdAt status')
      .exec();
    if (!user) {
      throw new NotFoundException('Seller not found');
    }
    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<UserDocument> {
    const updated = await this.userModel
      .findByIdAndUpdate(userId, { $set: dto }, { new: true, runValidators: true })
      .exec();
    if (!updated) {
      throw new NotFoundException('User not found');
    }
    return updated;
  }

  async updateRatingStats(
    sellerId: string,
    ratingAverage: number,
    ratingCount: number,
  ): Promise<void> {
    await this.userModel
      .findByIdAndUpdate(sellerId, {
        $set: {
          ratingAverage: Number(ratingAverage.toFixed(2)),
          ratingCount,
        },
      })
      .exec();
  }
}
