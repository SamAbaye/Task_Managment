import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { Roles } from '../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { TasksService } from './tasks.service.js';
interface AuthenticatedRequest extends Request { user: { userId: number; role: 'user' | 'staff' }; }
@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasks: TasksService) {}
  @Post() create(@Body() dto: CreateTaskDto, @Req() request: AuthenticatedRequest) { return this.tasks.create(dto, request.user.userId); }
  @Get('mine') findMine(@Req() request: AuthenticatedRequest) { return this.tasks.findForUser(request.user.userId); }
  @Get('all') @UseGuards(RolesGuard) @Roles('staff') findAll() { return this.tasks.findAll(); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number, @Req() request: AuthenticatedRequest) { return this.tasks.findOne(id, request.user.userId, request.user.role === 'staff'); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaskDto, @Req() request: AuthenticatedRequest) { return this.tasks.update(id, request.user.userId, dto); }
  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT) remove(@Param('id', ParseIntPipe) id: number, @Req() request: AuthenticatedRequest) { this.tasks.remove(id, request.user.userId); }
}
