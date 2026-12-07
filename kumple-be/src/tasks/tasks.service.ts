import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto.js';

export interface Task {
  id: number;
  userId: number;
  title: string;
  description: string;
  priority: string;
  createdAt: string;
}

@Injectable()
export class TasksService {
  private tasks: Task[] = [];
  private nextId = 1;

  create(userId: number, dto: CreateTaskDto) {
    const task: Task = {
      id: this.nextId++,
      userId,
      title: dto.title,
      description: dto.description ?? '',
      priority: dto.priority,
      createdAt: new Date().toISOString(),
    };
    this.tasks.push(task);
    return task;
  }

  findAll(userId: number) {
    return this.tasks.filter((t) => t.userId === userId);
  }
}
