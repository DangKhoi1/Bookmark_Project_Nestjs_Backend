import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCategoryDto, EditCategoryDto } from './dto';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async getCategories(userId: number) {
    return this.prisma.category.findMany({
      where: { userId },
      include: {
        _count: {
          select: { bookmarks: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getCategoryById(userId: number, categoryId: number) {
    return this.prisma.category.findFirst({
      where: {
        id: categoryId,
        userId,
      },
      include: {
        _count: {
          select: { bookmarks: true },
        },
      },
    });
  }

  async createCategory(userId: number, dto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: {
        userId,
        ...dto,
      },
    });
  }

  async editCategoryById(
    userId: number,
    categoryId: number,
    dto: EditCategoryDto,
  ) {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category || category.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.category.update({
      where: { id: categoryId },
      data: dto,
    });
  }

  async deleteCategoryById(userId: number, categoryId: number) {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category || category.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.category.delete({
      where: { id: categoryId },
    });
  }
}
