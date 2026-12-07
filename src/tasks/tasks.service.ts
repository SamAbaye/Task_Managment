import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
export interface TaskRecord { id: number; title: string; description: string; completed: boolean; ownerId: number; createdAt: string; updatedAt: string; }
@Injectable()
export class TasksService {
  private readonly tasks = new Map<number, TaskRecord>(); private nextId = 1;
  create(dto: CreateTaskDto, userId: number): TaskRecord { const now = new Date().toISOString(); const task = { id: this.nextId++, title: dto.title.trim(), description: dto.description?.trim() ?? '', completed: false, ownerId: userId, createdAt: now, updatedAt: now }; this.tasks.set(task.id, task); return task; }
  findForUser(userId: number): TaskRecord[] { return [...this.tasks.values()].filter((task) => task.ownerId === userId); }
  findAll(): TaskRecord[] { return [...this.tasks.values()]; }
  findOne(taskId: number, userId: number, isStaff = false): TaskRecord { const task = this.tasks.get(taskId); if (!task || (!isStaff && task.ownerId !== userId)) throw new NotFoundException('Task not found'); return task; }
  update(taskId: number, userId: number, dto: UpdateTaskDto): TaskRecord { const task = this.findOne(taskId, userId); const updated = { ...task, ...(dto.title !== undefined ? { title: dto.title.trim() } : {}), ...(dto.description !== undefined ? { description: dto.description.trim() } : {}), ...(dto.completed !== undefined ? { completed: dto.completed } : {}), updatedAt: new Date().toISOString() }; this.tasks.set(taskId, updated); return updated; }
  remove(taskId: number, userId: number): void { this.findOne(taskId, userId); this.tasks.delete(taskId); }
}
