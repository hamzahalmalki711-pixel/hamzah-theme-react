import { describe, expect, it } from 'vitest';
import { categoryId, isQuoteProduct, linkUrl, quoteUrl, waUrl } from '../../app/lib/hz';

describe('hz helpers', () => {
  it('treats a price-0 service as sold on request', () => {
    expect(isQuoteProduct({ type: 'service', price: 0 })).toBe(true);
    expect(isQuoteProduct({ type: 'service', price: '0' })).toBe(true);
    expect(isQuoteProduct({ type: 'service', price: 150 })).toBe(false);
    expect(isQuoteProduct({ type: 'digital', price: 0 })).toBe(false);
    expect(isQuoteProduct(null)).toBe(false);
  });

  it('builds a WhatsApp quote link with the service name', () => {
    const url = quoteUrl({ whatsapp: '966535759400', quoteText: 'السلام عليكم، أبي تسعيرة لخدمة:' }, 'إصدار سجل تجاري');
    expect(url.startsWith('https://wa.me/966535759400?text=')).toBe(true);
    expect(decodeURIComponent(url.split('text=')[1])).toBe('السلام عليكم، أبي تسعيرة لخدمة: إصدار سجل تجاري');
    expect(waUrl('1', 'a b')).toBe('https://wa.me/1?text=a%20b');
  });

  it('reads a category id from the data or its URL', () => {
    expect(categoryId({ id: 42 })).toBe(42);
    expect(categoryId({ url: 'https://salla.sa/hamzah1/قوى-والعمل/c1154754467' })).toBe(1154754467);
    expect(categoryId({ url: 'https://salla.sa/x/c99?page=2' })).toBe(99);
    expect(categoryId({})).toBeNull();
  });

  it('reads a link from a string or a dropdown value', () => {
    expect(linkUrl('https://a.b')).toBe('https://a.b');
    expect(linkUrl([{ value: '/x' }])).toBe('/x');
    expect(linkUrl([])).toBeNull();
    expect(linkUrl(null)).toBeNull();
  });
});
