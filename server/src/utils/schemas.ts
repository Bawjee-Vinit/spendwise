import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  title: z.string().trim().min(1, 'Title is required').max(100),
  amount: z.coerce.number().positive('Amount must be greater than 0').max(1_000_000_000),
  category: z.string().trim().min(1, 'Category is required').max(40),
  date: z.coerce.date(),
  note: z.string().trim().max(300).optional().default(''),
});

export const budgetSchema = z.object({
  category: z.string().trim().min(1, 'Category is required').max(40),
  limit: z.coerce.number().positive('Limit must be greater than 0').max(1_000_000_000),
});

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(100).optional(),
  type: z.enum(['income', 'expense']).optional(),
  category: z.string().trim().max(40).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  sort: z.enum(['date_desc', 'date_asc', 'amount_desc', 'amount_asc']).default('date_desc'),
});

export const analyticsQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'month must be YYYY-MM').optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  type: z.enum(['income', 'expense']).optional(),
});
