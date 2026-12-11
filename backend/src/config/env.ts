import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .default('postgresql://postgres:postgres@localhost:5432/expensio?schema=public'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters.')
    .default('dev-expensio-jwt-secret-change-in-prod'),
  JWT_EXPIRES_IN: z.string().default('12h'),
  AWS_MODE: z.enum(['mock', 'live']).default('mock'),
  AWS_REGION: z.string().default('ap-southeast-1'),
  AWS_S3_BUCKET: z.string().default('expensio-invoices-private'),
});

export const env = envSchema.parse(process.env);
