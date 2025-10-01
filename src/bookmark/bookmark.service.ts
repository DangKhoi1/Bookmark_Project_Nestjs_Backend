import { Injectable } from '@nestjs/common';
import { CreateBookmarkDto, EditBookmarkDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class BookmarkService {
  constructor(private readonly prisma: PrismaService) {}
  async getBookmarks(userId: number) {
    const bookmarks = await this.prisma.bookmark.findMany({
      where: {
        userId,
      },
    });
    return bookmarks;
  }
  async getBookmarkById(userId: number, bookmarkId: number) {
    const bookmarkid = await this.prisma.bookmark.findUnique({
      where: {
        id: bookmarkId,
        userId,
      },
    });
    return bookmarkid;
  }
  async createBookmark(userId: number, dto: CreateBookmarkDto) {
    const bookmark = await this.prisma.bookmark.create({
      data: {
        userId,
        ...dto,
      },
    });
    return bookmark;
  }
  async editBookmarkById(
    userId: number,
    bookmarkId: number,
    dto: EditBookmarkDto,
  ) {
    const editbookmark = await this.prisma.bookmark.update({
      where: {
        id: bookmarkId,
        userId,
      },
      data: dto,
    });
    return editbookmark;
  }
  async deleteBookmarkById(userId: number, bookmarkId: number) {
    const deletedBookmark = await this.prisma.bookmark.delete({
      where: {
        id: bookmarkId,
        userId,
      },
    });
    return deletedBookmark;
  }
}
