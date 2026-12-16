import { generateShortCode } from '../../lib/code-generator';
import { UrlRecord, UrlRepository } from './url.repository';
import { CreateUrlInput } from './url.schema';

const MAX_COLLISION_RETRIES = 5;

export class UrlService {
  constructor(private readonly repository: UrlRepository) {}

  async createShortUrl(input: CreateUrlInput): Promise<UrlRecord> {
    // Tenta gerar um codigo unico; se houver colisao, tenta novamente
    for (let attempt = 0; attempt < MAX_COLLISION_RETRIES; attempt++) {
      const shortCode = generateShortCode();
      const existing = await this.repository.findByCode(shortCode);

      if (!existing) {
        return this.repository.create({
          shortCode,
          originalUrl: input.originalUrl,
          expiresAt: input.expiresAt ?? null,
        });
      }
    }

    throw new Error('Nao foi possivel gerar um codigo unico apos multiplas tentativas');
  }

  async resolveShortUrl(code: string): Promise<UrlRecord | null> {
    const record = await this.repository.findByCode(code);

    if (!record) {
      return null;
    }

    // Verifica se a URL expirou
    if (record.expiresAt && record.expiresAt < new Date()) {
      return null;
    }

    return record;
  }

  async getMetadata(code: string): Promise<UrlRecord | null> {
    return this.repository.findByCode(code);
  }

  async deleteShortUrl(code: string): Promise<boolean> {
    return this.repository.deleteByCode(code);
  }
}