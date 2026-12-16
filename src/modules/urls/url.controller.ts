import { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../../config/env';
import { CreateUrlInput } from './url.schema';
import { UrlService } from './url.service';

export class UrlController {
  constructor(private readonly service: UrlService) {}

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

  redirect = async (
    request: FastifyRequest<{ Params: { code: string } }>,
    reply: FastifyReply
  ) => {
    const record = await this.service.resolveShortUrl(request.params.code);

    if (!record) {
      return reply.status(404).send({ message: 'URL nao encontrada ou expirada' });
    }

    // 302 evita cache permanente no navegador, garantindo contagem futura de cliques
    return reply.redirect(record.originalUrl, 302);
  };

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