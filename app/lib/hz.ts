/**
 * Hamzah theme helpers: WhatsApp links and the "price on request" rule.
 *
 * A product is sold "on request" when it is a service with no price: the card and
 * the product page then show "اطلب تسعيرة" (a WhatsApp message with the service
 * name) instead of add-to-cart, so nobody can check out a free service.
 */
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';

export const HZ_DEFAULT_WHATSAPP = '966535759400';
export const HZ_DEFAULT_QUOTE_TEXT = 'السلام عليكم، أبي تسعيرة لخدمة:';

export interface HzSettings {
  whatsapp: string;
  quoteText: string;
  quoteNote: string;
  floatWhatsapp: boolean;
}

function str(v: unknown, fallback: string): string {
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
}

export function useHzSettings(): HzSettings {
  // Outside a TwilightProvider (unit tests, isolated previews) fall back to the defaults.
  let settings: Record<string, unknown> = {};
  try {
    settings = (useTwilight().theme?.settings ?? {}) as Record<string, unknown>;
  } catch {
    settings = {};
  }
  const s = settings;
  return {
    whatsapp: str(s.hz_whatsapp, HZ_DEFAULT_WHATSAPP).replace(/\D/g, '') || HZ_DEFAULT_WHATSAPP,
    quoteText: str(s.hz_quote_text, HZ_DEFAULT_QUOTE_TEXT),
    quoteNote: str(
      s.hz_quote_note,
      'سعر هذي الخدمة يختلف حسب حالتك. اطلب تسعيرة ونرد عليك بالرسوم والمدة قبل ما توافق.'
    ),
    floatWhatsapp: s.hz_float_whatsapp !== false,
  };
}

export function waUrl(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function quoteUrl(settings: Pick<HzSettings, 'whatsapp' | 'quoteText'>, name: string) {
  return waUrl(settings.whatsapp, `${settings.quoteText} ${name}`.trim());
}

export function isQuoteProduct(product: { type?: unknown; price?: unknown } | null | undefined) {
  if (!product) return false;
  const price = Number(product.price ?? 0);
  return product.type === 'service' && !(price > 0);
}

/** Category id from the block data, or parsed from a Salla category URL (`.../c123`). */
export function categoryId(cat: { id?: unknown; url?: unknown }): number | null {
  const n = Number(cat.id);
  if (Number.isFinite(n) && n > 0) return n;
  const m = typeof cat.url === 'string' ? cat.url.match(/\/c(\d+)(?:[/?#]|$)/) : null;
  return m ? Number(m[1]) : null;
}

/** First value of a dropdown field that may arrive as a string or `[{ value }]`. */
export function linkUrl(raw: unknown): string | null {
  if (!raw) return null;
  if (typeof raw === 'string') return raw || null;
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (first && typeof first === 'object') {
    const o = first as Record<string, unknown>;
    const v = o.url ?? o.value;
    return typeof v === 'string' && v ? v : null;
  }
  return null;
}
