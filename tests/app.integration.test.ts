import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app';

describe('API integration', () => {
  const app = buildApp();

  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('responde 200 no endpoint /health', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
  });

  it('executa o fluxo completo de criar, redirecionar, consultar analytics e deletar', async () => {
    // 1. Cria URL
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/urls',
      payload: { originalUrl: 'https://github.com/cvbmiranda' },
    });

    expect(createRes.statusCode).toBe(201);
    const { shortCode } = createRes.json();

    // 2. Redireciona e dispara clique
    const redirectRes = await app.inject({
      method: 'GET',
      url: `/${shortCode}`,
      headers: {
        referer: 'https://linkedin.com',
        'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile',
      },
    });

    expect(redirectRes.statusCode).toBe(302);
    expect(redirectRes.headers.location).toBe('https://github.com/cvbmiranda');

    // Aguarda gravacao assincrona do clique em background
    await new Promise((resolve) => setTimeout(resolve, 150));

    // 3. Consulta analytics
    const analyticsRes = await app.inject({
      method: 'GET',
      url: `/api/urls/${shortCode}/analytics`,
    });

    expect(analyticsRes.statusCode).toBe(200);
    const analytics = analyticsRes.json();
    expect(analytics.totalClicks).toBe(1);
    expect(analytics.byDevice[0].key).toBe('mobile');
    expect(analytics.byReferrer[0].key).toBe('https://linkedin.com');

    // 4. Limpa o registo criado
    const deleteRes = await app.inject({
      method: 'DELETE',
      url: `/api/urls/${shortCode}`,
    });

    expect(deleteRes.statusCode).toBe(204);
  });

  it('retorna 400 ao enviar uma URL invalida', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/urls',
      payload: { originalUrl: 'nao-e-uma-url' },
    });

    expect(response.statusCode).toBe(400);
  });
});