import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { OptionalJwtAuthGuard } from '../../../common/guards/optional-jwt-auth.guard.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../../../common/decorators/current-user.decorator.js';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe.js';

const uploadDir = join(process.cwd(), 'uploads');
if (!existsSync(uploadDir)) {
  mkdirSync(uploadDir, { recursive: true });
}

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('upload')
  @UseInterceptors(
    FilesInterceptor('images', 5, {
      storage: diskStorage({
        destination: uploadDir,
        filename: (_req, file, cb) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `product-${uniqueSuffix}${extname(file.originalname).toLowerCase()}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!/^image\/(jpeg|jpg|png|webp)$/.test(file.mimetype)) {
          return cb(
            new BadRequestException('Only JPG, PNG, and WebP images are allowed'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  uploadImages(@UploadedFiles() files: Array<Express.Multer.File>) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Please select at least one image');
    }
    const urls = files.map((file) => `/uploads/${file.filename}`);
    return { success: true, data: urls };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateProductDto,
  ) {
    const product = await this.productsService.create(
      user.userId,
      dto,
      user.role === 'admin',
    );
    return {
      success: true,
      message:
        user.role === 'admin'
          ? 'Listing published successfully'
          : 'Listing submitted for moderation review',
      data: product,
    };
  }

  @Get()
  async findAll(@Query() query: QueryProductsDto) {
    const result = await this.productsService.findAllPublic(query);
    return { success: true, data: result };
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  async findMine(
    @CurrentUser('userId') userId: string,
    @Query('status') status?: string,
  ) {
    const items = await this.productsService.findMyListings(userId, status);
    return { success: true, data: items };
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  async findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user?: AuthUser,
  ) {
    const product = await this.productsService.findById(
      id,
      user?.userId,
      true,
    );
    return { success: true, data: product };
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateProductDto,
  ) {
    const updated = await this.productsService.update(
      id,
      user.userId,
      user.role,
      dto,
    );
    return {
      success: true,
      message: 'Listing updated successfully',
      data: updated,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.productsService.remove(id, user.userId, user.role);
    return {
      success: true,
      message: 'Listing removed successfully',
      data: result,
    };
  }
}
