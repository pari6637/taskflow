import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const labelSchema = z.object({
  name: z.string().trim().min(1).max(30),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid label color'),
});

const subtaskSchema = z.object({
  _id: z.string().optional(),
  title: z.string().trim().min(1).max(140),
  completed: z.boolean().optional().default(false),
});

const dueDateField = z
  .union([z.string().datetime({ offset: true }), z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.null()])
  .optional();

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, 'Task title must be at least 2 characters').max(140),
  description: z.string().trim().max(4000).optional().default(''),
  status: z.enum(TASK_STATUSES).optional().default('todo'),
  priority: z.enum(TASK_PRIORITIES).optional().default('medium'),
  assignee: z.string().nullable().optional(),
  dueDate: dueDateField,
  labels: z.array(labelSchema).max(6).optional().default([]),
  subtasks: z.array(subtaskSchema).max(20).optional().default([]),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(140).optional(),
  description: z.string().trim().max(4000).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  assignee: z.string().nullable().optional(),
  dueDate: dueDateField,
  labels: z.array(labelSchema).max(6).optional(),
  subtasks: z.array(subtaskSchema).max(20).optional(),
  isArchived: z.boolean().optional(),
});

export const moveTaskSchema = z.object({
  status: z.enum(TASK_STATUSES),
  order: z.number().int().min(0),
});

export const createCommentSchema = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(2000),
});
