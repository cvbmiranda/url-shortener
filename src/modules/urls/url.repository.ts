export interface UrlRecord {
  id: string;
  shortCode: string;
  originalUrl: string;
  createdAt: Date;
  expiresAt: Date | null;
}

// Contrato que qualquer banco (memoria ou Postgres) precisa cumprir
export interface UrlRepository {
  create(data: Omit<UrlRecord, 'id' | 'createdAt'>): Promise<UrlRecord>;
  findByCode(shortCode: string): Promise<UrlRecord | null>;
  deleteByCode(shortCode: string): Promise<boolean>;
}

// Implementacao temporaria em memoria  
export class InMemoryUrlRepository implements UrlRepository {
  private items = new Map<string, UrlRecord>();

  async create(data: Omit<UrlRecord, 'id' | 'createdAt'>): Promise<UrlRecord> {
    const record: UrlRecord = {
      id: crypto.randomUUID(),
      shortCode: data.shortCode,
      originalUrl: data.originalUrl,
      createdAt: new Date(),
      expiresAt: data.expiresAt,
    };

    this.items.set(record.shortCode, record);
    return record;
  }

  async findByCode(shortCode: string): Promise<UrlRecord | null> {
    return this.items.get(shortCode) ?? null;
  }

  async deleteByCode(shortCode: string): Promise<boolean> {
    return this.items.delete(shortCode);
  }
}