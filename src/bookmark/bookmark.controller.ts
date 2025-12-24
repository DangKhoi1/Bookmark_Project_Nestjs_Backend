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
  Query,
  ParseBoolPipe,
} from '@nestjs/common';
import { JwtGuard } from 'src/auth/guard';
import { BookmarkService } from './bookmark.service';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { CreateBookmarkDto, EditBookmarkDto } from './dto';

@UseGuards(JwtGuard)
@Controller('bookmark')
export class BookmarkController {
  constructor(private readonly bookmark: BookmarkService) {}

  @Get()
  getBookmarks(
    @GetUser('id') userId: number,
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('tagId') tagId?: string,
    @Query('isFavorite') isFavorite?: string,
    @Query('sortBy') sortBy?: 'newest' | 'oldest' | 'title' | 'position',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.bookmark.getBookmarks(userId, {
      search,
      categoryId: categoryId ? parseInt(categoryId) : undefined,
      tagId: tagId ? parseInt(tagId) : undefined,
      isFavorite: isFavorite ? isFavorite === 'true' : undefined,
      sortBy,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Get(':id')
  getBookmarkById(
    @GetUser('id') userId: number,
    @Param('id', ParseIntPipe) bookmarkId: number,
  ) {
    return this.bookmark.getBookmarkById(userId, bookmarkId);
  }

  @Post('create')
  createBookmark(
    @GetUser('id') userId: number,
    @Body() dto: CreateBookmarkDto,
  ) {
    return this.bookmark.createBookmark(userId, dto);
  }

  @Patch(':id')
  editBookmarkById(
    @GetUser('id') userId: number,
    @Param('id', ParseIntPipe) bookmarkId: number,
    @Body() dto: EditBookmarkDto,
  ) {
    return this.bookmark.editBookmarkById(userId, bookmarkId, dto);
  }

  @Patch(':id/favorite')
  toggleFavorite(
    @GetUser('id') userId: number,
    @Param('id', ParseIntPipe) bookmarkId: number,
  ) {
    return this.bookmark.toggleFavorite(userId, bookmarkId);
  }

  @Patch('positions')
  updatePositions(
    @GetUser('id') userId: number,
    @Body() positions: { id: number; position: number }[],
  ) {
    return this.bookmark.updatePositions(userId, positions);
  }

  @Delete(':id')
  deleteBookmarkById(
    @GetUser('id') userId: number,
    @Param('id', ParseIntPipe) bookmarkId: number,
  ) {
    return this.bookmark.deleteBookmarkById(userId, bookmarkId);
  }
}
