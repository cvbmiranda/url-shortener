import { describe, expect, it } from 'vitest';
import { detectDeviceType } from '../src/lib/user-agent';

describe('detectDeviceType', () => {
  it('classifica acessos sem user-agent como unknown', () => {
    expect(detectDeviceType(undefined)).toBe('unknown');
    expect(detectDeviceType(null)).toBe('unknown');
  });

  it('classifica bots e clientes HTTP como bot', () => {
    expect(detectDeviceType('curl/8.5.0')).toBe('bot');
    expect(detectDeviceType('Googlebot/2.1')).toBe('bot');
  });

  it('classifica dispositivos mobile, tablet e desktop corretamente', () => {
    expect(
      detectDeviceType('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile')
    ).toBe('mobile');
    expect(
      detectDeviceType('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')
    ).toBe('tablet');
    expect(
      detectDeviceType('Mozilla/5.0 (X11; Linux x86_64) Chrome/120.0')
    ).toBe('desktop');
  });
});