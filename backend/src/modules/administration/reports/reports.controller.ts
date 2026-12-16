import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ReportsService } from './reports.service.js';
import { CreateReportDto } from './dto/create-report.dto.js';
import { UpdateReportDto } from './dto/update-report.dto.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe.js';

@UseGuards(JwtAuthGuard)
@Controller()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('reports')
  async create(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateReportDto,
  ) {
    const report = await this.reportsService.create(userId, dto);
    return {
      success: true,
      message: 'Report submitted. Our moderation team will review it.',
      data: report,
    };
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Get('admin/reports')
  async findAll(@Query('status') status?: string) {
    const reports = await this.reportsService.findAll(status);
    return { success: true, data: reports };
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Patch('admin/reports/:id')
  async updateStatus(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser('userId') adminId: string,
    @Body() dto: UpdateReportDto,
  ) {
    const updated = await this.reportsService.updateStatus(id, adminId, dto);
    return {
      success: true,
      message: 'Report updated successfully',
      data: updated,
    };
  }
}
