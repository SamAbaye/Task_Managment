import { Controller, Get, NotFoundException, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { UsersService } from './users.service.js';
interface AuthenticatedRequest extends Request { user: { userId: number }; }
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get('me') getMe(@Req() request: AuthenticatedRequest) {
    const user = this.users.findById(request.user.userId);
    if (!user) throw new NotFoundException('User not found');
    return this.users.toPublicUser(user);
  }
}
