import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTagDto } from './dto';

@Injectable()
export class TagService {
  constructor(private readonly prisma: PrismaService) {}

  async getTags(userId: number) {
    return this.prisma.tag.findMany({
      where: { userId },
      include: {
        _count: {
          select: { bookmarks: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getTagById(userId: number, tagId: number) {
    return this.prisma.tag.findFirst({
      where: {
        id: tagId,
        userId,
      },
      include: {
        _count: {
          select: { bookmarks: true },
        },
      },
    });
  }

  async createTag(userId: number, dto: CreateTagDto) {
    // Check if tag already exists
    const existing = await this.prisma.tag.findFirst({
      where: {
        userId,
        name: dto.name,
      },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.tag.create({
      data: {
        userId,
        ...dto,
      },
    });
  }

  async deleteTagById(userId: number, tagId: number) {
    const tag = await this.prisma.tag.findUnique({
      where: { id: tagId },
    });

    if (!tag || tag.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.tag.delete({
      where: { id: tagId },
    });
  }
}
