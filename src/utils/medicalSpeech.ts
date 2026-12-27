// Vietnamese TTS synthesizer for Thầy Minh Y
// Prioritizes native Vietnamese male voices (Microsoft NamMinh, Android Google vi-vn-x-vie/gft, Microsoft An),
// falls back gracefully to any vi-VN voice, and bridges seamlessly to Android native TextToSpeech when inside APK.

declare global {
  interface Window {
    AndroidTTS?: {
      speak: (text: string) => void;
      stop: () => void;
    };
  }
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let playbackGeneration = 0;

const MALE_PRIORITY: Array<{ pattern: RegExp; score: number }> = [
  { pattern: /microsoft\s+namminh/i, score: 100 },
  { pattern: /\bnamminh\b|\bnam\s*minh\b/i, score: 96 },
  { pattern: /vi-vn-x-vie-network/i, score: 92 },
  { pattern: /(?:tiếng|tieng)\s*việt\s*3/i, score: 86 },
  { pattern: /vi-vn-x-vie/i, score: 84 },
  { pattern: /vi-vn-x-gft/i, score: 80 },
  { pattern: /(?:tiếng|tieng)\s*việt\s*5/i, score: 78 },
  { pattern: /microsoft\s+an\b/i, score: 72 },
  { pattern: /vi-vn-(?:neural2|wavenet|standard)-d\b/i, score: 70 },
  { pattern: /(?:^|[\s_-])(?:male|nam|man)(?:$|[\s_-])/i, score: 60 },
];

export function stripMarkdownForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^>\s*/gm, '')
    .replace(/^#+\s*/gm, '')
    .replace(/^\s*[-•*]\s+/gm, '')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .replace(/·/g, ', ')
    .replace(/→/g, ' dẫn đến ')
    .replace(/≥/g, ' lớn hơn hoặc bằng ')
    .replace(/≤/g, ' nhỏ hơn hoặc bằng ')
    .trim();
}

function pickVietnameseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const viVoices = voices.filter(
    (v) => v.lang.toLowerCase().startsWith('vi') || v.lang.toUpperCase().includes('VN')
  );
  if (viVoices.length === 0) return null;

  let bestMale: { voice: SpeechSynthesisVoice; score: number } | null = null;
  for (const v of viVoices) {
    const desc = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
    for (const candidate of MALE_PRIORITY) {
      if (candidate.pattern.test(desc)) {
        if (!bestMale || candidate.score > bestMale.score) {
          bestMale = { voice: v, score: candidate.score };
        }
        break;
      }
    }
  }
  return bestMale ? bestMale.voice : viVoices[0];
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      cachedVoices = existing;
      resolve(existing);
      return;
    }
    const timeout = window.setTimeout(() => resolve(cachedVoices), 600);
    const onChanged = () => {
      const updated = window.speechSynthesis.getVoices();
      if (updated.length > 0) {
        cachedVoices = updated;
        window.clearTimeout(timeout);
        window.speechSynthesis.removeEventListener('voiceschanged', onChanged);
        resolve(updated);
      }
    };
    window.speechSynthesis.addEventListener('voiceschanged', onChanged);
  });
}

export function stopTeacherSpeech(): void {
  playbackGeneration += 1;
  try {
    if (window.AndroidTTS) {
      window.AndroidTTS.stop();
    }
  } catch {
    // Ignore
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export async function speakMedicalTeacher(
  rawText: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onNotice?: (message: string) => void;
  }
): Promise<void> {
  stopTeacherSpeech();
  const myGen = playbackGeneration;
  const clean = stripMarkdownForSpeech(rawText);
  if (!clean) {
    callbacks?.onEnd?.();
    return;
  }

  // Prefer native Android TTS bridge inside the APK (works 100% offline with device vi-VN voice!)
  if (typeof window !== 'undefined' && window.AndroidTTS) {
    try {
      callbacks?.onStart?.();
      window.AndroidTTS.speak(clean.slice(0, 3500));
      // Estimate duration gently to reset speaking icon if native callback not wired
      const approxMs = Math.min(180000, Math.max(2500, clean.length * 68));
      window.setTimeout(() => {
        if (playbackGeneration === myGen) {
          callbacks?.onEnd?.();
        }
      }, approxMs);
      return;
    } catch {
      // Fall through to Web Speech API
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks?.onNotice?.('Thiết bị hiện chưa hỗ trợ đọc giọng nói trực tiếp; bạn vẫn có thể đọc bài giảng đầy đủ trên màn hình.');
    callbacks?.onEnd?.();
    return;
  }

  const voices = await loadVoices();
  if (playbackGeneration !== myGen) return;

  const chosen = pickVietnameseVoice(voices);
  const utterance = new SpeechSynthesisUtterance(clean.slice(0, 3800));
  utterance.lang = 'vi-VN';
  utterance.rate = 0.96;
  utterance.pitch = 1.0;
  if (chosen) utterance.voice = chosen;

  utterance.onstart = () => {
    if (playbackGeneration === myGen) callbacks?.onStart?.();
  };
  utterance.onend = () => {
    if (playbackGeneration === myGen) callbacks?.onEnd?.();
  };
  utterance.onerror = () => {
    if (playbackGeneration === myGen) {
      callbacks?.onNotice?.('Chưa phát được âm thanh tiếng Việt trên trình duyệt này. Vui lòng kiểm tra giọng đọc Tiếng Việt của thiết bị.');
      callbacks?.onEnd?.();
    }
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    callbacks?.onEnd?.();
  }
}
