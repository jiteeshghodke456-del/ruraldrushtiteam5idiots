// Literacy-first voice layer: text-to-speech (spoken prompts + read-back) and
// speech-to-text (voice answers). Primary path is the browser Web Speech API so
// the app works offline with zero credentials. When VITE_HF_TOKEN is set and the
// device is online, a Hugging Face Indic STT/TTS endpoint can be layered on top
// (see docs/backlog.md) — the interface below is designed for that upgrade.

import type { Lang } from '../i18n/i18n';

// Map our language codes to BCP-47 tags the Web Speech API understands.
const BCP47: Record<Lang, string> = {
  en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN', mr: 'mr-IN', te: 'te-IN', ta: 'ta-IN',
  gu: 'gu-IN', ur: 'ur-IN', kn: 'kn-IN', or: 'or-IN', ml: 'ml-IN',
};

export function bcp47(lang: Lang): string { return BCP47[lang] ?? 'en-IN'; }

export function ttsAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function sttAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  return !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

let voicesCache: SpeechSynthesisVoice[] = [];
function loadVoices(): SpeechSynthesisVoice[] {
  if (!ttsAvailable()) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) voicesCache = v;
  return voicesCache;
}
if (ttsAvailable()) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => loadVoices();
}

/** Speak `text` in `lang`. Cancels any in-progress speech. No-op if unavailable. */
export function speak(text: string, lang: Lang): void {
  if (!ttsAvailable() || !text) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const tag = bcp47(lang);
    u.lang = tag;
    const voices = loadVoices();
    const match = voices.find((v) => v.lang === tag) || voices.find((v) => v.lang.startsWith(lang));
    if (match) u.voice = match;
    u.rate = 0.95;
    synth.speak(u);
  } catch { /* speech is best-effort */ }
}

export function stopSpeaking(): void {
  if (ttsAvailable()) { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } }
}

export interface ListenHandle { stop: () => void; }

/**
 * Listen once and stream interim + final transcripts. Returns a handle to stop.
 * Calls onResult(text, isFinal) as recognition proceeds.
 */
export function listen(
  lang: Lang,
  handlers: { onResult: (text: string, isFinal: boolean) => void; onEnd?: () => void; onError?: (e: string) => void },
): ListenHandle {
  const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) { handlers.onError?.('unavailable'); return { stop: () => {} }; }
  const rec = new SR();
  rec.lang = bcp47(lang);
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = false;
  rec.onresult = (ev: any) => {
    let text = '';
    let isFinal = false;
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      text += ev.results[i][0].transcript;
      if (ev.results[i].isFinal) isFinal = true;
    }
    handlers.onResult(text.trim(), isFinal);
  };
  rec.onerror = (ev: any) => handlers.onError?.(ev?.error || 'error');
  rec.onend = () => handlers.onEnd?.();
  try { rec.start(); } catch { handlers.onError?.('start-failed'); }
  return { stop: () => { try { rec.stop(); } catch { /* ignore */ } } };
}
