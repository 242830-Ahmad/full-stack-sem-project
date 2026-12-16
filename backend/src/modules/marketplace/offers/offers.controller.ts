import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { OffersService } from './offers.service.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { RespondOfferDto } from './dto/respond-offer.dto.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe.js';

@UseGuards(JwtAuthGuard)
@Controller('offers')
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Post()
  async create(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateOfferDto,
  ) {
    const offer = await this.offersService.create(userId, dto);
    return {
      success: true,
      message: 'Offer sent successfully',
      data: offer,
    };
  }

  @Get('sent')
  async findSent(@CurrentUser('userId') userId: string) {
    const offers = await this.offersService.findSent(userId);
    return { success: true, data: offers };
  }

  @Get('received')
  async findReceived(@CurrentUser('userId') userId: string) {
    const offers = await this.offersService.findReceived(userId);
    return { success: true, data: offers };
  }

  @Patch(':id/respond')
  async respond(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: RespondOfferDto,
  ) {
    const offer = await this.offersService.respond(id, userId, dto);
    return {
      success: true,
      message: `Offer ${dto.action}ed successfully`,
      data: offer,
    };
  }
}
