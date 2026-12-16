import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ContactMessage,
  ContactMessageDocument,
} from './schemas/contact-message.schema.js';
import { CreateContactDto } from './dto/create-contact.dto.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe.js';

@Controller()
export class ContactController {
  constructor(
    @InjectModel(ContactMessage.name)
    private readonly contactModel: Model<ContactMessageDocument>,
  ) {}

  @Post('contact')
  async submit(@Body() dto: CreateContactDto) {
    const saved = await this.contactModel.create({
      name: dto.name.trim(),
      email: dto.email.toLowerCase().trim(),
      message: dto.message.trim(),
    });
    return {
      success: true,
      message: 'Your inquiry has been sent to our support team.',
      data: saved,
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/contacts')
  async findAll() {
    const items = await this.contactModel.find().sort({ createdAt: -1 }).exec();
    return { success: true, data: items };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch('admin/contacts/:id')
  async markReviewed(@Param('id', ParseObjectIdPipe) id: string) {
    const updated = await this.contactModel
      .findByIdAndUpdate(id, { $set: { status: 'reviewed' } }, { new: true })
      .exec();
    return { success: true, data: updated };
  }
}
