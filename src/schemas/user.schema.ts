import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    username: z.string().min(3),
    password: z.string().min(6),
    role: z.enum(['Viewer', 'Analyst', 'Admin']),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/),
  }),
  body: z.object({
    role: z.enum(['Viewer', 'Analyst', 'Admin']).optional(),
    status: z.enum(['active', 'inactive']).optional(),
    password: z.string().min(6).optional(),
  }).refine(data => Object.keys(data).length > 0, {
    message: "At least one field must be updated",
  }),
});
