import { detectDeviceType } from '../../lib/user-agent';
import { UrlRepository } from '../urls/url.repository';
import { AnalyticsRepository, AnalyticsSummary } from './analytics.repository';
import { AnalyticsQuery } from './analytics.schema';

export interface ClickContext {
  urlId: string;
  referrer?: string;
  userAgent?: string;
}

export interface UrlAnalyticsResult extends AnalyticsSummary {
  shortCode: string;
  originalUrl: string;
  period: {
    from: Date | null;
    to: Date | null;
  };
}

export class AnalyticsService {
  constructor(
    private readonly analyticsRepository: AnalyticsRepository,
    private readonly urlRepository: UrlRepository
  ) {}

  async trackClick(context: ClickContext): Promise<void> {
    const deviceType = detectDeviceType(context.userAgent);

    await this.analyticsRepository.recordClick({
      urlId: context.urlId,
      referrer: context.referrer ?? null,
      userAgent: context.userAgent ?? null,
      deviceType,
    });
  }

  async getUrlAnalytics(
    code: string,
    query: AnalyticsQuery
  ): Promise<UrlAnalyticsResult | null> {
    const url = await this.urlRepository.findByCode(code);

    if (!url) {
      return null;
    }

    const summary = await this.analyticsRepository.getSummary({
      urlId: url.id,
      from: query.from,
      to: query.to,
    });

    return {
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      period: {
        from: query.from ?? null,
        to: query.to ?? null,
      },
      ...summary,
    };
  }
}