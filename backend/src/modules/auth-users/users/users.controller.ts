import { Controller, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getMyProfile(@CurrentUser('userId') userId: string) {
    const user = await this.usersService.findById(userId);
    return { success: true, data: user };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  async updateMyProfile(
    @CurrentUser('userId') userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    const user = await this.usersService.updateProfile(userId, dto);
    return {
      success: true,
      message: 'Profile updated successfully',
      data: user,
    };
  }

  @Get(':id')
  async getPublicProfile(@Param('id', ParseObjectIdPipe) id: string) {
    const seller = await this.usersService.getPublicProfile(id);
    return { success: true, data: seller };
  }
}
