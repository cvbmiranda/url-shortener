export type DeviceType = 'desktop' | 'mobile' | 'tablet' | 'bot' | 'unknown';

export function detectDeviceType(userAgent?: string | null): DeviceType {
  if (!userAgent) {
    return 'unknown';
  }

  const ua = userAgent.toLowerCase();

  if (/bot|crawl|spider|slurp|curl|wget|postman|insomnia/.test(ua)) {
    return 'bot';
  }

  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(ua)) {
    return 'tablet';
  }

  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/.test(ua)) {
    return 'mobile';
  }

  return 'desktop';
}