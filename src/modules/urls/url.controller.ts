import { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../../config/env';
import { AnalyticsService } from '../analytics/analytics.service';
import { CreateUrlInput } from './url.schema';
import { UrlService } from './url.service';

export class UrlController {
  constructor(
    private readonly service: UrlService,
    private readonly analyticsService?: AnalyticsService
  ) {}

  // Cria uma nova URL encurtada e retorna os metadados + link completo
  create = async (
    request: FastifyRequest<{ Body: CreateUrlInput }>,
    reply: FastifyReply
  ) => {
    const record = await this.service.createShortUrl(request.body);

    return reply.status(201).send({
      id: record.id,
      shortCode: record.shortCode,
      shortUrl: `${env.BASE_URL}/${record.shortCode}`,
      originalUrl: record.originalUrl,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
    });
  };

  // Resolve o codigo curto, registra o clique em background e redireciona com 302
  redirect = async (
    request: FastifyRequest<{ Params: { code: string } }>,
    reply: FastifyReply
  ) => {
    const record = await this.service.resolveShortUrl(request.params.code);

    if (!record) {
      return reply.status(404).send({ message: 'URL nao encontrada ou expirada' });
    }

    if (this.analyticsService) {
      const referrer = request.headers.referer;
      const userAgent = request.headers['user-agent'];

      // Dispara sem await para nao adicionar latencia ao redirecionamento
      void this.analyticsService
        .trackClick({
          urlId: record.id,
          referrer: typeof referrer === 'string' ? referrer : undefined,
          userAgent: typeof userAgent === 'string' ? userAgent : undefined,
        })
        .catch((err) => {
          request.log.error({ err }, 'Falha ao registrar clique no analytics');
        });
    }

    // 302 evita cache permanente no navegador, garantindo contagem de cliques futuros
    return reply.redirect(record.originalUrl, 302);
  };

  // Retorna os metadados de uma URL especifica sem contar como clique
  getMetadata = async (
    request: FastifyRequest<{ Params: { code: string } }>,
    reply: FastifyReply
  ) => {
    const record = await this.service.getMetadata(request.params.code);

    if (!record) {
      return reply.status(404).send({ message: 'URL nao encontrada' });
    }

    return reply.send(record);
  };

  // Remove a URL pelo codigo curto
  delete = async (
    request: FastifyRequest<{ Params: { code: string } }>,
    reply: FastifyReply
  ) => {
    const deleted = await this.service.deleteShortUrl(request.params.code);

    if (!deleted) {
      return reply.status(404).send({ message: 'URL nao encontrada' });
    }

    return reply.status(204).send();
  };
}