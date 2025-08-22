import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1).max(255),
  code: z.string().min(1).max(100),
  barcode: z.string().optional().nullable()
});

export const updateProductSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  code: z.string().min(1).max(100).optional(),
  barcode: z.string().optional().nullable()
});

export const productQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(50),
  search: z.string().optional(),
  includeDeleted: z.coerce.boolean().default(false)
});

export type CreateProductDto = z.infer<typeof createProductSchema>;
export type UpdateProductDto = z.infer<typeof updateProductSchema>;
export type ProductQueryDto = z.infer<typeof productQuerySchema>;