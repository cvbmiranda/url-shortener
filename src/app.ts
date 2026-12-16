import Fastify from 'fastify';
import {
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';
import { urlRoutes } from './modules/urls/url.routes';

export function buildApp() {
  const app = Fastify({ logger: true });

  // Conecta o Zod como validador e serializador oficial do Fastify
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Endpoint de saude para monitoramento e Docker
  app.get('/health', async () => {
    return { status: 'ok' };
  });

  app.register(urlRoutes);

  return app;
}