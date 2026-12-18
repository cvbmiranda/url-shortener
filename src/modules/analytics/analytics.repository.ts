import { prisma } from '../../lib/prisma';

export interface RecordClickInput {
  urlId: string;
  referrer: string | null;
  userAgent: string | null;
  deviceType: string;
}

export interface AnalyticsFilter {
  urlId: string;
  from?: Date;
  to?: Date;
}

export interface GroupCount {
  key: string;
  count: number;
}

export interface AnalyticsSummary {
  totalClicks: number;
  byReferrer: GroupCount[];
  byDevice: GroupCount[];
}

export interface AnalyticsRepository {
  recordClick(data: RecordClickInput): Promise<void>;
  getSummary(filter: AnalyticsFilter): Promise<AnalyticsSummary>;
}

export class PrismaAnalyticsRepository implements AnalyticsRepository {
  async recordClick(data: RecordClickInput): Promise<void> {
    await prisma.click.create({
      data: {
        urlId: data.urlId,
        referrer: data.referrer,
        userAgent: data.userAgent,
        deviceType: data.deviceType,
      },
    });
  }

  async getSummary(filter: AnalyticsFilter): Promise<AnalyticsSummary> {
    const clickedAtFilter =
      filter.from || filter.to
        ? {
            ...(filter.from ? { gte: filter.from } : {}),
            ...(filter.to ? { lte: filter.to } : {}),
          }
        : undefined;

    const where = {
      urlId: filter.urlId,
      ...(clickedAtFilter ? { clickedAt: clickedAtFilter } : {}),
    };

    // Executa as 3 agregacoes em paralelo no banco
    const [totalClicks, referrerGroups, deviceGroups] = await Promise.all([
      prisma.click.count({ where }),
      prisma.click.groupBy({
        by: ['referrer'],
        where,
        _count: { _all: true },
        orderBy: { _count: { referrer: 'desc' } },
        take: 10,
      }),
      prisma.click.groupBy({
        by: ['deviceType'],
        where,
        _count: { _all: true },
        orderBy: { _count: { deviceType: 'desc' } },
      }),
    ]);

    return {
      totalClicks,
      byReferrer: referrerGroups.map((item) => ({
        key: item.referrer ?? 'direct',
        count: item._count._all,
      })),
      byDevice: deviceGroups.map((item) => ({
        key: item.deviceType ?? 'unknown',
        count: item._count._all,
      })),
    };
  }
}