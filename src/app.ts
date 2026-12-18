import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import Fastify from 'fastify';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';
import { analyticsRoutes } from './modules/analytics/analytics.routes';
import { urlRoutes } from './modules/urls/url.routes';

export function buildApp() {
  const app = Fastify({ logger: true });

  // Conecta o Zod como validador e serializador oficial do Fastify
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Gera a especificacao OpenAPI convertendo automaticamente os schemas Zod
  app.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'URL Shortener + Analytics API',
        description: 'API REST para encurtamento de URLs e acompanhamento de metricas de cliques.',
        version: '1.0.0',
      },
      tags: [
        { name: 'URLs', description: 'Criacao, consulta, redirecionamento e remocao de links curtos' },
        { name: 'Analytics', description: 'Metricas de cliques por origem, dispositivo e periodo' },
        { name: 'Health', description: 'Verificacao de status da aplicacao' },
      ],
    },
    transform: jsonSchemaTransform,
  });

  // Expoe a interface interativa do Swagger em /docs
  app.register(fastifySwaggerUi, {
    routePrefix: '/docs',
  });

  app.get('/', { schema: { hide: true } }, async () => {
    return { name: 'url-shortener-api', status: 'ok' };
  });

  app.get(
    '/health',
    {
      schema: {
        tags: ['Health'],
        summary: 'Verifica se a API esta online',
      },
    },
    async () => {
      return { status: 'ok' };
    }
  );

  // Rotas registradas depois do Swagger para aparecerem na documentacao
  app.register(analyticsRoutes);
  app.register(urlRoutes);

  return app;
}