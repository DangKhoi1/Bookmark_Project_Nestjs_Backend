import { Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { GetUser } from '../auth/decorator';
import type { User } from '@prisma/client';
@Controller('user')
export class UserController {
  @UseGuards(JwtGuard)
  @Get('getUser')
  getUser(@GetUser() user: User) {
    console.log(user);
    return user;
  }
  @Patch('updateUser')
  updateUser(@GetUser() user: User) {
    return user;
  }
}
