export type VoiceLanguage = 'en' | 'hi' | 'ur';

export interface VoiceLanguageOption {
  code: VoiceLanguage;
  label: string;
  shortLabel: string;
  bcp47: string;
  fallbackBcp47s: string[];
}

export const VOICE_LANGUAGES: VoiceLanguageOption[] = [
  {
    code: 'en',
    label: 'English',
    shortLabel: 'EN',
    bcp47: 'en-IN',
    fallbackBcp47s: ['en-US', 'en-GB', 'en'],
  },
  {
    code: 'hi',
    label: 'Hindi',
    shortLabel: 'HI',
    bcp47: 'hi-IN',
    fallbackBcp47s: ['hi'],
  },
  {
    code: 'ur',
    label: 'Urdu',
    shortLabel: 'UR',
    bcp47: 'ur-PK',
    fallbackBcp47s: ['ur-IN', 'ur'],
  },
];

export interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

export interface BrowserSpeechRecognitionResult {
  readonly length: number;
  readonly isFinal: boolean;
  item(index: number): BrowserSpeechRecognitionAlternative;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

export interface BrowserSpeechRecognitionResultList {
  readonly length: number;
  item(index: number): BrowserSpeechRecognitionResult;
  [index: number]: BrowserSpeechRecognitionResult;
}

export interface BrowserSpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: BrowserSpeechRecognitionResultList;
}

export interface BrowserSpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

export interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: ((this: BrowserSpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: BrowserSpeechRecognition, ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((this: BrowserSpeechRecognition, ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: BrowserSpeechRecognition, ev: Event) => void) | null;
  onspeechend: ((this: BrowserSpeechRecognition, ev: Event) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

export function getSpeechRecognitionConstructor(): BrowserSpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;

  const win = window as unknown as {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  };

  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function getLanguageConfig(lang: VoiceLanguage): VoiceLanguageOption {
  return VOICE_LANGUAGES.find((opt) => opt.code === lang) ?? VOICE_LANGUAGES[0];
}

export function mapSpeechErrorMessage(errorCode: string): {
  message: string;
  isFatalPermissionOrSupport: boolean;
  isSilence: boolean;
} {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return {
        message:
          'Microphone permission was denied. Please allow microphone access in your browser site settings or continue typing below.',
        isFatalPermissionOrSupport: true,
        isSilence: false,
      };
    case 'audio-capture':
      return {
        message:
          'No active microphone was detected on this device. Please connect a microphone or continue with text chat.',
        isFatalPermissionOrSupport: true,
        isSilence: false,
      };
    case 'no-speech':
      return {
        message: 'No speech was detected. Tap the microphone when you are ready to speak.',
        isFatalPermissionOrSupport: false,
        isSilence: true,
      };
    case 'network':
      return {
        message:
          'Speech recognition network error. Check your internet connection or use text chat.',
        isFatalPermissionOrSupport: false,
        isSilence: false,
      };
    case 'aborted':
      return {
        message: '',
        isFatalPermissionOrSupport: false,
        isSilence: false,
      };
    default:
      return {
        message: 'Voice input stopped unexpectedly. You can tap the microphone again or type your question.',
        isFatalPermissionOrSupport: false,
        isSilence: false,
      };
  }
}

/**
 * Select the most natural available browser SpeechSynthesisVoice for English, Hindi, or Urdu.
 */
export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: VoiceLanguage
): { voice: SpeechSynthesisVoice | null; exactLanguageAvailable: boolean } {
  if (!voices.length) {
    return { voice: null, exactLanguageAvailable: false };
  }

  const config = getLanguageConfig(lang);
  const candidatePrefixes = [config.bcp47, ...config.fallbackBcp47s].map((c) => c.toLowerCase());

  const rankVoice = (voice: SpeechSynthesisVoice): number => {
    const nameLower = voice.name.toLowerCase();
    let score = 0;
    if (nameLower.includes('natural') || nameLower.includes('neural')) score += 50;
    if (nameLower.includes('google')) score += 35;
    if (nameLower.includes('microsoft')) score += 30;
    if (!voice.localService) score += 10;
    if (voice.default) score += 5;
    return score;
  };

  for (const prefix of candidatePrefixes) {
    const exactMatches = voices.filter((v) => v.lang.toLowerCase() === prefix);
    if (exactMatches.length > 0) {
      exactMatches.sort((a, b) => rankVoice(b) - rankVoice(a));
      return { voice: exactMatches[0], exactLanguageAvailable: true };
    }

    const basePrefix = prefix.split('-')[0];
    const partialMatches = voices.filter((v) => v.lang.toLowerCase().startsWith(basePrefix));
    if (partialMatches.length > 0) {
      partialMatches.sort((a, b) => rankVoice(b) - rankVoice(a));
      return { voice: partialMatches[0], exactLanguageAvailable: true };
    }
  }

  return { voice: null, exactLanguageAvailable: false };
}

/**
 * Convert Markdown assistant responses into clean natural text suitable for SpeechSynthesis.
 */
export function formatTextForSpeech(markdown: string): string {
  if (!markdown) return '';

  return markdown
    // Remove code fences
    .replace(/```[\s\S]*?```/g, ' ')
    // Replace Markdown links [Label](/path) -> Label
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    // Remove raw URLs and bare internal route tokens before speaking
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\[?\/products\/[a-z0-9-]+\]?/gi, '')
    .replace(/\[?\/contact(?:#[a-z0-9-]+)?\]?/gi, 'the contact page')
    // Strip Markdown table separator lines (|---|---|)
    .replace(/^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/gm, ' ')
    // Convert Markdown table cells into comma-separated spoken clauses
    .replace(/^\s*\|(.+)\|\s*$/gm, (_full, row: string) =>
      row
        .split('|')
        .map((cell) => cell.trim())
        .filter(Boolean)
        .join(', ') + '. '
    )
    // Remove headings, bold/italic markers, inline backticks, bullet markers
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*[•\-*]\s+/gm, '')
    .replace(/---+/g, ' ')
    // Replace technical arrows and slashes cleanly
    .replace(/→/g, ' to ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Split spoken text into sentence-sized chunks so SpeechSynthesis remains responsive and avoids browser truncation.
 */
export function splitSpeechChunks(text: string, maxChunkLength = 210): string[] {
  const cleaned = formatTextForSpeech(text);
  if (!cleaned) return [];

  const sentences = cleaned.split(/(?<=[.!?।۔])\s+/);
  const chunks: string[] = [];
  let buffer = '';

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (trimmed.length > maxChunkLength) {
      if (buffer) {
        chunks.push(buffer.trim());
        buffer = '';
      }
      const words = trimmed.split(/\s+/);
      let piece = '';
      for (const word of words) {
        if ((piece + ' ' + word).trim().length > maxChunkLength) {
          if (piece) chunks.push(piece.trim());
          piece = word;
        } else {
          piece = piece ? `${piece} ${word}` : word;
        }
      }
      if (piece) chunks.push(piece.trim());
      continue;
    }

    if ((buffer + ' ' + trimmed).trim().length <= maxChunkLength) {
      buffer = buffer ? `${buffer} ${trimmed}` : trimmed;
    } else {
      if (buffer) chunks.push(buffer.trim());
      buffer = trimmed;
    }
  }

  if (buffer) chunks.push(buffer.trim());
  return chunks;
}
