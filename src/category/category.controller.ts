import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
  Body,
} from '@nestjs/common';
import { JwtGuard } from 'src/auth/guard';
import { CategoryService } from './category.service';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { CreateCategoryDto, EditCategoryDto } from './dto';

@UseGuards(JwtGuard)
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  getCategories(@GetUser('id') userId: number) {
    return this.categoryService.getCategories(userId);
  }

  @Get(':id')
  getCategoryById(
    @GetUser('id') userId: number,
    @Param('id', ParseIntPipe) categoryId: number,
  ) {
    return this.categoryService.getCategoryById(userId, categoryId);
  }

  @Post()
  createCategory(
    @GetUser('id') userId: number,
    @Body() dto: CreateCategoryDto,
  ) {
    return this.categoryService.createCategory(userId, dto);
  }

  @Patch(':id')
  editCategoryById(
    @GetUser('id') userId: number,
    @Param('id', ParseIntPipe) categoryId: number,
    @Body() dto: EditCategoryDto,
  ) {
    return this.categoryService.editCategoryById(userId, categoryId, dto);
  }

  @Delete(':id')
  deleteCategoryById(
    @GetUser('id') userId: number,
    @Param('id', ParseIntPipe) categoryId: number,
  ) {
    return this.categoryService.deleteCategoryById(userId, categoryId);
  }
}
