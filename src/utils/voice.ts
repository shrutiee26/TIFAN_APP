import { Language } from '../types/farm';

const LANG_TO_BCP47: Record<Language, string[]> = {
  mr: ['mr-IN', 'hi-IN', 'en-IN'],
  hi: ['hi-IN', 'mr-IN', 'en-IN'],
  en: ['en-IN', 'en-US', 'en-GB'],
};

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as Record<string, unknown>;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  lang: Language,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    callbacks?.onError?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const preferred = LANG_TO_BCP47[lang];
    const voices = window.speechSynthesis.getVoices();

    let chosenVoice: SpeechSynthesisVoice | undefined;
    for (const tag of preferred) {
      chosenVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(tag.toLowerCase())
      );
      if (chosenVoice) break;
    }

    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    } else {
      utterance.lang = preferred[0];
    }

    utterance.rate = lang === 'en' ? 0.96 : 0.92;
    utterance.pitch = 1.02;

    utterance.onstart = () => callbacks?.onStart?.();
    utterance.onend = () => callbacks?.onEnd?.();
    utterance.onerror = () => callbacks?.onError?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks?.onError?.();
    return false;
  }
}

interface RecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface RecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: RecognitionEventLike) => void) | null;
  onerror: ((ev: unknown) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function startVoiceRecognition(
  lang: Language,
  onResult: (transcript: string) => void,
  onEnd: () => void,
  onError: (msg: string) => void
): (() => void) | null {
  if (!isSpeechRecognitionSupported()) {
    onError('Voice input not supported in this browser.');
    return null;
  }

  const win = window as unknown as {
    SpeechRecognition?: new () => RecognitionInstance;
    webkitSpeechRecognition?: new () => RecognitionInstance;
  };
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = LANG_TO_BCP47[lang][0];
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript;
    if (transcript) {
      onResult(transcript);
    }
  };

  recognition.onerror = () => {
    onError('Could not hear clearly. Try again or type below.');
    onEnd();
  };

  recognition.onend = () => {
    onEnd();
  };

  try {
    recognition.start();
    return () => recognition.stop();
  } catch {
    onError('Microphone permission unavailable.');
    return null;
  }
}
