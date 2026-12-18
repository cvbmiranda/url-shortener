import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { PrismaAnalyticsRepository } from '../analytics/analytics.repository';
import { AnalyticsService } from '../analytics/analytics.service';
import { UrlController } from './url.controller';
import { PrismaUrlRepository } from './url.repository';
import { createUrlBodySchema, urlParamsSchema } from './url.schema';
import { UrlService } from './url.service';

export async function urlRoutes(app: FastifyInstance) {
  const repository = new PrismaUrlRepository();
  const analyticsRepository = new PrismaAnalyticsRepository();
  const service = new UrlService(repository);
  const analyticsService = new AnalyticsService(analyticsRepository, repository);
  const controller = new UrlController(service, analyticsService);

  const typedApp = app.withTypeProvider<ZodTypeProvider>();

  typedApp.post(
    '/api/urls',
    { schema: { body: createUrlBodySchema } },
    controller.create
  );

  typedApp.get(
    '/api/urls/:code',
    { schema: { params: urlParamsSchema } },
    controller.getMetadata
  );

  typedApp.delete(
    '/api/urls/:code',
    { schema: { params: urlParamsSchema } },
    controller.delete
  );

  typedApp.get(
    '/:code',
    { schema: { params: urlParamsSchema } },
    controller.redirect
  );
}