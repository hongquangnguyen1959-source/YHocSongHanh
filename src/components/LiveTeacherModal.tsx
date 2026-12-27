import { useState, useRef, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Pause,
  Play,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ChatMessage, MedicalFocusArea, StudyDocument } from '../types';
import {
  askMedicalTeacher,
  buildTeacherLiveSystemInstruction,
  FOCUS_AREAS,
} from '../utils/medicalTeacherPrompt';
import { speakMedicalTeacher, stopTeacherSpeech } from '../utils/medicalSpeech';
import {
  isMedicalVoiceSupported,
  SpeechRecognitionLike,
  startMedicalVoiceInput,
} from '../utils/medicalVoiceInput';
import { BargeInController, startBargeInDetector } from '../utils/bargeInDetector';
import {
  connectGeminiLiveTeacherSession,
  GeminiLiveTeacherController,
  MALE_VOICE_NAME,
  MISSING_GEMINI_KEY_ERROR,
  QUOTA_EXHAUSTED_ERROR,
} from '../utils/geminiLiveTeacherClient';

type VoiceEngine = 'idle' | 'live' | 'local';
type VoicePhase = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking';

interface LiveTeacherModalProps {
  open: boolean;
  onClose: () => void;
  focus: MedicalFocusArea;
  apiKey: string;
  documents: StudyDocument[];
  onAppendMessage: (msg: ChatMessage) => void;
  onOpenApiKey: () => void;
}

const MAX_RECONNECT_ATTEMPTS = 3;
const RECONNECT_DELAYS_MS = [1200, 2600, 4800];
const INITIAL_GREETING =
  'Chào em, Thầy Minh Y đang lắng nghe đây. Em cứ nói tự nhiên câu hỏi Đông y hay Tây y nhé.';

export function LiveTeacherModal({
  open,
  onClose,
  focus,
  apiKey,
  documents,
  onAppendMessage,
  onOpenApiKey,
}: LiveTeacherModalProps) {
  const [engine, setEngine] = useState<VoiceEngine>('idle');
  const [phase, setPhase] = useState<VoicePhase>('idle');
  const [isPaused, setIsPaused] = useState(false);
  const [voiceOutEnabled, setVoiceOutEnabled] = useState(true);
  const [micLevel, setMicLevel] = useState(0);
  const [wasInterrupted, setWasInterrupted] = useState(false);
  const [liveUserDraft, setLiveUserDraft] = useState('');
  const [lastUserText, setLastUserText] = useState('');
  const [spokenSubtitle, setSpokenSubtitle] = useState(INITIAL_GREETING);
  const [notice, setNotice] = useState<string | null>(null);
  const [showKeyLink, setShowKeyLink] = useState(false);
  const [liveDisconnected, setLiveDisconnected] = useState(false);
  const [liveQuotaFallback, setLiveQuotaFallback] = useState(false);
  const [manualText, setManualText] = useState('');

  const isOpenRef = useRef(open);
  const engineRef = useRef<VoiceEngine>('idle');
  const phaseRef = useRef<VoicePhase>('idle');
  const apiKeyRef = useRef(apiKey);
  const focusRef = useRef(focus);
  const documentsRef = useRef(documents);
  const onAppendRef = useRef(onAppendMessage);

  const liveCtrlRef = useRef<GeminiLiveTeacherController | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const bargeInRef = useRef<BargeInController | null>(null);

  const localSessionActiveRef = useRef(false);
  const micGrantedRef = useRef(false);
  const isManualCloseRef = useRef(false);
  const isPausedRef = useRef(false);
  const voiceOutRef = useRef(true);
  const isReconnectingRef = useRef(false);
  const reconnectAttemptsRef = useRef(0);
  const silentRetryCountRef = useRef(0);
  const networkRetryCountRef = useRef(0);

  const reconnectTimerRef = useRef<number | null>(null);
  const healthyTimerRef = useRef<number | null>(null);
  const goAwayTimerRef = useRef<number | null>(null);
  const autoListenTimerRef = useRef<number | null>(null);
  const pendingGoAwayRef = useRef(false);
  const resumeHandleRef = useRef<string | null>(null);

  const userDraftRef = useRef('');
  const aiDraftRef = useRef('');
  const recentTurnsRef = useRef<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const subtitleContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevKeyRef = useRef(apiKey);

  useEffect(() => {
    isOpenRef.current = open;
  }, [open]);
  useEffect(() => {
    apiKeyRef.current = apiKey;
  }, [apiKey]);
  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);
  useEffect(() => {
    documentsRef.current = documents;
  }, [documents]);
  useEffect(() => {
    onAppendRef.current = onAppendMessage;
  }, [onAppendMessage]);
  useEffect(() => {
    voiceOutRef.current = voiceOutEnabled;
  }, [voiceOutEnabled]);

  useEffect(() => {
    if (subtitleContainerRef.current) {
      subtitleContainerRef.current.scrollTop = subtitleContainerRef.current.scrollHeight;
    }
  }, [spokenSubtitle, liveUserDraft]);

  const setEngineSafe = useCallback((next: VoiceEngine) => {
    engineRef.current = next;
    setEngine(next);
  }, []);

  const setPhaseSafe = useCallback((next: VoicePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const clearAutoTimer = useCallback(() => {
    if (autoListenTimerRef.current !== null) {
      window.clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearAutoTimer();
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (healthyTimerRef.current !== null) {
      window.clearTimeout(healthyTimerRef.current);
      healthyTimerRef.current = null;
    }
    if (goAwayTimerRef.current !== null) {
      window.clearTimeout(goAwayTimerRef.current);
      goAwayTimerRef.current = null;
    }
  }, [clearAutoTimer]);

  const releaseWakeLock = useCallback(() => {
    const wl = wakeLockRef.current;
    wakeLockRef.current = null;
    if (wl) wl.release().catch(() => {});
  }, []);

  const acquireWakeLock = useCallback(() => {
    try {
      const nav = navigator as unknown as {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock && !wakeLockRef.current) {
        nav.wakeLock
          .request('screen')
          .then((wl) => {
            if (isOpenRef.current) wakeLockRef.current = wl;
            else wl.release().catch(() => {});
          })
          .catch(() => {});
      }
    } catch {
      // ignore
    }
  }, []);

  const stopBargeIn = useCallback(() => {
    bargeInRef.current?.stop();
    bargeInRef.current = null;
  }, []);

  const stopLocalListening = useCallback(() => {
    recRef.current?.abort();
    recRef.current = null;
  }, []);

  const releaseMicStream = useCallback(() => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
      micStreamRef.current = null;
    }
  }, []);

  const closePlaybackCtx = useCallback(() => {
    const ctx = playbackCtxRef.current;
    playbackCtxRef.current = null;
    if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
  }, []);

  const finalizeDrafts = useCallback(() => {
    const u = userDraftRef.current.trim();
    if (u) {
      userDraftRef.current = '';
      setLiveUserDraft('');
      setLastUserText(u);
      recentTurnsRef.current = [...recentTurnsRef.current.slice(-5), { role: 'user', text: u }];
      onAppendRef.current({
        id: `u-live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        content: u,
        timestamp: Date.now(),
      });
    } else {
      setLiveUserDraft('');
    }

    const a = aiDraftRef.current.trim();
    if (a) {
      aiDraftRef.current = '';
      setSpokenSubtitle(a);
      recentTurnsRef.current = [...recentTurnsRef.current.slice(-5), { role: 'assistant', text: a }];
      onAppendRef.current({
        id: `a-live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        content: a,
        timestamp: Date.now(),
        mode: 'gemini',
        modelName: `Live · ${MALE_VOICE_NAME}`,
      });
    }
  }, []);

  const stopAll = useCallback(() => {
    isManualCloseRef.current = true;
    localSessionActiveRef.current = false;
    isPausedRef.current = false;
    isReconnectingRef.current = false;
    pendingGoAwayRef.current = false;
    reconnectAttemptsRef.current = 0;
    silentRetryCountRef.current = 0;
    networkRetryCountRef.current = 0;
    clearAllTimers();
    finalizeDrafts();
    stopBargeIn();
    stopLocalListening();
    stopTeacherSpeech();

    const ctrl = liveCtrlRef.current;
    liveCtrlRef.current = null;
    try {
      ctrl?.close();
    } catch {
      // ignore
    }

    releaseMicStream();
    closePlaybackCtx();
    releaseWakeLock();
    setMicLevel(0);
    setWasInterrupted(false);
    setIsPaused(false);
    setEngineSafe('idle');
    setPhaseSafe('idle');
    setLiveDisconnected(false);
  }, [
    clearAllTimers,
    closePlaybackCtx,
    finalizeDrafts,
    releaseMicStream,
    releaseWakeLock,
    setEngineSafe,
    setPhaseSafe,
    stopBargeIn,
    stopLocalListening,
  ]);

  const ensurePlaybackCtx = useCallback((): AudioContext => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!playbackCtxRef.current || playbackCtxRef.current.state === 'closed') {
      playbackCtxRef.current = new AudioCtx();
    }
    const ctx = playbackCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    try {
      const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }
    return ctx;
  }, []);

  const ensureMicStream = useCallback(async (): Promise<MediaStream> => {
    if (
      micStreamRef.current &&
      micStreamRef.current.getAudioTracks().some((t) => t.readyState === 'live')
    ) {
      return micStreamRef.current;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('MIC_UNSUPPORTED');
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    micGrantedRef.current = true;
    micStreamRef.current = stream;
    return stream;
  }, []);

  // ===================== CONTINUOUS HANDS-FREE LOCAL LOOP (like PhatphapKhaitam) =====================
  const handleLocalQueryRef = useRef<(q: string) => Promise<void>>(async () => {});
  const beginLocalListeningRef = useRef<(fromInterrupt?: boolean) => void>(() => {});
  const connectLiveRef = useRef<(isReconnect: boolean) => Promise<void>>(async () => {});

  const scheduleLocalListenAfter = useCallback(
    (delayMs: number) => {
      clearAutoTimer();
      if (
        !isOpenRef.current ||
        engineRef.current !== 'local' ||
        !localSessionActiveRef.current ||
        isPausedRef.current ||
        !isMedicalVoiceSupported()
      ) {
        return;
      }
      autoListenTimerRef.current = window.setTimeout(() => {
        autoListenTimerRef.current = null;
        if (
          isOpenRef.current &&
          engineRef.current === 'local' &&
          localSessionActiveRef.current &&
          !isPausedRef.current &&
          phaseRef.current !== 'thinking' &&
          phaseRef.current !== 'speaking'
        ) {
          beginLocalListeningRef.current(false);
        }
      }, delayMs);
    },
    [clearAutoTimer]
  );

  const armLocalBargeIn = useCallback(() => {
    stopBargeIn();
    if (
      !isOpenRef.current ||
      engineRef.current !== 'local' ||
      isPausedRef.current ||
      !localSessionActiveRef.current ||
      !micGrantedRef.current ||
      !isMedicalVoiceSupported()
    ) {
      return;
    }
    bargeInRef.current = startBargeInDetector({
      graceMs: 450,
      sustainMs: 220,
      onLevel: (lvl) => {
        if (isOpenRef.current) setMicLevel(lvl);
      },
      onSpeechDetected: () => {
        bargeInRef.current = null;
        if (!isOpenRef.current) return;
        setMicLevel(0);
        clearAutoTimer();
        stopTeacherSpeech();
        silentRetryCountRef.current = 0;
        setWasInterrupted(true);
        setPhaseSafe('listening');
        setSpokenSubtitle('Ừ, em cứ nói đi, Thầy dừng lại lắng nghe em đây.');
        autoListenTimerRef.current = window.setTimeout(() => {
          autoListenTimerRef.current = null;
          if (isOpenRef.current && localSessionActiveRef.current && !isPausedRef.current) {
            beginLocalListeningRef.current(true);
          }
        }, 80);
      },
    });
  }, [clearAutoTimer, setPhaseSafe, stopBargeIn]);

  const beginLocalListening = useCallback(
    (fromInterrupt = false) => {
      if (!isOpenRef.current || isPausedRef.current) return;
      stopBargeIn();
      stopTeacherSpeech();
      stopLocalListening();
      setLiveUserDraft('');
      setWasInterrupted(fromInterrupt);

      if (fromInterrupt) {
        setSpokenSubtitle('Ừ, em cứ nói đi, Thầy dừng lại lắng nghe em đây.');
      }

      if (!isMedicalVoiceSupported()) {
        setNotice(
          'Thiết bị chưa hỗ trợ thu micro tự động. Em vẫn có thể gõ câu hỏi bên dưới để Thầy đáp thành tiếng.'
        );
        setPhaseSafe('idle');
        return;
      }

      localSessionActiveRef.current = true;
      let handledTerminal = false;
      const rec = startMedicalVoiceInput({
        onStart: () => {
          if (!isOpenRef.current) return;
          micGrantedRef.current = true;
          networkRetryCountRef.current = 0;
          setPhaseSafe('listening');
        },
        onInterim: (text) => {
          if (!isOpenRef.current) return;
          silentRetryCountRef.current = 0;
          setLiveUserDraft(text);
        },
        onFinal: (finalText) => {
          handledTerminal = true;
          recRef.current = null;
          if (!isOpenRef.current) return;
          silentRetryCountRef.current = 0;
          setWasInterrupted(false);
          setLiveUserDraft('');
          void handleLocalQueryRef.current(finalText);
        },
        onErrorCode: (code, message) => {
          if (handledTerminal) return;
          handledTerminal = true;
          recRef.current = null;
          if (!isOpenRef.current) return;
          if (code === 'no-speech' && localSessionActiveRef.current && !isPausedRef.current) {
            silentRetryCountRef.current += 1;
            scheduleLocalListenAfter(silentRetryCountRef.current > 5 ? 700 : 400);
            return;
          }
          if (
            code === 'network' &&
            localSessionActiveRef.current &&
            !isPausedRef.current &&
            networkRetryCountRef.current < 2
          ) {
            networkRetryCountRef.current += 1;
            scheduleLocalListenAfter(1100);
            return;
          }
          // Fatal mic error -> stop retry loop cleanly and inform user
          if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture' || code === 'unsupported') {
            localSessionActiveRef.current = false;
          }
          setNotice(message);
          setPhaseSafe('idle');
        },
        onEnd: () => {
          if (handledTerminal) return;
          recRef.current = null;
          if (!isOpenRef.current) return;
          if (localSessionActiveRef.current && !isPausedRef.current && phaseRef.current === 'listening') {
            scheduleLocalListenAfter(420);
          }
        },
      });
      recRef.current = rec;
    },
    [scheduleLocalListenAfter, setPhaseSafe, stopBargeIn, stopLocalListening]
  );

  useEffect(() => {
    beginLocalListeningRef.current = beginLocalListening;
  }, [beginLocalListening]);

  const handleLocalUserQuery = useCallback(
    async (question: string) => {
      const clean = question.trim();
      if (!clean || !isOpenRef.current) return;
      clearAutoTimer();
      stopBargeIn();
      stopLocalListening();
      stopTeacherSpeech();
      setWasInterrupted(false);
      setLastUserText(clean);
      setLiveUserDraft('');
      setPhaseSafe('thinking');
      setSpokenSubtitle('Thầy đang tra cứu và suy ngẫm...');

      const userMsg: ChatMessage = {
        id: `user-v-${Date.now()}`,
        role: 'user',
        content: clean,
        timestamp: Date.now(),
      };
      onAppendRef.current(userMsg);

      let replyText = '';
      try {
        const ans = await askMedicalTeacher({
          query: clean,
          history: [userMsg],
          documents: documentsRef.current,
          focus: focusRef.current,
          apiKey: apiKeyRef.current,
          conciseForVoice: true,
        });
        if (!isOpenRef.current) return;
        onAppendRef.current({
          id: `ai-v-${Date.now() + 1}`,
          role: 'assistant',
          content: ans.text,
          timestamp: Date.now() + 1,
          mode: ans.mode,
          modelName: ans.modelName,
          links: ans.links,
        });
        replyText = ans.text.replace(/\*\*/g, '').replace(/>\s*/g, '').trim();
      } catch {
        replyText = 'Thầy nghe chưa rõ lắm, em thong thả nói lại một lần nữa nhé.';
      }

      if (!isOpenRef.current) return;
      setSpokenSubtitle(replyText);

      if (!voiceOutRef.current) {
        setPhaseSafe('idle');
        scheduleLocalListenAfter(380);
        return;
      }

      setPhaseSafe('speaking');
      void speakMedicalTeacher(replyText, {
        onStart: () => {
          if (!isOpenRef.current) return;
          setPhaseSafe('speaking');
          armLocalBargeIn();
        },
        onEnd: () => {
          if (!isOpenRef.current) return;
          stopBargeIn();
          setMicLevel(0);
          setPhaseSafe('idle');
          scheduleLocalListenAfter(420);
        },
        onNotice: (m) => {
          if (isOpenRef.current) setNotice((prev) => prev || m);
        },
      });
    },
    [armLocalBargeIn, clearAutoTimer, scheduleLocalListenAfter, setPhaseSafe, stopBargeIn, stopLocalListening]
  );

  useEffect(() => {
    handleLocalQueryRef.current = handleLocalUserQuery;
  }, [handleLocalUserQuery]);

  const startLocalAutoMode = useCallback(
    (showMissingKeyHint: boolean, customNotice?: string) => {
      releaseMicStream();
      closePlaybackCtx();
      setEngineSafe('local');
      setShowKeyLink(showMissingKeyHint);
      if (customNotice) {
        setNotice(customNotice);
      } else if (showMissingKeyHint) {
        setNotice('Đang dùng AI Nội Tại rảnh tay (miễn phí).');
      }
      isPausedRef.current = false;
      setIsPaused(false);
      localSessionActiveRef.current = true;
      beginLocalListeningRef.current(false);
    },
    [closePlaybackCtx, releaseMicStream, setEngineSafe]
  );

  // ===================== TIER 1: GEMINI LIVE (Charon, full-duplex) =====================
  const scheduleLiveReconnect = useCallback(
    (reason: 'close' | 'goAway' | 'manual') => {
      if (!isOpenRef.current || isManualCloseRef.current || isPausedRef.current) return;
      if (reason !== 'manual' && isReconnectingRef.current) return;

      if (reason === 'manual') reconnectAttemptsRef.current = 0;

      if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
        setLiveDisconnected(true);
        setPhaseSafe('idle');
        setNotice('Đường truyền tạm gián đoạn — bấm "Kết nối lại" để tiếp tục.');
        return;
      }

      isReconnectingRef.current = true;
      const delay =
        reason === 'goAway'
          ? 150
          : RECONNECT_DELAYS_MS[reconnectAttemptsRef.current] ?? 4800;
      if (reason !== 'goAway') reconnectAttemptsRef.current += 1;

      setPhaseSafe('connecting');
      if (reconnectTimerRef.current !== null) window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = window.setTimeout(() => {
        reconnectTimerRef.current = null;
        void connectLiveRef.current(true);
      }, delay);
    },
    [setPhaseSafe]
  );

  const connectLive = useCallback(
    async (isReconnect: boolean) => {
      if (!isOpenRef.current || isManualCloseRef.current || isPausedRef.current) return;

      const prevCtrl = liveCtrlRef.current;
      liveCtrlRef.current = null;
      if (prevCtrl) {
        try {
          prevCtrl.close();
        } catch {
          // ignore
        }
      }

      try {
        const playbackCtx = ensurePlaybackCtx();
        const stream = await ensureMicStream();
        if (!isOpenRef.current || isManualCloseRef.current) {
          releaseMicStream();
          return;
        }

        const savedHandle = isReconnect ? resumeHandleRef.current : null;
        const baseInstruction = buildTeacherLiveSystemInstruction(
          focusRef.current,
          documentsRef.current
        );
        const continuity = recentTurnsRef.current
          .slice(-6)
          .map((t) => `${t.role === 'user' ? 'Em' : 'Thầy'}: ${t.text}`)
          .join('\n')
          .slice(-1800);
        const continuityNote =
          isReconnect && !savedHandle && continuity
            ? `\n\n[NGỮ CẢNH VỪA TRAO ĐỔI — NỐI LẠI TỰ NHIÊN, KHÔNG CHÀO LẠI]:\n${continuity}`
            : '';

        const greetingPrompt = !isReconnect
          ? 'Chào ngắn đúng 1 câu tiếng Việt ấm áp, tự nhiên bằng giọng nam trầm của Thầy Minh Y: Chào em, Thầy Minh Y đang lắng nghe đây, hôm nay em muốn hỏi phần Đông y hay Tây y nào? Không đọc dấu ngoặc kép.'
          : !savedHandle
            ? 'Kết nối vừa nối lại sau nhịp gián đoạn nhẹ. Chỉ nói đúng 1 câu ngắn tự nhiên: Thầy vẫn đang nghe em đây, em nói tiếp nhé. Không đọc dấu ngoặc kép.'
            : undefined;

        const ctrl = await connectGeminiLiveTeacherSession({
          voiceName: MALE_VOICE_NAME,
          systemInstruction: `${baseInstruction}${continuityNote}`,
          initialGreetingPrompt: greetingPrompt,
          focusArea: focusRef.current,
          documents: documentsRef.current,
          clientApiKey: apiKeyRef.current,
          playbackCtx,
          inputCtx: playbackCtx,
          micStream: stream,
          resumeHandle: savedHandle,
          onSessionResumptionHandle: (handle) => {
            resumeHandleRef.current = handle;
          },
          onGoAway: (timeLeft) => {
            if (!isOpenRef.current || isManualCloseRef.current || isPausedRef.current) return;
            if (goAwayTimerRef.current !== null || pendingGoAwayRef.current) return;
            const match = String(timeLeft || '').match(/(\d+(?:\.\d+)?)/);
            const secs = match ? Number(match[1]) : 30;
            if (phaseRef.current === 'speaking' && secs > 6) {
              pendingGoAwayRef.current = true;
              const safetyMs = Math.max(2000, Math.round((secs - 5) * 1000));
              goAwayTimerRef.current = window.setTimeout(() => {
                goAwayTimerRef.current = null;
                pendingGoAwayRef.current = false;
                scheduleLiveReconnect('goAway');
              }, safetyMs);
              return;
            }
            goAwayTimerRef.current = window.setTimeout(() => {
              goAwayTimerRef.current = null;
              scheduleLiveReconnect('goAway');
            }, 250);
          },
          onStatus: (st) => {
            if (!isOpenRef.current || isManualCloseRef.current) return;
            if (st === 'live') {
              isReconnectingRef.current = false;
              pendingGoAwayRef.current = false;
              if (goAwayTimerRef.current !== null) {
                window.clearTimeout(goAwayTimerRef.current);
                goAwayTimerRef.current = null;
              }
              setShowKeyLink(false);
              setLiveQuotaFallback(false);
              setLiveDisconnected(false);
              setNotice(null);
              setEngineSafe('live');
              setPhaseSafe('listening');
              if (healthyTimerRef.current !== null) window.clearTimeout(healthyTimerRef.current);
              healthyTimerRef.current = window.setTimeout(() => {
                reconnectAttemptsRef.current = 0;
                healthyTimerRef.current = null;
              }, 25000);
            } else if (st === 'closed') {
              if (healthyTimerRef.current !== null) {
                window.clearTimeout(healthyTimerRef.current);
                healthyTimerRef.current = null;
              }
              liveCtrlRef.current = null;
              finalizeDrafts();
              if (!isPausedRef.current && !isReconnectingRef.current) {
                scheduleLiveReconnect('close');
              }
            }
          },
          onUserLevel: (lvl) => {
            if (isOpenRef.current) setMicLevel(lvl);
          },
          onUserTranscript: (chunk, final) => {
            if (!isOpenRef.current) return;
            if (chunk) {
              userDraftRef.current = `${userDraftRef.current}${chunk}`;
              setLiveUserDraft(userDraftRef.current.trim());
            }
            if (final && userDraftRef.current.trim()) {
              const text = userDraftRef.current.trim();
              userDraftRef.current = '';
              setLiveUserDraft('');
              setLastUserText(text);
              recentTurnsRef.current = [...recentTurnsRef.current.slice(-5), { role: 'user', text }];
              onAppendRef.current({
                id: `u-live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                role: 'user',
                content: text,
                timestamp: Date.now(),
              });
            }
          },
          onAiTranscript: (chunk, final) => {
            if (!isOpenRef.current) return;
            if (chunk) {
              aiDraftRef.current = `${aiDraftRef.current}${chunk}`;
              setSpokenSubtitle(aiDraftRef.current.trim());
            }
            if (final && aiDraftRef.current.trim()) {
              const text = aiDraftRef.current.trim();
              aiDraftRef.current = '';
              setSpokenSubtitle(text);
              recentTurnsRef.current = [...recentTurnsRef.current.slice(-5), { role: 'assistant', text }];
              onAppendRef.current({
                id: `a-live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                role: 'assistant',
                content: text,
                timestamp: Date.now(),
                mode: 'gemini',
                modelName: `Live · ${MALE_VOICE_NAME}`,
              });
            }
          },
          onAiSpeaking: (speaking) => {
            if (!isOpenRef.current) return;
            if (speaking) setWasInterrupted(false);
            setPhaseSafe(speaking ? 'speaking' : isPausedRef.current ? 'idle' : 'listening');
          },
          onTurnComplete: () => {
            if (!isOpenRef.current) return;
            if (pendingGoAwayRef.current) {
              pendingGoAwayRef.current = false;
              if (goAwayTimerRef.current !== null) {
                window.clearTimeout(goAwayTimerRef.current);
                goAwayTimerRef.current = null;
              }
              scheduleLiveReconnect('goAway');
            }
          },
          onInterrupted: () => {
            if (!isOpenRef.current) return;
            setWasInterrupted(true);
            if (!isPausedRef.current) setPhaseSafe('listening');
          },
          onError: (errMsg) => {
            if (!isOpenRef.current || isManualCloseRef.current) return;
            if (errMsg === QUOTA_EXHAUSTED_ERROR) {
              setLiveQuotaFallback(true);
              startLocalAutoMode(
                false,
                'AI trực tiếp tạm chạm giới hạn lượt gọi — đã tự chuyển sang nghe rảnh tay nội tại.'
              );
            } else {
              setNotice(errMsg);
            }
          },
        });

        if (!isOpenRef.current || isManualCloseRef.current) {
          ctrl.close();
          return;
        }
        ctrl.setSpeakerMuted(!voiceOutRef.current);
        liveCtrlRef.current = ctrl;
        acquireWakeLock();
      } catch (err) {
        isReconnectingRef.current = false;
        const msg = err instanceof Error ? err.message : String(err || '');

        if (msg === MISSING_GEMINI_KEY_ERROR) {
          startLocalAutoMode(true);
          return;
        }

        if (msg === QUOTA_EXHAUSTED_ERROR || /429|resource_exhausted|quota/i.test(msg)) {
          setLiveQuotaFallback(true);
          startLocalAutoMode(
            false,
            'AI trực tiếp tạm chạm giới hạn lượt gọi — đã tự chuyển sang nghe rảnh tay nội tại.'
          );
          return;
        }

        if (
          msg === 'MIC_UNSUPPORTED' ||
          /NotAllowedError|PermissionDeniedError|NotFoundError|permission|micro/i.test(msg)
        ) {
          releaseMicStream();
          closePlaybackCtx();
          setEngineSafe('local');
          setPhaseSafe('idle');
          setShowKeyLink(apiKeyRef.current.trim().length < 15);
          setNotice(
            'Chưa mở được micro trên thiết bị. Em cấp quyền micro hoặc gõ câu hỏi bên dưới để Thầy đáp ngay nhé.'
          );
          return;
        }

        if (isReconnect) {
          scheduleLiveReconnect('close');
          return;
        }

        setLiveQuotaFallback(true);
        startLocalAutoMode(
          apiKeyRef.current.trim().length < 15,
          'Chưa kết nối được Gemini Live — đã tự chuyển sang nghe rảnh tay nội tại.'
        );
      }
    },
    [
      acquireWakeLock,
      closePlaybackCtx,
      ensureMicStream,
      ensurePlaybackCtx,
      finalizeDrafts,
      releaseMicStream,
      scheduleLiveReconnect,
      setEngineSafe,
      setPhaseSafe,
      startLocalAutoMode,
    ]
  );

  useEffect(() => {
    connectLiveRef.current = connectLive;
  }, [connectLive]);

  const startConversation = useCallback(() => {
    if (!isOpenRef.current) return;
    stopAll();
    isManualCloseRef.current = false;
    isPausedRef.current = false;
    setIsPaused(false);
    setLiveDisconnected(false);
    setLiveQuotaFallback(false);
    setNotice(null);
    setShowKeyLink(false);
    setLiveUserDraft('');
    setLastUserText('');
    setSpokenSubtitle(INITIAL_GREETING);

    const hasKey = apiKeyRef.current.trim().length >= 15;
    const isOfflineApk =
      typeof window !== 'undefined' && window.location.hostname === 'appassets.androidplatform.net';

    // Inside offline Android APK without user's Gemini key, go straight into hands-free local loop (0 wasted delay!)
    if (isOfflineApk && !hasKey) {
      startLocalAutoMode(true);
      return;
    }

    setEngineSafe('live');
    setPhaseSafe('connecting');
    void connectLive(false);
  }, [connectLive, setEngineSafe, setPhaseSafe, startLocalAutoMode, stopAll]);

  // AUTO-START immediately when the sanctuary opens (exact PhatphapKhaitam UX!)
  useEffect(() => {
    isOpenRef.current = open;
    if (!open) {
      stopAll();
      resumeHandleRef.current = null;
      return;
    }
    startConversation();
    return () => {
      stopAll();
    };
  }, [open, startConversation, stopAll]);

  // If user adds a Gemini API key while inside the open sanctuary, automatically upgrade to live Charon!
  useEffect(() => {
    const prev = prevKeyRef.current.trim();
    const cur = apiKey.trim();
    prevKeyRef.current = apiKey;
    if (open && prev.length < 15 && cur.length >= 15) {
      startConversation();
    }
  }, [apiKey, open, startConversation]);

  const handlePortraitTap = () => {
    if (
      playbackCtxRef.current &&
      playbackCtxRef.current.state !== 'closed' &&
      playbackCtxRef.current.state !== 'running'
    ) {
      void playbackCtxRef.current.resume().catch(() => {});
    }

    if (engineRef.current === 'live') {
      if (phase === 'speaking') {
        liveCtrlRef.current?.interruptPlayback();
        setWasInterrupted(true);
        setPhaseSafe('listening');
      } else if (liveDisconnected) {
        isPausedRef.current = false;
        setIsPaused(false);
        scheduleLiveReconnect('manual');
      }
      return;
    }

    if (phase === 'thinking') return;
    if (phase === 'speaking') {
      stopBargeIn();
      stopTeacherSpeech();
      isPausedRef.current = false;
      setIsPaused(false);
      beginLocalListening(true);
      return;
    }
    if (phase === 'listening' && liveUserDraft.trim()) {
      stopLocalListening();
      void handleLocalUserQuery(liveUserDraft.trim());
      return;
    }
    if (isPaused || phase === 'idle') {
      isPausedRef.current = false;
      setIsPaused(false);
      localSessionActiveRef.current = true;
      beginLocalListening(false);
    }
  };

  const handleTogglePause = () => {
    const nextPaused = !isPaused;
    isPausedRef.current = nextPaused;
    setIsPaused(nextPaused);

    if (liveDisconnected && !nextPaused) {
      scheduleLiveReconnect('manual');
      return;
    }

    if (engineRef.current === 'live') {
      liveCtrlRef.current?.setMuted(nextPaused);
      if (nextPaused) {
        liveCtrlRef.current?.interruptPlayback();
        setMicLevel(0);
        setPhaseSafe('idle');
      } else {
        setPhaseSafe('listening');
      }
      return;
    }

    if (nextPaused) {
      localSessionActiveRef.current = false;
      clearAutoTimer();
      stopBargeIn();
      stopLocalListening();
      stopTeacherSpeech();
      setWasInterrupted(false);
      setPhaseSafe('idle');
    } else {
      localSessionActiveRef.current = true;
      silentRetryCountRef.current = 0;
      networkRetryCountRef.current = 0;
      beginLocalListening(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = manualText.trim();
    if (!clean || phase === 'thinking') return;
    setManualText('');

    if (engineRef.current === 'live' && liveCtrlRef.current) {
      setLastUserText(clean);
      setLiveUserDraft('');
      setSpokenSubtitle('Thầy đang lắng nghe câu hỏi của em...');
      setPhaseSafe('thinking');
      onAppendRef.current({
        id: `u-live-${Date.now()}`,
        role: 'user',
        content: clean,
        timestamp: Date.now(),
      });
      recentTurnsRef.current = [...recentTurnsRef.current.slice(-5), { role: 'user', text: clean }];
      liveCtrlRef.current.sendText(clean);
      return;
    }

    if (micGrantedRef.current) {
      isPausedRef.current = false;
      setIsPaused(false);
      localSessionActiveRef.current = true;
    }
    void handleLocalUserQuery(clean);
  };

  if (!open) return null;

  const focusLabel = FOCUS_AREAS.find((f) => f.id === focus)?.label || 'Toàn diện Đông – Tây';

  const statusText =
    phase === 'connecting'
      ? isReconnectingRef.current
        ? 'Đang tự nối lại với Thầy...'
        : 'Đang kết nối trực tiếp với Thầy...'
      : phase === 'listening'
        ? wasInterrupted
          ? 'Thầy dừng lại lắng nghe em...'
          : engine === 'live'
            ? `Trò chuyện trực tiếp (${MALE_VOICE_NAME}) · Đang nghe`
            : 'Đang mở micro · Thầy đang lắng nghe em'
        : phase === 'thinking'
          ? 'Thầy đang tra cứu & suy ngẫm...'
          : phase === 'speaking'
            ? 'Thầy đang nói — em cứ nói chen vào để ngắt lời'
            : liveDisconnected
              ? 'Kết nối tạm gián đoạn — bấm Kết nối lại'
              : isPaused
                ? 'Đã tạm dừng micro'
                : 'Nói hoặc gõ câu hỏi bên dưới cùng Thầy';

  const canPauseMic = engine === 'live' || (engine === 'local' && isMedicalVoiceSupported());

  return (
    <div
      className="sanctuary-fullscreen"
      role="dialog"
      aria-modal="true"
      aria-label="Trò Chuyện Trực Tiếp cùng Thầy Minh Y"
    >
      <div className="sanctuary-glow" aria-hidden="true" />

      {/* Minimal Top Bar — ONLY Speaker + Close (exact PhatphapKhaitam layout) */}
      <header className="sanctuary-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <span className="sanctuary-dot" />
          <div style={{ minWidth: 0 }}>
            <h2 className="sanctuary-title">Trò Chuyện Trực Tiếp · Thầy Minh Y</h2>
            <p className="sanctuary-sub">Chuyên đề: {focusLabel} · v1.4.0</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <button
            type="button"
            className={`sanctuary-icon-btn ${voiceOutEnabled ? '' : 'is-off'}`}
            onClick={() => {
              const next = !voiceOutEnabled;
              setVoiceOutEnabled(next);
              if (engineRef.current === 'live') {
                liveCtrlRef.current?.setSpeakerMuted(!next);
              } else if (!next) {
                stopBargeIn();
                stopTeacherSpeech();
              }
            }}
            title={voiceOutEnabled ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
            aria-label={voiceOutEnabled ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
          >
            {voiceOutEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>

          <button
            type="button"
            className="sanctuary-close-btn"
            onClick={() => {
              stopAll();
              onClose();
            }}
            aria-label="Đóng phòng trò chuyện"
          >
            <X size={16} />
            <span className="hide-mobile">Đóng</span>
          </button>
        </div>
      </header>

      {/* Pure Hands-Free Centerpiece */}
      <main className="sanctuary-stage">
        <div className={`sanctuary-status-pill is-${phase}`}>
          {phase === 'thinking' || phase === 'connecting' ? (
            <Sparkles size={14} className="sanctuary-spin" />
          ) : phase === 'listening' ? (
            <span className="sanctuary-pulse-dot" />
          ) : phase === 'speaking' ? (
            <span className="sanctuary-mini-wave" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          ) : (
            <span className="sanctuary-idle-dot" />
          )}
          <span>{statusText}</span>
        </div>

        {/* Breathing Portrait (tap lightly to interrupt/resume — no cluttered buttons) */}
        <button
          type="button"
          className={`sanctuary-portrait-btn ${phase === 'speaking' ? 'is-speaking' : phase === 'listening' ? 'is-listening' : ''}`}
          onClick={handlePortraitTap}
          disabled={phase === 'thinking' || phase === 'connecting'}
          title={
            phase === 'speaking'
              ? 'Nói chen vào hoặc chạm nhẹ để ngắt lời Thầy'
              : isPaused
                ? 'Chạm nhẹ để tiếp tục lắng nghe'
                : 'Thầy Minh Y đang lắng nghe em'
          }
        >
          {(phase === 'listening' || phase === 'speaking') && (
            <>
              <span className="sanctuary-halo ring-1" />
              <span className="sanctuary-halo ring-2" />
            </>
          )}
          {phase === 'speaking' && micLevel > 0.1 && (
            <span
              className="sanctuary-barge-ring"
              style={{
                transform: `scale(${1 + micLevel * 0.1})`,
                opacity: Math.min(0.85, micLevel * 1.2),
              }}
            />
          )}
          <div className="sanctuary-portrait-frame">
            <img
              src="/thay-minh-y.jpg"
              alt="Thầy Minh Y"
              className="sanctuary-portrait-img"
            />
          </div>
        </button>

        {/* Streamed Dialogue Subtitle Panel */}
        <div className="sanctuary-dialogue">
          {(liveUserDraft || lastUserText) && (
            <div className="sanctuary-user-pill">
              {liveUserDraft
                ? `Em đang nói: “${liveUserDraft}”`
                : `Em vừa nói: “${lastUserText}”`}
            </div>
          )}

          <div ref={subtitleContainerRef} className="sanctuary-subtitle-box">
            <p>{spokenSubtitle}</p>
          </div>

          {(notice || showKeyLink) && (
            <div className="sanctuary-notice">
              <span>{notice || 'Đang dùng AI Nội Tại rảnh tay.'}</span>
              {showKeyLink && (
                <button
                  type="button"
                  className="sanctuary-key-link"
                  onClick={onOpenApiKey}
                >
                  Gắn API Key để bật giọng nam Charon
                </button>
              )}
            </div>
          )}
        </div>

        {/* Quiet Minimal Controls (2 buttons max, just like PhatphapKhaitam!) */}
        <div className="sanctuary-controls">
          {liveDisconnected && (
            <button
              type="button"
              className="sanctuary-pill-btn is-gold"
              onClick={() => {
                isPausedRef.current = false;
                setIsPaused(false);
                scheduleLiveReconnect('manual');
              }}
            >
              <Play size={14} />
              <span>Kết nối lại</span>
            </button>
          )}

          {liveQuotaFallback && !liveDisconnected && (
            <button
              type="button"
              className="sanctuary-pill-btn"
              onClick={startConversation}
            >
              <Sparkles size={14} />
              <span>Thử lại AI</span>
            </button>
          )}

          {canPauseMic && !liveDisconnected && (
            <button
              type="button"
              className="sanctuary-pill-btn"
              onClick={handleTogglePause}
            >
              {isPaused ? <Play size={14} /> : <Pause size={14} />}
              <span>{isPaused ? 'Tiếp tục nghe' : 'Tạm dừng'}</span>
            </button>
          )}

          <button
            type="button"
            className="sanctuary-pill-btn"
            onClick={() => {
              stopAll();
              onClose();
            }}
          >
            <BookOpen size={14} />
            <span>Xem toàn văn</span>
          </button>
        </div>
      </main>

      {/* Quiet Bottom Fallback Text Bar */}
      <footer className="sanctuary-inputbar">
        <form onSubmit={handleManualSubmit} className="sanctuary-form">
          <input
            ref={inputRef}
            id="live-quick-input"
            type="text"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="Nhập câu hỏi cho Thầy..."
            disabled={phase === 'thinking'}
          />
          <button
            id="btn-live-quick-send"
            type="submit"
            disabled={!manualText.trim() || phase === 'thinking'}
            aria-label="Gửi câu hỏi"
          >
            <Send size={16} />
          </button>
        </form>
      </footer>
    </div>
  );
}
