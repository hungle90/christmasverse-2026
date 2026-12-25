import { describe, expect, it } from 'vitest';
import {
  CARD_TEMPLATES,
  decodeCardFromQuery,
  encodeCardToQuery,
  getDefaultMessage,
  sanitizeText,
} from './codec';

describe('Greeting card codec & sanitizer', () => {
  it('provides at least 6 original card templates', () => {
    expect(CARD_TEMPLATES.length).toBeGreaterThanOrEqual(6);
  });

  it('round-trips Vietnamese UTF-8 greeting cards across devices via URL without localStorage', () => {
    const input = {
      recipient: 'Nguyễn Minh Anh',
      sender: 'Gia đình Christmasverse',
      message: getDefaultMessage('vi', 'Nguyễn Minh Anh'),
      language: 'vi' as const,
      template: 'newyear' as const,
      palette: 'crimson' as const,
      decorations: {
        snowfall: true,
        stars: true,
        border: false,
        bokeh: true,
      },
    };

    const encoded = encodeCardToQuery(input);
    const decoded = decodeCardFromQuery(encoded);

    expect(decoded).toEqual(input);
  });

  it('sanitizes angle brackets, control chars, and enforces max length', () => {
    const cleaned = sanitizeText('<script>alert(1)</script>\u0000Hello', 20);
    expect(cleaned).not.toContain('<');
    expect(cleaned).not.toContain('>');
    expect(cleaned.length).toBeLessThanOrEqual(20);
  });

  it('handles malformed query strings safely', () => {
    expect(decodeCardFromQuery('not-valid-base64!!!')).toBeNull();
    expect(decodeCardFromQuery(null)).toBeNull();
  });
});
