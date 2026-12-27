// Vietnamese Speech-to-Text wrapper for asking Thầy Minh Y by voice (adapted from PhatphapKhaitam/src/utils/voiceInput.ts)

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isMedicalVoiceSupported(): boolean {
  return Boolean(getCtor());
}

export function startMedicalVoiceInput(handlers: {
  onStart?: () => void;
  onInterim?: (text: string) => void;
  onFinal?: (text: string) => void;
  onError?: (msg: string) => void;
  onErrorCode?: (code: string, msg: string) => void;
  onEnd?: () => void;
}): SpeechRecognitionLike | null {
  const Ctor = getCtor();
  if (!Ctor) {
    const msg = 'Thiết bị này chưa hỗ trợ thu micro. Em có thể gõ câu hỏi trực tiếp bên dưới.';
    handlers.onError?.(msg);
    handlers.onErrorCode?.('unsupported', msg);
    return null;
  }

  let rec: SpeechRecognitionLike;
  try {
    rec = new Ctor();
  } catch {
    const msg = 'Không thể khởi động micro lúc này. Em hãy thử gõ câu hỏi nhé.';
    handlers.onError?.(msg);
    handlers.onErrorCode?.('init-error', msg);
    return null;
  }

  rec.lang = 'vi-VN';
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finalText = '';
  let delivered = false;

  rec.onstart = () => handlers.onStart?.();

  rec.onresult = (event) => {
    let interim = '';
    let collected = '';
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      const t = res[0]?.transcript || '';
      if (res.isFinal) collected += t;
      else interim += t;
    }
    if (collected.trim()) finalText = collected.trim();
    const display = (finalText || interim).trim();
    if (display) handlers.onInterim?.(display);
  };

  rec.onerror = (e) => {
    if (e.error === 'aborted') return;
    const msgMap: Record<string, string> = {
      'not-allowed': 'Chưa được cấp quyền micro. Vui lòng cho phép micro trong cài đặt ứng dụng.',
      'service-not-allowed': 'Chưa được cấp quyền micro. Vui lòng cho phép micro rồi mở lại.',
      'audio-capture': 'Không tìm thấy micro trên thiết bị.',
      'no-speech': 'Thầy chưa nghe rõ câu hỏi.',
      network: 'Nhận giọng nói cần kết nối mạng.',
    };
    const msg = msgMap[e.error] || 'Không thể thu âm lúc này. Em vẫn có thể gõ bên dưới.';
    handlers.onErrorCode?.(e.error, msg);
    if (e.error !== 'no-speech') {
      handlers.onError?.(msg);
    }
  };

  rec.onend = () => {
    if (!delivered && finalText) {
      delivered = true;
      handlers.onFinal?.(finalText);
    }
    handlers.onEnd?.();
  };

  try {
    rec.start();
    return rec;
  } catch {
    handlers.onError?.('Micro đang bận hoặc chưa sẵn sàng. Bạn hãy thử lại sau ít giây.');
    return null;
  }
}
