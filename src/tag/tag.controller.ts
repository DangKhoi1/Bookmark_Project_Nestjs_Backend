import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
  Body,
} from '@nestjs/common';
import { JwtGuard } from 'src/auth/guard';
import { TagService } from './tag.service';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { CreateTagDto } from './dto';

@UseGuards(JwtGuard)
@Controller('tag')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Get()
  getTags(@GetUser('id') userId: number) {
    return this.tagService.getTags(userId);
  }

  @Get(':id')
  getTagById(
    @GetUser('id') userId: number,
    @Param('id', ParseIntPipe) tagId: number,
  ) {
    return this.tagService.getTagById(userId, tagId);
  }

  @Post()
  createTag(@GetUser('id') userId: number, @Body() dto: CreateTagDto) {
    return this.tagService.createTag(userId, dto);
  }

  @Delete(':id')
  deleteTagById(
    @GetUser('id') userId: number,
    @Param('id', ParseIntPipe) tagId: number,
  ) {
    return this.tagService.deleteTagById(userId, tagId);
  }
}
