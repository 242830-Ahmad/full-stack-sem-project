import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { AnalyticsService } from '../analytics/analytics.service.js';
import {
  UpdateProductModerationDto,
  UpdateUserModerationDto,
} from './dto/admin-moderation.dto.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly analyticsService: AnalyticsService,
  ) {}

  @Get('dashboard')
  async getDashboard() {
    const data = await this.analyticsService.getAdminDashboardStats();
    return { success: true, data };
  }

  @Get('analytics')
  async getAnalytics() {
    const data = await this.analyticsService.getPlatformAnalytics();
    return { success: true, data };
  }

  @Get('users')
  async listUsers(
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    const users = await this.adminService.listUsers(search, status);
    return { success: true, data: users };
  }

  @Patch('users/:id/status')
  async updateUser(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateUserModerationDto,
  ) {
    const user = await this.adminService.updateUser(id, dto);
    return {
      success: true,
      message: 'User updated successfully',
      data: user,
    };
  }

  @Get('products')
  async listProducts(
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const products = await this.adminService.listProducts(status, search);
    return { success: true, data: products };
  }

  @Patch('products/:id/status')
  async updateProductStatus(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateProductModerationDto,
  ) {
    const product = await this.adminService.updateProductStatus(id, dto);
    return {
      success: true,
      message: 'Listing moderation updated',
      data: product,
    };
  }
}
