import { FastifyReply, FastifyRequest } from 'fastify';
import { AnalyticsQuery } from './analytics.schema';
import { AnalyticsService } from './analytics.service';

export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}

  getByCode = async (
    request: FastifyRequest<{
      Params: { code: string };
      Querystring: AnalyticsQuery;
    }>,
    reply: FastifyReply
  ) => {
    const analytics = await this.service.getUrlAnalytics(
      request.params.code,
      request.query
    );

    if (!analytics) {
      return reply.status(404).send({ message: 'URL nao encontrada' });
    }

    return reply.send(analytics);
  };
}