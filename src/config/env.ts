import { z } from 'zod';

// Define e valida as variaveis de ambiente com valores padrao para dev
const envSchema = z.object({
  PORT: z.coerce.number().default(3333),
  BASE_URL: z.string().url().default('http://localhost:3333'),
});

export const env = envSchema.parse(process.env);