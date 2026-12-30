import { z } from 'zod';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid hex color');

export const createBoardSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(80),
  description: z.string().trim().max(300).optional().default(''),
  color: hexColor.optional().default('#4f46e5'),
});

export const updateBoardSchema = z.object({
  title: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(300).optional(),
  color: hexColor.optional(),
  isArchived: z.boolean().optional(),
});

export const addMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid member email'),
  role: z.enum(['editor', 'viewer']).optional().default('editor'),
});
