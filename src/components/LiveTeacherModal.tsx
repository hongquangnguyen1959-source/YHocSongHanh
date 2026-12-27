import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Key,
  Mic,
  MicOff,
  Pause,
  Play,
  PhoneOff,
  RefreshCw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Hand,
  Search,
} from 'lucide-react';
import { ChatMessage, MedicalFocusArea, StudyDocument } from '../types';
import {
  askMedicalTeacher,
  buildTeacherLiveSystemInstruction,
  SUGGESTED_QUESTIONS,
} from '../utils/medicalTeacherPrompt';
import { speakMedicalTeacher, stopTeacherSpeech } from '../utils/medicalSpeech';
import { SpeechRecognitionLike, startMedicalVoiceInput } from '../utils/medicalVoiceInput';
import { BargeInController, startBargeInDetector } from '../utils/bargeInDetector';
import {
  connectGeminiLiveTeacherSession,
  GeminiLiveTeacherController,
  LiveConnectionMode,
  MALE_VOICE_NAME,
  MISSING_GEMINI_KEY_ERROR,
  QUOTA_EXHAUSTED_ERROR,
} from '../utils/geminiLiveTeacherClient';

type VoiceEngine = 'idle' | 'live' | 'local';
type VoicePhase = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking' | 'paused';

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
  const [connectionMode, setConnectionMode] = useState<LiveConnectionMode | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [liveUserDraft, setLiveUserDraft] = useState('');
  const [lastUserText, setLastUserText] = useState('');
  const [aiSubtitle, setAiSubtitle] = useState(
    'Nhấn "Bắt đầu nói chuyện trực tiếp" để đối thoại hai chiều bằng giọng nam AI Charon cùng Thầy Minh Y (tự động ngắt lời, tra cứu thư viện thời gian thực). Nếu chưa có API Key, em vẫn có thể học ngay ở chế độ AI Nội Tại offline.'
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [missingKeyBanner, setMissingKeyBanner] = useState(false);
  const [liveDisconnected, setLiveDisconnected] = useState(false);
  const [quotaFallback, setQuotaFallback] = useState(false);
  const [toolBadge, setToolBadge] = useState<string | null>(null);
  const [quickInput, setQuickInput] = useState('');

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

  const isManualCloseRef = useRef(false);
  const isPausedRef = useRef(false);
  const isReconnectingRef = useRef(false);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimerRef = useRef<number | null>(null);
  const healthyTimerRef = useRef<number | null>(null);
  const goAwayTimerRef = useRef<number | null>(null);
  const pendingGoAwayRef = useRef(false);
  const resumeHandleRef = useRef<string | null>(null);
  const toolBadgeTimerRef = useRef<number | null>(null);
  const localListenTimerRef = useRef<number | null>(null);

  const userDraftRef = useRef('');
  const aiDraftRef = useRef('');
  const recentTurnsRef = useRef<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const subtitleBoxRef = useRef<HTMLDivElement>(null);
  const speakerMutedRef = useRef(false);
  const micMutedRef = useRef(false);

  const hasGeminiKey = apiKey.trim().length >= 15;

  useEffect(() => {
    isOpenRef.current = open;
  }, [open]);
  useEffect(() => {
    apiKeyRef.current = apiKey;
    if (apiKey.trim().length >= 15) {
      setMissingKeyBanner(false);
      setQuotaFallback(false);
    }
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
    if (subtitleBoxRef.current) {
      subtitleBoxRef.current.scrollTop = subtitleBoxRef.current.scrollHeight;
    }
  }, [aiSubtitle, liveUserDraft]);

  const setEngineSafe = useCallback((next: VoiceEngine) => {
    engineRef.current = next;
    setEngine(next);
  }, []);

  const setPhaseSafe = useCallback((next: VoicePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const clearTimers = useCallback(() => {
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
    if (toolBadgeTimerRef.current !== null) {
      window.clearTimeout(toolBadgeTimerRef.current);
      toolBadgeTimerRef.current = null;
    }
    if (localListenTimerRef.current !== null) {
      window.clearTimeout(localListenTimerRef.current);
      localListenTimerRef.current = null;
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    const wl = wakeLockRef.current;
    wakeLockRef.current = null;
    if (wl) {
      wl.release().catch(() => {});
    }
  }, []);

  const requestWakeLock = useCallback(async () => {
    try {
      const nav = navigator as unknown as {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock && !wakeLockRef.current) {
        wakeLockRef.current = await nav.wakeLock.request('screen');
      }
    } catch {
      // Unsupported or battery saver
    }
  }, []);

  const stopBargeIn = useCallback(() => {
    bargeInRef.current?.stop();
    bargeInRef.current = null;
  }, []);

  const stopLocalRecognition = useCallback(() => {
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
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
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
      setAiSubtitle(a);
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

  const teardownAll = useCallback(
    (resetVisuals = true) => {
      isManualCloseRef.current = true;
      isPausedRef.current = false;
      isReconnectingRef.current = false;
      pendingGoAwayRef.current = false;
      reconnectAttemptsRef.current = 0;
      clearTimers();
      finalizeDrafts();
      stopBargeIn();
      stopLocalRecognition();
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
      setToolBadge(null);

      if (resetVisuals) {
        setEngineSafe('idle');
        setPhaseSafe('idle');
        setConnectionMode(null);
        setLiveDisconnected(false);
        setMicMuted(false);
        micMutedRef.current = false;
        setSpeakerMuted(false);
        speakerMutedRef.current = false;
      }
    },
    [
      clearTimers,
      closePlaybackCtx,
      finalizeDrafts,
      releaseMicStream,
      releaseWakeLock,
      setEngineSafe,
      setPhaseSafe,
      stopBargeIn,
      stopLocalRecognition,
    ]
  );

  useEffect(() => {
    if (!open) {
      teardownAll(true);
      setNotice(null);
      setMissingKeyBanner(false);
      setQuotaFallback(false);
      resumeHandleRef.current = null;
    }
  }, [open, teardownAll]);

  useEffect(() => {
    return () => {
      teardownAll(false);
    };
  }, [teardownAll]);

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
    // Unlock audio output cleanly inside user gesture (iOS / Android WebView)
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
    micStreamRef.current = stream;
    return stream;
  }, []);

  const connectLiveRef = useRef<(isReconnect: boolean) => Promise<void>>(async () => {});
  const startLocalVoiceQuestionRef = useRef<(q: string) => Promise<void>>(async () => {});

  const scheduleReconnect = useCallback((reason: 'close' | 'goAway' | 'manual') => {
    if (!isOpenRef.current || isManualCloseRef.current || isPausedRef.current) return;
    if (reason !== 'manual' && isReconnectingRef.current) return;

    if (reason === 'manual') {
      reconnectAttemptsRef.current = 0;
    }

    if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
      setLiveDisconnected(true);
      setPhaseSafe('idle');
      setNotice('Đường truyền Gemini Live bị ngắt. Nhấn "Kết nối lại" để tiếp tục nói chuyện trực tiếp.');
      return;
    }

    isReconnectingRef.current = true;
    const delay =
      reason === 'goAway'
        ? 150
        : RECONNECT_DELAYS_MS[reconnectAttemptsRef.current] ?? 4800;
    if (reason !== 'goAway') reconnectAttemptsRef.current += 1;

    setPhaseSafe('connecting');
    setNotice(
      reason === 'goAway'
        ? 'Đang làm mới phiên thoại mượt mà...'
        : `Đang tự kết nối lại Gemini Live (lần ${reconnectAttemptsRef.current}/${MAX_RECONNECT_ATTEMPTS})...`
    );

    if (reconnectTimerRef.current !== null) window.clearTimeout(reconnectTimerRef.current);
    reconnectTimerRef.current = window.setTimeout(() => {
      reconnectTimerRef.current = null;
      void connectLiveRef.current(true);
    }, delay);
  }, [setPhaseSafe]);

  const startLocalBargeIn = useCallback(() => {
    stopBargeIn();
    if (!isOpenRef.current || engineRef.current !== 'local' || micMutedRef.current) return;
    bargeInRef.current = startBargeInDetector({
      graceMs: 500,
      sustainMs: 240,
      onLevel: (lvl) => {
        if (isOpenRef.current) setMicLevel(lvl);
      },
      onSpeechDetected: () => {
        if (!isOpenRef.current || engineRef.current !== 'local') return;
        stopTeacherSpeech();
        setMicLevel(0);
        setNotice(null);
        // Start listening right away after user cuts in
        const rec = startMedicalVoiceInput({
          onStart: () => setPhaseSafe('listening'),
          onInterim: (t) => setLiveUserDraft(t),
          onFinal: (finalText) => {
            setLiveUserDraft('');
            void startLocalVoiceQuestionRef.current(finalText);
          },
          onError: (msg) => {
            setNotice(msg);
            setPhaseSafe('idle');
          },
          onEnd: () => {
            if (phaseRef.current === 'listening') setPhaseSafe('idle');
          },
        });
        recRef.current = rec;
      },
    });
  }, [setPhaseSafe, stopBargeIn]);

  const startLocalVoiceQuestion = useCallback(
    async (q: string) => {
      const clean = q.trim();
      if (!clean || !isOpenRef.current) return;
      stopBargeIn();
      stopLocalRecognition();
      stopTeacherSpeech();
      setNotice(null);
      setLastUserText(clean);
      setLiveUserDraft('');
      setPhaseSafe('thinking');

      const userMsg: ChatMessage = {
        id: `user-v-${Date.now()}`,
        role: 'user',
        content: clean,
        timestamp: Date.now(),
      };
      onAppendRef.current(userMsg);

      const ans = await askMedicalTeacher({
        query: clean,
        history: [userMsg],
        documents: documentsRef.current,
        focus: focusRef.current,
        apiKey: apiKeyRef.current,
        conciseForVoice: true,
      });

      if (!isOpenRef.current) return;

      const aiMsg: ChatMessage = {
        id: `ai-v-${Date.now() + 1}`,
        role: 'assistant',
        content: ans.text,
        timestamp: Date.now() + 1,
        mode: ans.mode,
        modelName: ans.modelName,
        links: ans.links,
      };
      onAppendRef.current(aiMsg);
      const plain = ans.text.replace(/\*\*/g, '').replace(/>\s*/g, '').trim();
      setAiSubtitle(plain);

      if (speakerMutedRef.current) {
        setPhaseSafe('idle');
        return;
      }

      speakMedicalTeacher(ans.text, {
        onStart: () => {
          setPhaseSafe('speaking');
          startLocalBargeIn();
        },
        onEnd: () => {
          stopBargeIn();
          setMicLevel(0);
          setPhaseSafe('idle');
        },
        onNotice: (m) => setNotice(m),
      });
    },
    [setPhaseSafe, startLocalBargeIn, stopBargeIn, stopLocalRecognition]
  );

  useEffect(() => {
    startLocalVoiceQuestionRef.current = startLocalVoiceQuestion;
  }, [startLocalVoiceQuestion]);

  const connectLive = useCallback(
    async (isReconnect: boolean) => {
      if (!isOpenRef.current || isManualCloseRef.current || isPausedRef.current) return;

      // Close previous socket before opening fresh one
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
          ? 'Chào ngắn đúng 1 câu tiếng Việt ấm áp, tự nhiên bằng giọng nam trầm của Thầy Minh Y: Chào em, Thầy Minh Y đang lắng nghe đây, hôm nay em muốn cùng Thầy tìm hiểu phần Đông y hay Tây y nào? Không đọc dấu ngoặc kép.'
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
          onConnectionMode: (mode) => {
            if (isOpenRef.current) setConnectionMode(mode);
          },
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
                scheduleReconnect('goAway');
              }, safetyMs);
              return;
            }
            goAwayTimerRef.current = window.setTimeout(() => {
              goAwayTimerRef.current = null;
              scheduleReconnect('goAway');
            }, 250);
          },
          onToolLookup: (q, found) => {
            if (!isOpenRef.current) return;
            setToolBadge(`Đã tra cứu thư viện: “${q.slice(0, 32)}” (${found} mục)`);
            if (toolBadgeTimerRef.current !== null) window.clearTimeout(toolBadgeTimerRef.current);
            toolBadgeTimerRef.current = window.setTimeout(() => {
              toolBadgeTimerRef.current = null;
              setToolBadge(null);
            }, 4200);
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
              setMissingKeyBanner(false);
              setQuotaFallback(false);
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
                scheduleReconnect('close');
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
              recentTurnsRef.current = [
                ...recentTurnsRef.current.slice(-5),
                { role: 'user', text },
              ];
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
              setAiSubtitle(aiDraftRef.current.trim());
            }
            if (final && aiDraftRef.current.trim()) {
              const text = aiDraftRef.current.trim();
              aiDraftRef.current = '';
              setAiSubtitle(text);
              recentTurnsRef.current = [
                ...recentTurnsRef.current.slice(-5),
                { role: 'assistant', text },
              ];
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
            setPhaseSafe(speaking ? 'speaking' : isPausedRef.current ? 'paused' : 'listening');
          },
          onTurnComplete: () => {
            if (!isOpenRef.current) return;
            if (pendingGoAwayRef.current) {
              pendingGoAwayRef.current = false;
              if (goAwayTimerRef.current !== null) {
                window.clearTimeout(goAwayTimerRef.current);
                goAwayTimerRef.current = null;
              }
              scheduleReconnect('goAway');
            }
          },
          onInterrupted: () => {
            if (!isOpenRef.current) return;
            if (!isPausedRef.current) setPhaseSafe('listening');
          },
          onError: (errMsg) => {
            if (!isOpenRef.current || isManualCloseRef.current) return;
            if (errMsg === QUOTA_EXHAUSTED_ERROR) {
              setQuotaFallback(true);
              setNotice(
                'Đã chạm giới hạn lượt gọi Gemini Live tạm thời. Đã tự chuyển về AI Nội Tại offline để em tiếp tục học.'
              );
              teardownAll(false);
              setEngineSafe('local');
              setPhaseSafe('idle');
            } else {
              setNotice(errMsg);
            }
          },
        });

        if (!isOpenRef.current || isManualCloseRef.current) {
          ctrl.close();
          return;
        }
        ctrl.setMuted(micMutedRef.current);
        ctrl.setSpeakerMuted(speakerMutedRef.current);
        liveCtrlRef.current = ctrl;
        void requestWakeLock();
      } catch (err) {
        isReconnectingRef.current = false;
        const msg = err instanceof Error ? err.message : String(err || '');

        if (msg === MISSING_GEMINI_KEY_ERROR) {
          releaseMicStream();
          closePlaybackCtx();
          setMissingKeyBanner(true);
          setEngineSafe('local');
          setPhaseSafe('idle');
          setAiSubtitle(
            'Hiện chưa có khóa Gemini API nên Thầy mở sẵn chế độ AI Nội Tại offline. Gắn khóa API miễn phí nếu em muốn đối thoại trực tiếp giọng nam AI Charon hai chiều nhé!'
          );
          return;
        }

        if (msg === QUOTA_EXHAUSTED_ERROR || /429|resource_exhausted|quota/i.test(msg)) {
          releaseMicStream();
          closePlaybackCtx();
          setQuotaFallback(true);
          setEngineSafe('local');
          setPhaseSafe('idle');
          setNotice(
            'Gemini Live đang tạm chạm giới hạn lượt gọi. Đã chuyển sang AI Nội Tại offline — em có thể thử lại sau ít phút.'
          );
          return;
        }

        if (
          msg === 'MIC_UNSUPPORTED' ||
          /NotAllowedError|PermissionDeniedError|NotFoundError|permission|micro/i.test(msg)
        ) {
          releaseMicStream();
          closePlaybackCtx();
          if (apiKeyRef.current.trim().length < 15) {
            setMissingKeyBanner(true);
          }
          setEngineSafe('local');
          setPhaseSafe('idle');
          setNotice(
            'Chưa cấp quyền micro hoặc thiết bị không có micro. Em vẫn có thể gõ câu hỏi hoặc chọn chủ đề bên dưới để Thầy giảng bằng giọng đọc.'
          );
          return;
        }

        if (isReconnect) {
          scheduleReconnect('close');
          return;
        }

        releaseMicStream();
        closePlaybackCtx();
        if (apiKeyRef.current.trim().length < 15) {
          setMissingKeyBanner(true);
        }
        setEngineSafe('local');
        setPhaseSafe('idle');
        setNotice(
          'Không kết nối được Gemini Live lúc này (kiểm tra mạng hoặc khóa API). Em có thể dùng ngay AI Nội Tại offline hoặc nhấn "Thử lại Gemini Live".'
        );
      }
    },
    [
      closePlaybackCtx,
      ensureMicStream,
      ensurePlaybackCtx,
      finalizeDrafts,
      releaseMicStream,
      requestWakeLock,
      scheduleReconnect,
      setEngineSafe,
      setPhaseSafe,
      teardownAll,
    ]
  );

  useEffect(() => {
    connectLiveRef.current = connectLive;
  }, [connectLive]);

  const handleStartLive = () => {
    stopBargeIn();
    stopLocalRecognition();
    stopTeacherSpeech();
    setNotice(null);
    setQuotaFallback(false);
    setLiveDisconnected(false);
    isManualCloseRef.current = false;
    isPausedRef.current = false;
    reconnectAttemptsRef.current = 0;

    // On Android offline WebView with no user key, skip futile mic prompt and show missing-key banner immediately
    if (window.location.hostname === 'appassets.androidplatform.net' && !hasGeminiKey) {
      setMissingKeyBanner(true);
      setEngineSafe('local');
      setPhaseSafe('idle');
      setAiSubtitle(
        'Trong bản APK offline, để nói chuyện trực tiếp giọng nam AI Charon em nhấn "Gắn API Key" để nhập khóa Gemini miễn phí. Hoặc nhấn micro bên dưới để học ngay bằng AI Nội Tại offline!'
      );
      return;
    }

    setEngineSafe('live');
    setPhaseSafe('connecting');
    void connectLive(false);
  };

  const handleEnterLocal = () => {
    teardownAll(false);
    setNotice(null);
    setEngineSafe('local');
    setPhaseSafe('idle');
    setAiSubtitle(
      'Đang ở chế độ AI Nội Tại offline. Em nhấn "Nói hỏi Thầy" hoặc chọn một câu gợi ý bên dưới nhé!'
    );
  };

  const handleTogglePause = () => {
    if (engine !== 'live') return;
    if (!isPausedRef.current) {
      isPausedRef.current = true;
      liveCtrlRef.current?.setMuted(true);
      liveCtrlRef.current?.interruptPlayback();
      setMicLevel(0);
      setPhaseSafe('paused');
    } else {
      isPausedRef.current = false;
      liveCtrlRef.current?.setMuted(micMutedRef.current);
      setPhaseSafe('listening');
      if (!liveCtrlRef.current) {
        scheduleReconnect('manual');
      }
    }
  };

  const handleToggleMicMute = () => {
    if (engine === 'live') {
      const next = !micMuted;
      setMicMuted(next);
      micMutedRef.current = next;
      liveCtrlRef.current?.setMuted(next || isPausedRef.current);
      if (next) setMicLevel(0);
      return;
    }

    // Local offline mode single-utterance SpeechRecognition
    if (phase === 'listening') {
      stopLocalRecognition();
      setPhaseSafe('idle');
      return;
    }
    stopBargeIn();
    stopTeacherSpeech();
    setNotice(null);
    const rec = startMedicalVoiceInput({
      onStart: () => setPhaseSafe('listening'),
      onInterim: (t) => setLiveUserDraft(t),
      onFinal: (finalText) => {
        setLiveUserDraft('');
        void startLocalVoiceQuestion(finalText);
      },
      onError: (msg) => {
        setNotice(msg);
        setPhaseSafe('idle');
      },
      onEnd: () => {
        if (phaseRef.current === 'listening') setPhaseSafe('idle');
      },
    });
    recRef.current = rec;
  };

  const handleToggleSpeaker = () => {
    const next = !speakerMuted;
    setSpeakerMuted(next);
    speakerMutedRef.current = next;
    if (engine === 'live') {
      liveCtrlRef.current?.setSpeakerMuted(next);
    } else if (next && phase === 'speaking') {
      stopBargeIn();
      stopTeacherSpeech();
      setPhaseSafe('idle');
    }
  };

  const handleSubmitText = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    if (engine === 'live' && liveCtrlRef.current) {
      setLastUserText(clean);
      setLiveUserDraft('');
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
    if (engine === 'idle') setEngineSafe('local');
    void startLocalVoiceQuestion(clean);
  };

  if (!open) return null;

  const phaseLabel =
    phase === 'connecting'
      ? 'Đang kết nối giọng nam Charon...'
      : phase === 'listening'
        ? engine === 'live'
          ? micMuted
            ? 'Micro đang tắt'
            : 'Đang lắng nghe em (rảnh tay)...'
          : 'Đang lắng nghe câu hỏi...'
        : phase === 'thinking'
          ? 'Thầy đang tra cứu & suy ngẫm...'
          : phase === 'speaking'
            ? 'Thầy Minh Y đang giảng...'
            : phase === 'paused'
              ? 'Đang tạm dừng phiên thoại'
              : 'Sẵn sàng đối thoại';

  const engineLabel =
    engine === 'live'
      ? `Gemini Live · ${MALE_VOICE_NAME}${connectionMode === 'ephemeral_token' ? ' (Vercel)' : connectionMode === 'direct_key' ? ' (Khóa riêng)' : ''}`
      : engine === 'local'
        ? 'AI Nội Tại offline'
        : hasGeminiKey
          ? `Sẵn sàng Gemini Live · ${MALE_VOICE_NAME}`
          : 'Hỗ trợ Live (Charon) & Offline';

  const ringScale = phase === 'listening' && !micMuted ? 1 + micLevel * 0.24 : 1;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Phòng Giảng Trực Tiếp cùng Thầy Minh Y"
      onClick={onClose}
    >
      <div
        className="modal-panel sanctuary-panel"
        style={{ maxWidth: 600 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '1.1rem' }}>Phòng Giảng Trực Tiếp — Thầy Minh Y</h3>
              <span
                className={`tag ${engine === 'live' ? 'tag-ok' : hasGeminiKey && engine === 'idle' ? 'tag-jade' : 'tag-yhhd'}`}
                style={{ fontSize: '0.68rem' }}
              >
                {engineLabel}
              </span>
            </div>
            <p style={{ fontSize: '0.79rem', color: 'var(--jade-ink)', fontWeight: 600, marginTop: 2 }}>
              {phaseLabel}
            </p>
          </div>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Đóng phòng giảng">
            <X size={19} />
          </button>
        </div>

        <div
          className="modal-body"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            textAlign: 'center',
            maxHeight: '80vh',
          }}
        >
          {/* Breathing Portrait + Live Mic Level Reactive Halo */}
          <div
            className={`teacher-avatar-stage ${
              phase === 'speaking'
                ? 'is-speaking'
                : phase === 'listening' && !micMuted
                  ? 'is-listening'
                  : phase === 'connecting'
                    ? 'is-connecting'
                    : ''
            }`}
          >
            <span
              className="halo-ring ring-1"
              style={{ transform: phase === 'listening' && !micMuted ? `scale(${ringScale})` : undefined }}
            />
            <span className="halo-ring ring-2" />
            <img
              src="/thay-minh-y.jpg"
              alt="Thầy Minh Y — Giảng sư Đông – Tây Y"
              className="teacher-portrait-lg"
            />
          </div>

          {/* Live Waveform / Mic Level Indicator */}
          {(phase === 'speaking' || (phase === 'listening' && engine === 'live' && !micMuted)) && (
            <div className={`voice-wave ${phase === 'listening' ? 'is-mic' : ''}`} aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <span
                  key={i}
                  className="wave-bar"
                  style={
                    phase === 'listening'
                      ? {
                          animation: 'none',
                          transform: `scaleY(${Math.max(0.2, Math.min(1, micLevel * (0.7 + (i % 3) * 0.25) + 0.14))})`,
                          background: 'var(--yhct)',
                        }
                      : { animationDelay: `${i * 0.11}s` }
                  }
                />
              ))}
            </div>
          )}

          {/* Live Tool Lookup Badge */}
          {toolBadge && (
            <div className="live-tool-pill">
              <Search size={13} />
              <span>{toolBadge}</span>
            </div>
          )}

          {/* Missing API Key Banner */}
          {missingKeyBanner && (
            <div className="live-banner-key">
              <div style={{ textAlign: 'left', fontSize: '0.82rem', lineHeight: 1.5, flex: 1, minWidth: 200 }}>
                <strong>Muốn nói chuyện trực tiếp giọng nam AI Charon?</strong>
                <div>
                  Gắn khóa Gemini API miễn phí (lưu cục bộ trên máy bạn) để bật đối thoại rảnh tay hai chiều và ngắt lời tự nhiên như <em>PhatphapKhaitam</em>.
                </div>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={onOpenApiKey} style={{ flexShrink: 0 }}>
                <Key size={14} /> Gắn API Key
              </button>
            </div>
          )}

          {/* User Live Transcript */}
          {(liveUserDraft || lastUserText) && (
            <div className="live-user-pill">
              {liveUserDraft ? `Đang nghe: “${liveUserDraft}”` : `Em hỏi: “${lastUserText}”`}
            </div>
          )}

          {/* Streamed AI Subtitle Box */}
          <div ref={subtitleBoxRef} className="live-subtitle-box">
            {aiSubtitle}
          </div>

          {notice && <div className="live-notice-bar">{notice}</div>}

          {/* Main Voice Sanctuary Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', width: '100%' }}>
            {engine === 'idle' && (
              <>
                <button
                  id="btn-start-live-voice"
                  type="button"
                  className="btn btn-primary"
                  onClick={handleStartLive}
                >
                  <Sparkles size={16} />
                  Bắt đầu nói chuyện trực tiếp
                </button>
                <button
                  id="btn-enter-local-voice"
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleEnterLocal}
                >
                  <Mic size={16} />
                  Hỏi offline (AI Nội Tại)
                </button>
              </>
            )}

            {engine === 'live' && (
              <>
                <button
                  type="button"
                  className={`btn ${micMuted ? 'btn-yhct' : 'btn-primary'}`}
                  onClick={handleToggleMicMute}
                  disabled={phase === 'connecting'}
                >
                  {micMuted ? <MicOff size={16} /> : <Mic size={16} />}
                  {micMuted ? 'Bật micro' : 'Tắt micro'}
                </button>

                {phase === 'speaking' && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => liveCtrlRef.current?.interruptPlayback()}
                  >
                    <Hand size={16} />
                    Ngắt lời
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleTogglePause}
                  disabled={phase === 'connecting'}
                >
                  {phase === 'paused' ? <Play size={16} /> : <Pause size={16} />}
                  {phase === 'paused' ? 'Tiếp tục' : 'Tạm dừng'}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleToggleSpeaker}
                  title={speakerMuted ? 'Bật loa' : 'Tắt loa'}
                >
                  {speakerMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>

                {liveDisconnected && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => scheduleReconnect('manual')}
                  >
                    <RefreshCw size={16} />
                    Kết nối lại
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => teardownAll(true)}
                >
                  <PhoneOff size={16} />
                  Kết thúc
                </button>
              </>
            )}

            {engine === 'local' && (
              <>
                <button
                  type="button"
                  className={`btn ${phase === 'listening' ? 'btn-yhct' : 'btn-primary'}`}
                  onClick={handleToggleMicMute}
                >
                  {phase === 'listening' ? <MicOff size={16} /> : <Mic size={16} />}
                  {phase === 'listening' ? 'Dừng nghe' : 'Nói hỏi Thầy'}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    if (phase === 'speaking') {
                      stopBargeIn();
                      stopTeacherSpeech();
                      setPhaseSafe('idle');
                    } else {
                      speakMedicalTeacher(aiSubtitle, {
                        onStart: () => {
                          setPhaseSafe('speaking');
                          startLocalBargeIn();
                        },
                        onEnd: () => {
                          stopBargeIn();
                          setPhaseSafe('idle');
                        },
                        onNotice: (m) => setNotice(m),
                      });
                    }
                  }}
                >
                  {phase === 'speaking' ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  {phase === 'speaking' ? 'Tắt tiếng' : 'Nghe lại'}
                </button>

                {(hasGeminiKey || quotaFallback || notice || !missingKeyBanner) && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleStartLive}
                  >
                    <RefreshCw size={15} />
                    {quotaFallback || notice ? 'Thử lại Gemini Live' : 'Bật Gemini Live'}
                  </button>
                )}
              </>
            )}
          </div>

          {/* Typed fallback or direct text injection during live talk */}
          <form
            style={{ display: 'flex', gap: 8, width: '100%' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!quickInput.trim() || phase === 'thinking') return;
              const q = quickInput;
              setQuickInput('');
              handleSubmitText(q);
            }}
          >
            <input
              id="live-quick-input"
              type="text"
              className="text-input"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder={
                engine === 'live'
                  ? 'Gõ nhanh để Thầy đáp ngay bằng giọng nam Charon...'
                  : 'Hoặc gõ nhanh câu hỏi để Thầy cất tiếng giảng...'
              }
            />
            <button
              id="btn-live-quick-send"
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={phase === 'thinking' || !quickInput.trim()}
            >
              <Send size={15} />
            </button>
          </form>

          {/* Suggested Topics */}
          <div className="chip-row" style={{ justifyContent: 'center' }}>
            {SUGGESTED_QUESTIONS[focus].slice(0, 3).map((sq) => (
              <button
                key={sq}
                type="button"
                className="tag"
                style={{ cursor: 'pointer', padding: '5px 10px' }}
                onClick={() => handleSubmitText(sq)}
              >
                {sq.length > 46 ? `${sq.slice(0, 46)}…` : sq}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
