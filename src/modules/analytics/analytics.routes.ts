import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { PrismaUrlRepository } from '../urls/url.repository';
import { AnalyticsController } from './analytics.controller';
import { PrismaAnalyticsRepository } from './analytics.repository';
import { analyticsParamsSchema, analyticsQuerySchema } from './analytics.schema';
import { AnalyticsService } from './analytics.service';

export async function analyticsRoutes(app: FastifyInstance) {
  const analyticsRepository = new PrismaAnalyticsRepository();
  const urlRepository = new PrismaUrlRepository();
  const service = new AnalyticsService(analyticsRepository, urlRepository);
  const controller = new AnalyticsController(service);

  const typedApp = app.withTypeProvider<ZodTypeProvider>();

  typedApp.get(
    '/api/urls/:code/analytics',
    {
      schema: {
        tags: ['Analytics'],
        summary: 'Retorna metricas de cliques de uma URL com filtro opcional por periodo',
        params: analyticsParamsSchema,
        querystring: analyticsQuerySchema,
      },
    },
    controller.getByCode
  );
}