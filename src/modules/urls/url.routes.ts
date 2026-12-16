import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { UrlController } from './url.controller';
import { InMemoryUrlRepository } from './url.repository';
import { createUrlBodySchema, urlParamsSchema } from './url.schema';
import { UrlService } from './url.service';

export async function urlRoutes(app: FastifyInstance) {
  const repository = new InMemoryUrlRepository();
  const service = new UrlService(repository);
  const controller = new UrlController(service);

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