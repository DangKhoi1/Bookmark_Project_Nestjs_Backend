import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CreateBookmarkDto, EditBookmarkDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';

interface GetBookmarksParams {
  search?: string;
  categoryId?: number;
  tagId?: number;
  isFavorite?: boolean;
  sortBy?: 'newest' | 'oldest' | 'title' | 'position';
  page?: number;
  limit?: number;
}

@Injectable()
export class BookmarkService {
  constructor(private readonly prisma: PrismaService) {}

  async getBookmarks(userId: number, params: GetBookmarksParams = {}) {
    const {
      search,
      categoryId,
      tagId,
      isFavorite,
      sortBy = 'newest',
      page = 1,
      limit = 20,
    } = params;

    // Build where clause
    const where: any = { userId };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { link: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId !== undefined) {
      where.categoryId = categoryId;
    }

    if (tagId !== undefined) {
      where.tags = {
        some: { tagId },
      };
    }

    if (isFavorite !== undefined) {
      where.isFavorite = isFavorite;
    }

    // Build orderBy
    let orderBy: any;
    switch (sortBy) {
      case 'oldest':
        orderBy = { createdAt: 'asc' };
        break;
      case 'title':
        orderBy = { title: 'asc' };
        break;
      case 'position':
        orderBy = { position: 'asc' };
        break;
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' };
    }

    // Get total count for pagination
    const total = await this.prisma.bookmark.count({ where });

    // Get bookmarks with pagination
    const bookmarks = await this.prisma.bookmark.findMany({
      where,
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    });

    // Transform tags to flat array
    const transformedBookmarks = bookmarks.map((b) => ({
      ...b,
      tags: b.tags.map((t) => t.tag),
    }));

    return {
      data: transformedBookmarks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getBookmarkById(userId: number, bookmarkId: number) {
    const bookmark = await this.prisma.bookmark.findFirst({
      where: {
        id: bookmarkId,
        userId,
      },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!bookmark) {
      throw new NotFoundException('Bookmark not found');
    }

    return {
      ...bookmark,
      tags: bookmark.tags.map((t) => t.tag),
    };
  }

  async createBookmark(userId: number, dto: CreateBookmarkDto) {
    const { tagNames, ...bookmarkData } = dto;

    // Create bookmark
    const bookmark = await this.prisma.bookmark.create({
      data: {
        userId,
        ...bookmarkData,
      },
    });

    // Handle tags if provided
    if (tagNames && tagNames.length > 0) {
      await this.syncBookmarkTags(userId, bookmark.id, tagNames);
    }

    return this.getBookmarkById(userId, bookmark.id);
  }

  async editBookmarkById(
    userId: number,
    bookmarkId: number,
    dto: EditBookmarkDto,
  ) {
    const existing = await this.prisma.bookmark.findUnique({
      where: { id: bookmarkId },
    });

    if (!existing || existing.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const { tagNames, ...bookmarkData } = dto;

    // Update bookmark
    await this.prisma.bookmark.update({
      where: { id: bookmarkId },
      data: bookmarkData,
    });

    // Handle tags if provided
    if (tagNames !== undefined) {
      await this.syncBookmarkTags(userId, bookmarkId, tagNames);
    }

    return this.getBookmarkById(userId, bookmarkId);
  }

  async deleteBookmarkById(userId: number, bookmarkId: number) {
    const existing = await this.prisma.bookmark.findUnique({
      where: { id: bookmarkId },
    });

    if (!existing || existing.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.bookmark.delete({
      where: { id: bookmarkId },
    });
  }

  async toggleFavorite(userId: number, bookmarkId: number) {
    const existing = await this.prisma.bookmark.findFirst({
      where: { id: bookmarkId, userId },
    });

    if (!existing) {
      throw new NotFoundException('Bookmark not found');
    }

    return this.prisma.bookmark.update({
      where: { id: bookmarkId },
      data: { isFavorite: !existing.isFavorite },
    });
  }

  async updatePositions(
    userId: number,
    positions: { id: number; position: number }[],
  ) {
    // Verify all bookmarks belong to user
    const bookmarkIds = positions.map((p) => p.id);
    const bookmarks = await this.prisma.bookmark.findMany({
      where: { id: { in: bookmarkIds }, userId },
    });

    if (bookmarks.length !== positions.length) {
      throw new ForbiddenException('Some bookmarks not found or access denied');
    }

    // Update positions in transaction
    await this.prisma.$transaction(
      positions.map((p) =>
        this.prisma.bookmark.update({
          where: { id: p.id },
          data: { position: p.position },
        }),
      ),
    );

    return { success: true };
  }

  private async syncBookmarkTags(
    userId: number,
    bookmarkId: number,
    tagNames: string[],
  ) {
    // Delete existing bookmark-tag relations
    await this.prisma.bookmarkTag.deleteMany({
      where: { bookmarkId },
    });

    if (tagNames.length === 0) return;

    // Create or find tags
    const tagPromises = tagNames.map(async (name) => {
      const existing = await this.prisma.tag.findFirst({
        where: { userId, name },
      });

      if (existing) return existing;

      return this.prisma.tag.create({
        data: { userId, name },
      });
    });

    const tags = await Promise.all(tagPromises);

    // Create bookmark-tag relations
    await this.prisma.bookmarkTag.createMany({
      data: tags.map((tag) => ({
        bookmarkId,
        tagId: tag.id,
      })),
    });
  }
}
