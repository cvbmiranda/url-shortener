import { z } from 'zod';

export const createUrlBodySchema = z.object({
  originalUrl: z.string().url('URL invalida'),
  // Aceita string ISO opcional e converte para Date
  expiresAt: z.coerce.date().optional(),
});

export const urlParamsSchema = z.object({
  code: z.string().min(1),
});

export type CreateUrlInput = z.infer<typeof createUrlBodySchema>;