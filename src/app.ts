import Fastify from 'fastify';
import {
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';
import { analyticsRoutes } from './modules/analytics/analytics.routes';
import { urlRoutes } from './modules/urls/url.routes';

export function buildApp() {
  const app = Fastify({ logger: true });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/', async () => {
    return { name: 'url-shortener-api', status: 'ok' };
  });

  app.get('/health', async () => {
    return { status: 'ok' };
  });

  app.register(analyticsRoutes);
  app.register(urlRoutes);

  return app;
}