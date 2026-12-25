import type { SupportedLanguage } from '../../sdk/types';

export type CardTemplateId =
  | 'classic'
  | 'golden'
  | 'village'
  | 'santa'
  | 'aurora'
  | 'newyear';

export type CardPaletteId = 'gold' | 'crimson' | 'emerald' | 'frost' | 'violet';

export interface CardDecorations {
  snowfall: boolean;
  stars: boolean;
  border: boolean;
  bokeh: boolean;
}

export interface GreetingCardData {
  recipient: string;
  sender: string;
  message: string;
  language: SupportedLanguage;
  template: CardTemplateId;
  palette: CardPaletteId;
  decorations: CardDecorations;
}

export const CARD_TEMPLATES: readonly {
  id: CardTemplateId;
  bgFrom: string;
  bgVia: string;
  bgTo: string;
  defaultAccent: string;
}[] = [
  { id: 'classic', bgFrom: '#450a0a', bgVia: '#7f1d1d', bgTo: '#0f2922', defaultAccent: '#fcd34d' },
  { id: 'golden', bgFrom: '#1c1507', bgVia: '#3d2c0a', bgTo: '#0f0c05', defaultAccent: '#fde047' },
  { id: 'village', bgFrom: '#061527', bgVia: '#13314f', bgTo: '#1f2937', defaultAccent: '#fbbf24' },
  { id: 'santa', bgFrom: '#090d26', bgVia: '#1e1b4b', bgTo: '#312e81', defaultAccent: '#fda4af' },
  { id: 'aurora', bgFrom: '#04141d', bgVia: '#064e3b', bgTo: '#1e1b4b', defaultAccent: '#34d399' },
  { id: 'newyear', bgFrom: '#090b1f', bgVia: '#172554', bgTo: '#3b0764', defaultAccent: '#fde047' },
] as const;

export const CARD_PALETTES: readonly { id: CardPaletteId; hex: string }[] = [
  { id: 'gold', hex: '#fcd34d' },
  { id: 'crimson', hex: '#fb7185' },
  { id: 'emerald', hex: '#34d399' },
  { id: 'frost', hex: '#67e8f9' },
  { id: 'violet', hex: '#c4b5fd' },
] as const;

const VALID_TEMPLATES = new Set<CardTemplateId>(CARD_TEMPLATES.map((t) => t.id));
const VALID_PALETTES = new Set<CardPaletteId>(CARD_PALETTES.map((p) => p.id));

export const MAX_NAME_LEN = 48;
export const MAX_MESSAGE_LEN = 420;

export function getDefaultMessage(language: SupportedLanguage, recipient: string): string {
  const safeName = sanitizeText(recipient, MAX_NAME_LEN) || (language === 'vi' ? 'bạn' : 'Friend');
  if (language === 'vi') {
    return `Giáng sinh an lành, ${safeName}!\n\nChúc bạn và gia đình một mùa Giáng sinh ấm áp, hạnh phúc và tràn đầy yêu thương.\n\nChúc năm mới 2027 mang đến thật nhiều sức khỏe, niềm vui, may mắn và thành công.`;
  }
  return `Merry Christmas, ${safeName}!\n\nMay your Christmas be filled with love, warmth, happiness and wonderful memories.\n\nWishing you and your loved ones a joyful, healthy and successful New Year 2027!`;
}

export function sanitizeText(input: string, maxLen: number): string {
  return input
    // Strip ASCII control characters except newline/tab
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    // Strip angle brackets to prevent any accidental HTML interpretation
    .replace(/[<>]/g, '')
    .slice(0, maxLen);
}

export function createDefaultCardData(language: SupportedLanguage = 'en'): GreetingCardData {
  const recipient = language === 'vi' ? 'Minh Anh' : 'Alex';
  return {
    recipient,
    sender: language === 'vi' ? 'Gia đình Christmasverse' : 'Christmasverse 2026',
    message: getDefaultMessage(language, recipient),
    language,
    template: 'aurora',
    palette: 'gold',
    decorations: {
      snowfall: true,
      stars: true,
      border: true,
      bokeh: true,
    },
  };
}

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url: string): string | null {
  try {
    const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const binary = atob(b64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeCardToQuery(data: GreetingCardData): string {
  const payload = {
    r: sanitizeText(data.recipient, MAX_NAME_LEN),
    s: sanitizeText(data.sender, MAX_NAME_LEN),
    m: sanitizeText(data.message, MAX_MESSAGE_LEN),
    l: data.language,
    t: data.template,
    p: data.palette,
    d: [
      data.decorations.snowfall ? 1 : 0,
      data.decorations.stars ? 1 : 0,
      data.decorations.border ? 1 : 0,
      data.decorations.bokeh ? 1 : 0,
    ].join(''),
  };
  return utf8ToBase64Url(JSON.stringify(payload));
}

export function decodeCardFromQuery(encoded: string | null): GreetingCardData | null {
  if (!encoded || encoded.length > 2400) return null;
  const json = base64UrlToUtf8(encoded);
  if (!json) return null;

  try {
    const parsed = JSON.parse(json) as Partial<{
      r: unknown;
      s: unknown;
      m: unknown;
      l: unknown;
      t: unknown;
      p: unknown;
      d: unknown;
    }>;

    const language: SupportedLanguage = parsed.l === 'vi' ? 'vi' : 'en';
    const template: CardTemplateId =
      typeof parsed.t === 'string' && VALID_TEMPLATES.has(parsed.t as CardTemplateId)
        ? (parsed.t as CardTemplateId)
        : 'classic';
    const palette: CardPaletteId =
      typeof parsed.p === 'string' && VALID_PALETTES.has(parsed.p as CardPaletteId)
        ? (parsed.p as CardPaletteId)
        : 'gold';
    const dStr = typeof parsed.d === 'string' ? parsed.d : '1111';

    const recipient = typeof parsed.r === 'string' ? sanitizeText(parsed.r, MAX_NAME_LEN) : '';
    const sender = typeof parsed.s === 'string' ? sanitizeText(parsed.s, MAX_NAME_LEN) : '';
    const message =
      typeof parsed.m === 'string' && parsed.m.trim().length > 0
        ? sanitizeText(parsed.m, MAX_MESSAGE_LEN)
        : getDefaultMessage(language, recipient);

    return {
      recipient,
      sender,
      message,
      language,
      template,
      palette,
      decorations: {
        snowfall: dStr[0] !== '0',
        stars: dStr[1] !== '0',
        border: dStr[2] !== '0',
        bokeh: dStr[3] !== '0',
      },
    };
  } catch {
    return null;
  }
}
