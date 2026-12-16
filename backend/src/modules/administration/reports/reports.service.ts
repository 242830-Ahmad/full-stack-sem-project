import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Report,
  ReportDocument,
  ReportStatus,
  ReportTargetType,
} from './schemas/report.schema.js';
import { CreateReportDto } from './dto/create-report.dto.js';
import { UpdateReportDto } from './dto/update-report.dto.js';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
  ) {}

  async create(reporterId: string, dto: CreateReportDto) {
    if (
      dto.targetType === ReportTargetType.PRODUCT &&
      !dto.reportedProductId
    ) {
      throw new BadRequestException('reportedProductId is required');
    }
    if (dto.targetType === ReportTargetType.USER && !dto.reportedUserId) {
      throw new BadRequestException('reportedUserId is required');
    }

    const report = await this.reportModel.create({
      reporter: new Types.ObjectId(reporterId),
      targetType: dto.targetType,
      reportedProduct: dto.reportedProductId
        ? new Types.ObjectId(dto.reportedProductId)
        : undefined,
      reportedUser: dto.reportedUserId
        ? new Types.ObjectId(dto.reportedUserId)
        : undefined,
      reason: dto.reason,
      description: dto.description.trim(),
      status: ReportStatus.OPEN,
    });

    return report;
  }

  async findAll(status?: string) {
    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    return this.reportModel
      .find(filter)
      .populate('reporter', 'name email')
      .populate('reportedProduct', 'title price status seller')
      .populate('reportedUser', 'name email status')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  async updateStatus(id: string, adminId: string, dto: UpdateReportDto) {
    const report = await this.reportModel
      .findByIdAndUpdate(
        id,
        {
          $set: {
            status: dto.status,
            adminNote: dto.adminNote ?? '',
            resolvedBy: new Types.ObjectId(adminId),
          },
        },
        { new: true, runValidators: true },
      )
      .populate('reporter', 'name email')
      .populate('reportedProduct', 'title price status')
      .populate('reportedUser', 'name email status')
      .exec();

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return report;
  }
}
